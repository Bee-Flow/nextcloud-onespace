<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\Mail\BackgroundJob\PromptIndexJob;
use OCA\OneSpace\Mail\Listener\SearchInvalidation;
use OCA\OneSpace\Mail\Service\Search\Indexer;
use OCA\Mail\Db\MailboxMapper;
use OCA\Mail\Db\Message;
use OCA\Mail\Events\MailboxCacheClearedEvent;
use OCA\Mail\Events\MessageDeletedEvent;
use OCA\Mail\Events\NewMessagesSynchronized;
use OCA\Mail\Service\AccountService;
use OCP\BackgroundJob\IJobList;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\Server;

if (PHP_SAPI !== 'cli' || getenv('SMART_MAIL_FIXTURE') !== 'sm6-isolated-nc') {
	exit(1);
}
require 'lib/base.php';
set_exception_handler(static function (Throwable $e): void { fwrite(STDERR, $e->getMessage() . ' at '. $e->getLine() . PHP_EOL); exit(1); });

function checkIndex(bool $ok, string $test): void {
	if (!$ok) {
		throw new RuntimeException($test);
	}
}

$db = Server::get(IDBConnection::class);
$config = Server::get(IConfig::class);
$jobs = Server::get(IJobList::class);
$indexer = Server::get(Indexer::class);
$listener = Server::get(SearchInvalidation::class);
$mailboxes = Server::get(MailboxMapper::class);
$accounts = Server::get(AccountService::class);
$count = static fn (string $where, array $params): int =>
	(int)$db->executeQuery("SELECT COUNT(*) FROM *PREFIX*osm_search WHERE $where", $params)->fetchOne();

$db->beginTransaction();
try {
	$document = $db->executeQuery("SELECT d.message_id,d.mail_uid,d.mailbox_id,m.message_id AS rfc_id FROM *PREFIX*osm_search d
		JOIN *PREFIX*mail_mailboxes b ON b.id=d.mailbox_id AND b.account_id=d.account_id
		JOIN *PREFIX*mail_messages m ON m.id=d.message_id AND m.uid=d.mail_uid AND m.mailbox_id=d.mailbox_id
		WHERE d.account_id=1 AND d.owner_uid=? AND d.retry_at=0 AND b.sync_new_lock IS NULL
		ORDER BY d.message_id LIMIT 1", ['sanne'])->fetchAssociative();
	checkIndex($document !== false, 'The fixture needs an indexed message in account 1');
	$account = $accounts->find('sanne', 1);
	$mailboxId = (int)$document['mailbox_id'];
	$mailbox = $mailboxes->findByUid($mailboxId, 'sanne');
	$argument = ['mailbox' => $mailboxId];
	$jobs->remove(PromptIndexJob::class, $argument);
	$jobCount = static fn (): int => (int)$db->executeQuery('SELECT COUNT(*) FROM *PREFIX*jobs WHERE class=? AND argument=?',
		[PromptIndexJob::class, json_encode($argument, JSON_THROW_ON_ERROR)])->fetchOne();
	checkIndex($jobCount() === 0, 'Fixture cannot clear the prompt job');
	$fake = new Message();
	$fake->setId((int)$document['message_id']);
	$event = new NewMessagesSynchronized($account, $mailbox, [$fake]);
	$listener->handle($event);
	$listener->handle($event);
	checkIndex($jobCount() === 1, 'Multiple sync chunks must queue one prompt job per mailbox');
	checkIndex($count('message_id=?', [$document['message_id']]) === 1, 'Queuing must leave indexed rows untouched');

	$destination = (int)$db->executeQuery('SELECT id FROM *PREFIX*mail_mailboxes WHERE account_id=1 AND id<>?
		AND selectable IS NOT FALSE AND shared IS NOT TRUE AND sync_new_token IS NOT NULL AND sync_changed_token IS NOT NULL
		AND sync_vanished_token IS NOT NULL ORDER BY id LIMIT 1', [$mailboxId])->fetchOne();
	checkIndex($destination > 0, 'Fixture requires an initialized destination');
	$newUid = 1 + (int)$db->executeQuery('SELECT MAX(uid) FROM *PREFIX*mail_messages WHERE mailbox_id=?', [$destination])->fetchOne();
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET mailbox_id=?,uid=? WHERE id=?', [$destination, $newUid, $document['message_id']]);
	$listener->handle(new MessageDeletedEvent($account, $mailbox, (int)$document['mail_uid']));
	checkIndex($count('message_id=? AND mailbox_id=? AND mail_uid=? AND retry_at=0', [$document['message_id'], $destination, $newUid]) === 1,
		'A native Mail move must transfer a ready document without fetching the body');
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET mailbox_id=?,uid=? WHERE id=?', [$mailboxId, $document['mail_uid'], $document['message_id']]);
	$listener->handle(new MessageDeletedEvent($account, $mailboxes->findByUid($destination, 'sanne'), $newUid));
	checkIndex($count('message_id=? AND mailbox_id=? AND mail_uid=?', [$document['message_id'], $mailboxId, $document['mail_uid']]) === 1,
		'Moving back must preserve the indexed document');

	$inactive = (int)$db->executeQuery('SELECT MIN(message_id) FROM *PREFIX*osm_search WHERE account_id=3')->fetchOne();
	$db->executeStatement("UPDATE *PREFIX*osm_search SET retry_at=1, attempts=1, owner_uid='inactive-example' WHERE message_id=?", [$inactive]);
	(new ReflectionMethod(Indexer::class, 'process'))->invoke($indexer, [
		['id' => $inactive, 'user_id' => 'inactive-example', 'attempts' => 1],
	]);
	checkIndex($count('message_id=? AND retry_at>?', [$inactive, time()]) === 1, 'Inactive users cannot monopolize retries');
	$db->executeStatement("UPDATE *PREFIX*osm_search SET retry_at=0, attempts=0, owner_uid='piet' WHERE message_id=?", [$inactive]);

	$listener->handle(new MessageDeletedEvent($account, $mailbox, (int)$document['mail_uid']));
	checkIndex($count('message_id=?', [$document['message_id']]) === 0, 'Deletion or move must invalidate the source UID');
	$mailboxes->lockForNewSync($mailbox);
	try {
		checkIndex($indexer->batchMailbox($mailboxId) === 0, 'Prompt indexing must skip a locked mailbox with a gap');
		checkIndex($count('message_id=?', [$document['message_id']]) === 0, 'The prompt job wrote a row while Mail held a sync lock');
	} finally {
		$mailboxes->unlockFromNewSync($mailbox);
	}
	$row = ['id' => $document['message_id'], 'mailbox_id' => $mailboxId, 'uid' => $document['mail_uid'],
		'account_id' => 1, 'user_id' => 'sanne', 'message_id' => $document['rfc_id'], 'attempts' => 0];
	$save = new ReflectionMethod(Indexer::class, 'save');
	$save->invoke($indexer, $row, 0, ['', '', '', '', '', 'Fixture write']);
	checkIndex($count('message_id=? AND body_txt=?', [$document['message_id'], 'fixture write']) === 1,
		'A live matching identity must allow indexing');
	$save->invoke($indexer, $row, 0, ['', '', '', '', '', 'Duplicate write']);
	checkIndex($count('message_id=? AND body_txt=?', [$document['message_id'], 'fixture write']) === 1,
		'A repeat write must leave an up-to-date index row intact');
	$listener->handle(new MessageDeletedEvent($account, $mailbox, (int)$document['mail_uid']));
	$row['uid'] = (int)$row['uid'] + 1;
	$save->invoke($indexer, $row, 0, ['', '', '', '', '', 'Stale write']);
	checkIndex($count('message_id=?', [$document['message_id']]) === 0, 'A stale UID must not be written');
	$listener->handle(new MailboxCacheClearedEvent($account, $mailbox));
	checkIndex($count('account_id=? AND mailbox_id=?', [1, $mailboxId]) === 0, 'A UIDVALIDITY reset must clear the old mailbox documents');

	$orphan = (int)$db->executeQuery('SELECT MIN(message_id) FROM *PREFIX*osm_search WHERE account_id=2')->fetchOne();
	checkIndex($orphan > 0, 'The fixture needs a second indexed account');
	$db->executeStatement('DELETE FROM *PREFIX*mail_accounts WHERE id=? AND user_id=?', [2, 'sanne']);
	checkIndex($count('message_id=?', [$orphan]) === 1, 'The fixture should leave an orphan to be swept');
	$config->setAppValue('onespace', 'index_purge_after', (string)max(0, $orphan - 1));
	$config->setAppValue('onespace', 'index_purge_at', '0');
	// Invoke maintenance directly to exercise physical cleanup without running an IMAP worker.
	(new ReflectionMethod(Indexer::class, 'purgeStale'))->invoke($indexer, time());
	checkIndex($count('message_id=?', [$orphan]) === 0, 'The bounded sweep failed to remove a deleted account’s document');
	checkIndex($count('account_id=? AND owner_uid=?', [3, 'piet']) > 0, 'The sweep removed another account’s documents');
} finally {
	$db->rollBack();
}

echo "Indexer prompt queue, locked-mailbox skip and stale-document cleanup passed.\n";
