<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCP {
	// Test double for the subset of IDBConnection used by Metrics.
	interface IDBConnection {
		public const PLATFORM_MYSQL = 'mysql';

		public function getDatabaseProvider(): string;
		public function executeStatement(string $sql, array $params = []): int;
	}
}

namespace {
	use OCA\OneSpace\Mail\Service\Search\Metrics;
	use OCA\OneSpace\Mail\Service\Search\Parser;
	use OCA\OneSpace\Mail\Service\Search\Query;
	use OCA\OneSpace\Mail\Service\Search\Scope;
	use OCP\IDBConnection;

	if (PHP_SAPI !== 'cli') {
		exit(1);
	}
	foreach (['Scope', 'Query', 'Parser', 'Metrics'] as $class) {
		require __DIR__ . '/../../../onespace/lib/Mail/Service/Search/' . $class . '.php';
	}

	function same(mixed $actual, mixed $expected, string $test): void {
		if ($actual !== $expected) {
			throw new RuntimeException($test . ': ' . json_encode($actual, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
		}
	}

	function statement(PDO $pdo, string $sql, array $params = []): PDOStatement {
		$stmt = $pdo->prepare(str_replace('*PREFIX*', 'oc_', $sql));
		foreach (array_values($params) as $i => $value) {
			$stmt->bindValue($i + 1, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
		}
		$stmt->execute();
		return $stmt;
	}

	$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
	$pdo->exec(<<<'SQL'
	CREATE TABLE oc_mail_accounts (id INTEGER PRIMARY KEY, user_id TEXT, email TEXT, protocol TEXT);
	CREATE TABLE oc_mail_mailboxes (
		id INTEGER PRIMARY KEY, account_id INTEGER, my_acls TEXT, shared INTEGER, selectable INTEGER,
		sync_new_token TEXT, sync_changed_token TEXT, sync_vanished_token TEXT
	);
	CREATE TABLE oc_mail_messages (
		id INTEGER PRIMARY KEY, mailbox_id INTEGER, uid INTEGER, message_id TEXT, sent_at INTEGER,
		flag_deleted INTEGER, encrypted INTEGER, flag_seen INTEGER, flag_flagged INTEGER, flag_attachments INTEGER
	);
	CREATE TABLE oc_osm_search (
		message_id INTEGER PRIMARY KEY, mailbox_id INTEGER, account_id INTEGER, owner_uid TEXT, mail_uid INTEGER,
		sender_txt TEXT, to_txt TEXT, cc_txt TEXT, subject_txt TEXT, files_txt TEXT, body_txt TEXT
	);
	CREATE TABLE oc_mail_delegations (account_id INTEGER, user_id TEXT);
	CREATE TABLE oc_mail_tags (id INTEGER PRIMARY KEY, user_id TEXT, display_name TEXT, imap_label TEXT);
	CREATE TABLE oc_mail_message_tags (imap_message_id TEXT, tag_id INTEGER);
	CREATE TABLE oc_mail_recipients (message_id INTEGER, type INTEGER, email TEXT);
	CREATE TABLE oc_osm_counts (metric TEXT PRIMARY KEY, samples INTEGER, total INTEGER, peak INTEGER);
	INSERT INTO oc_mail_accounts VALUES (1,'ada','ada@example.invalid','imap'),
		(2,'ben','ben@example.invalid','imap'), (3,'ada','jmap@example.invalid','jmap');
	INSERT INTO oc_mail_mailboxes VALUES
		(1,1,NULL,0,1,'n','c','v'), (2,1,NULL,0,1,'n','c','v'), (3,1,NULL,1,1,'n','c','v'),
		(4,1,'lr',1,1,'n','c','v'), (5,1,NULL,0,1,'n',NULL,'v'), (6,1,NULL,0,0,'n','c','v'),
		(7,3,NULL,0,1,'n','c','v'), (8,2,NULL,0,1,'n','c','v'), (9,1,'l',0,1,'n','c','v');
	INSERT INTO oc_mail_tags VALUES (1,'ada','Important','$label1'), (2,'ben','Ben Only','$label2');
	INSERT INTO oc_mail_message_tags VALUES ('fixture-mid',1), ('fixture-mid',2);
	INSERT INTO oc_mail_recipients VALUES (1,1,'ADA@example.invalid'), (2,1,'someone@example.invalid');
	SQL);

	$now = new DateTimeImmutable('2026-03-30 00:00:00', new DateTimeZone('Europe/Amsterdam'));
	$timestamp = static fn (string $date): int => (new DateTimeImmutable($date, $now->getTimezone()))->getTimestamp();
	foreach ([
		1 => [1, 'Résumé 100%_! Déjà Vu', 'NIGHT Café marker', 'plan.PDF'],
		2 => [2, 'Resume 100ZZx!', 'night private', ''],
		3 => [3, 'Résumé secret shared', '', ''],
		4 => [4, 'Résumé readable shared', '', ''],
		5 => [5, 'Résumé uninitialised', '', ''],
		6 => [6, 'Résumé non-selectable', '', ''],
		7 => [7, 'Résumé on JMAP', '', ''],
		8 => [8, 'Résumé belonging to Ben', '', ''],
		9 => [1, 'Résumé encrypted', '', ''],
		10 => [1, 'Résumé deleted', '', ''],
		11 => [1, 'Résumé stale UID', '', ''],
		12 => [1, 'Résumé stale owner', '', ''],
		13 => [1, 'Plan for Monday', 'morning', ''],
		14 => [9, 'Résumé explicitly denied', '', ''],
	] as $id => [$box, $subject, $body, $files]) {
		$account = $box === 8 ? 2 : ($box === 7 ? 3 : 1);
		$uid = $id + 100;
		$mid = in_array($id, [1, 8], true) ? 'fixture-mid' : "fixture-$id";
		$date = $id === 2 ? '2026-03-30 00:00:00' : '2026-03-29 12:00:00';
		statement($pdo, 'INSERT INTO *PREFIX*mail_messages VALUES (?,?,?,?,?,?,?,?,?,?)',
			[$id, $box, $uid, $mid, $timestamp($date), (int)($id === 10), (int)($id === 9), (int)($id !== 1), (int)($id === 1), (int)($id === 13)]);
		$sender = $id === 1 ? 'Zoë <zoe@example.invalid>' : 'Tom <tom@example.invalid>';
		$to = $id === 1 ? 'Ada <ada@example.invalid>' : 'Dev <dev@example.invalid>';
		$cc = $id === 1 ? 'Renée <renee@example.invalid>' : '';
		statement($pdo, 'INSERT INTO *PREFIX*osm_search VALUES (?,?,?,?,?,?,?,?,?,?,?)',
			[$id, $box, $account, in_array($id, [8, 12], true) ? 'ben' : 'ada', $uid + (int)($id === 11),
				...array_map([Scope::class, 'fold'], [$sender, $to, $cc, $subject, $files, $body])]);
	}

	$account = ['email' => 'ada@example.invalid', 'account_name' => 'Work', 'special' => []];
	$boxes = [
		1 => ['id' => 1, 'name' => 'Inbox', 'role' => 'inbox'] + $account,
		2 => ['id' => 2, 'name' => 'Sent Items', 'role' => 'sent'] + $account,
		4 => ['id' => 4, 'name' => 'Project Archive', 'role' => 'archive'] + $account,
		8 => ['id' => 8, 'name' => 'Inbox', 'role' => 'inbox', 'special' => [], 'email' => 'ben@example.invalid', 'account_name' => 'Personal'],
	];
	$parser = new Parser();
	$compile = static function (string $input, string $user = 'ada', array $filters = [], string $mode = 'sqlite', bool $body = true)
		use ($parser, $now, $boxes): array {
		$parsed = $parser->parse($input, $now, array_column($boxes, 'email'), array_column($boxes, 'name'));
		return (new Query($mode, $boxes, $body, $user))->build($parsed['groups'], $filters, $now, false);
	};
	$find = static function (string $input, string $user = 'ada', array $filters = [], bool $body = true) use ($pdo, $compile): array {
		[$predicate, $params, $score, $rankParams] = $compile($input, $user, $filters, body: $body);
		$sql = "SELECT m.id,$score AS score" . Scope::SOURCE . 'JOIN *PREFIX*osm_search d ON ' . Scope::MATCH
			. ' WHERE ' . Scope::VISIBLE . ' AND ' . Scope::ACCESS . " AND $predicate ORDER BY m.id";
		return statement($pdo, $sql, [...$rankParams, $user, $user, ...$params])->fetchAll(PDO::FETCH_COLUMN);
	};

	same($find('RESUM'), [1, 2, 4], 'Accent-folded prefix with live ACL, UID, protocol, owner and encryption checks');
	same($find('night -private OR subject:"readable shared"'), [1, 4], 'OR of AND terms with negation');
	same($find('"night café"'), [1], 'Folded phrase in indexed body');
	same($find('café', body: false), [], 'Body field stays out of header-only search');
	same($find('subject:"100%_!"'), [1], 'Percent, underscore and escape marker are literal');
	same($find('from:ZOË to:ada cc:renée filename:pdf'), [1], 'Address and filename operators');
	same($find('account:work in:sent'), [2], 'Account and special folder operators');
	same($find('in:"Project Archive"'), [4], 'Named folder operator');
	same($find('is:unread is:starred has:attachment'), [1], 'Live flag combinations and indexed filenames');
	same($find('attachment:true'), [1, 13], 'Attachment flag and indexed filename each match');
	same($find('in:inbox', filters: ['aanMij' => true]), [1], 'Recipient filter resolves to the account address');
	same($find('resum after:2026-03-29 before:2026-03-30'), [1, 4], 'Inclusive lower and exclusive upper date');
	same($find('resum', filters: ['vanaf' => '2026-03-29', 'tot' => '2026-03-29']), [1, 4], 'Calendar date filters on DST transition');
	same($find('label:important'), [1], 'Label belongs to the searching user');
	same($find('label:"Ben Only"'), [], 'Another user’s label cannot match the same Internet Message-ID');
	same($find('resum', 'ben'), [8], 'Other account cannot read Ada’s index');
	statement($pdo, 'INSERT INTO *PREFIX*mail_delegations VALUES (?,?)', [1, 'ben']);
	same($find('resum', 'ben'), [1, 2, 4, 8], 'Live account delegation grants eligible folders');
	same($find('label:important', 'ben'), [], 'Delegation does not share the owner’s labels');
	statement($pdo, 'DELETE FROM *PREFIX*mail_delegations WHERE user_id=?', ['ben']);
	same($find('resum', 'ben'), [8], 'Live revocation takes effect immediately');

	[$mysqlSql, $mysqlParams] = $compile('subject:"100%_!" résumé', mode: 'mysql');
	same(str_contains($mysqlSql, 'CONCAT(') && !str_contains($mysqlSql, ' || '), true, 'MySQL concatenation fragment');
	same($mysqlParams, ['%100!%!_!!%', '%resume%'], 'MySQL compiler escapes LIKE values and binds them');
	[$ftsSql, $ftsParams] = $compile('résum', mode: 'fts');
	same(str_contains($ftsSql, "to_tsquery('simple', ?)"), true, 'PostgreSQL FTS parameter fragment');
	same($ftsParams, ['resum:*', '%resum%'], 'FTS preserves prefix search and checks long bodies');
	[$phraseSql, $phraseParams] = $compile('"night café"', mode: 'fts');
	same(str_contains($phraseSql, "LIKE ? ESCAPE '!'") && $phraseParams === ['%night cafe%'], true, 'FTS phrases use escaped substring matching');

	$connection = new class($pdo) implements IDBConnection {
		public string $provider = 'sqlite';
		public string $sql = '';

		public function __construct(private PDO $pdo) {
		}

		public function getDatabaseProvider(): string {
			return $this->provider;
		}

		public function executeStatement(string $sql, array $params = []): int {
			$this->sql = $sql;
			return $this->provider === 'sqlite' ? statement($this->pdo, $sql, $params)->rowCount() : 0;
		}
	};
	$metrics = new Metrics($connection);
	foreach ([7, 2, 13, 1] as $duration) {
		$metrics->record('search_duration_ms', $duration);
	}
	$metrics->record('fixture-private-name', 50);
	$metrics->record('cache_hits');
	same($pdo->query('SELECT metric,samples,total,peak FROM oc_osm_counts ORDER BY metric')->fetchAll(PDO::FETCH_NUM), [
		['cache_hits', 1, 1, 1], ['search_duration_ms', 4, 23, 13],
	], 'SQLite metrics upsert aggregates allowed names only');
	$connection->provider = IDBConnection::PLATFORM_MYSQL;
	$metrics->record('cache_hits', 3);
	same(str_contains($connection->sql, 'ON DUPLICATE KEY UPDATE') && str_contains($connection->sql, 'GREATEST('),
		true, 'MySQL metrics upsert fragment');

	echo "SQLite portability fixtures passed. MySQL and PostgreSQL search fragments checked without a database connection.\n";
}
