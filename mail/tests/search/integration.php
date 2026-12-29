<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\Mail\Service\Search\Search;
use OCA\OneSpace\Mail\Service\Filter\MailBrug;
use OCP\IDBConnection;
use OCP\Server;

if (PHP_SAPI !== 'cli' || getenv('SMART_MAIL_FIXTURE') !== 'sm6-isolated-nc') {
	exit(1);
}
require 'lib/base.php';
set_exception_handler(static function (Throwable $e): void { fwrite(STDERR, $e->getMessage() . ' at '. $e->getLine() . PHP_EOL); exit(1); });

function check(bool $ok, string $test): void {
	if (!$ok) {
		throw new RuntimeException($test);
	}
}

function ids(array $result): array {
	return array_map(static fn (array $item): int => (int)$item['databaseId'], $result['items']);
}

function rejectsScope(Search $search, string $query, int $folder): void {
	try {
		$result = $search->find('piet', $query, [$folder]);
	} catch (InvalidArgumentException|DomainException|\OCP\AppFramework\OCS\OCSForbiddenException) {
		return;
	}
	check($result['items'] === [], 'An unauthorized folder returned results');
	check($result['suggestions'] === [] && $result['terms'] === [], 'An unauthorized folder returned suggestions or terms');
}

function withoutHint(array $result, string $marker, string $test): void {
	check($result['suggestions'] === [] && !in_array($marker, $result['terms'], true), $test);
}

$db = Server::get(IDBConnection::class);
$search = Server::get(Search::class);
$owner = 'sanne';
$other = 'piet';
$proof = 'zephryndovalen';
$typo = 'zephryndovlen';
$paging = 'limerovensali';

$db->beginTransaction();
try {
	$ownerDoc = $db->executeQuery("SELECT d.message_id,d.mailbox_id,d.account_id,d.body_txt,b.my_acls,m.uid
		FROM *PREFIX*osm_search d
		JOIN *PREFIX*mail_messages m ON m.id=d.message_id AND m.mailbox_id=d.mailbox_id
		JOIN *PREFIX*mail_mailboxes b ON b.id=d.mailbox_id AND b.account_id=d.account_id
		JOIN *PREFIX*mail_accounts a ON a.id=b.account_id AND a.user_id=d.owner_uid
		WHERE d.owner_uid=? AND d.account_id IN (1,2) AND d.retry_at=0 AND d.body_txt LIKE ?
			AND m.flag_deleted IS NOT TRUE AND m.encrypted IS NOT TRUE
		ORDER BY d.message_id LIMIT 1", [$owner, '%korenaar%'])->fetchAssociative();
	check($ownerDoc !== false, 'The fixture needs an indexed Korenaar message for Sanne');
	$message = (int)$ownerDoc['message_id'];
	$folder = (int)$ownerDoc['mailbox_id'];
	$account = (int)$ownerDoc['account_id'];
	$otherFolder = (int)$db->executeQuery("SELECT b.id FROM *PREFIX*mail_mailboxes b
		JOIN *PREFIX*mail_accounts a ON a.id=b.account_id
		WHERE a.user_id=? AND a.id=3 AND b.selectable IS NOT FALSE
			AND b.sync_new_token IS NOT NULL AND b.sync_changed_token IS NOT NULL AND b.sync_vanished_token IS NOT NULL
			AND (b.my_acls LIKE '%r%' OR (b.my_acls IS NULL AND b.shared IS NOT TRUE))
		ORDER BY b.id LIMIT 1", [$other])->fetchOne();
	$secondFolder = (int)$db->executeQuery('SELECT b.id FROM *PREFIX*mail_mailboxes b
		JOIN *PREFIX*mail_accounts a ON a.id=b.account_id WHERE a.user_id=? AND b.id<>? LIMIT 1',
		[$owner, $folder])->fetchOne();
	check($otherFolder > 0 && $secondFolder > 0, 'Fixture mailbox boundaries are missing');
	check(!(int)$db->executeQuery('SELECT COUNT(*) FROM *PREFIX*mail_delegations WHERE user_id=? AND account_id IN (1,2)',
		[$other])->fetchOne(), 'Piet must start without delegation to Sanne');
	check($search->find($owner, 'Korenaar', [$folder])['items'] !== [], 'The owner must find indexed fixture text');

	$pdf = $search->find($owner, 'filename:pdf');
	check($pdf['items'] !== [], 'The owner must find the indexed PDF filename');
	check(!$pdf['bodySearched'], 'Filename matching must not imply a body search');
	check(!$search->find($owner, 'Korenaar', [$folder], ['body' => false])['bodySearched'], 'Headers-only queries must omit the body indicator');
	check($search->find($owner, '"Korenaar"', [$folder])['bodySearched'], 'Quoted text must include the body indicator');
	$db->executeStatement('UPDATE *PREFIX*osm_search SET body_txt=? WHERE message_id=?',
		[str_repeat('preamble ', 2000) . $ownerDoc['body_txt'] . ' ' . $proof, $message]);
	$read = static fn (string $uid, ?array $folders = null): array => $search->find($uid, $proof, $folders);
	$hits = $read($owner, [$folder]);
	check(ids($hits) === [$message] && (int)$hits['items'][0]['mailboxId'] === $folder,
		'An exact body term must find the message in its current folder');
	check(str_contains($hits['items'][0]['previewText'], $proof) && mb_strlen($hits['items'][0]['previewText']) <= 201,
		'A deep body match must have a bounded, relevant snippet');
	check($hits['suggestions'] !== [] && in_array($proof, $hits['terms'], true),
		'The authorized message must contribute address suggestions and a term');
	check(ids($search->find($owner, $proof, [$folder], ['body' => false])) === [],
		'A body-only match leaked into a header-only search');
	check(ids($read($owner, [$secondFolder])) === [], 'An explicit sibling folder must restrict results');
	check(ids($read($other)) === [], 'Piet can see Sanne’s indexed body text');
	rejectsScope($search, $proof, $folder);
	withoutHint($search->find($other, $typo), $proof, 'Piet can infer a private term before delegation');

	$db->executeStatement('INSERT INTO *PREFIX*mail_delegations (account_id,user_id) VALUES (?,?)', [$account, $other]);
	$counts = static fn (): array => (array)Server::get(MailBrug::class)->postvak($other, false, false, false, $folder, 30, true)['tellers'];
	$db->executeStatement('UPDATE *PREFIX*mail_mailboxes SET unseen=17 WHERE id=?', [$folder]);
	check(($counts()[$folder] ?? null) === 17, 'A delegated follower must see current unread counts without a fast page');
	$db->executeStatement("UPDATE *PREFIX*mail_mailboxes SET shared=TRUE, my_acls='l' WHERE id=?", [$folder]);
	check(!isset($counts()[$folder]), 'Read ACL removal must hide counts');
	$db->executeStatement("UPDATE *PREFIX*mail_mailboxes SET my_acls='lr' WHERE id=?", [$folder]);
	check(($counts()[$folder] ?? null) === 17, 'Readable shared mailboxes must supply current counts');
	$db->executeStatement("UPDATE *PREFIX*mail_mailboxes SET shared=FALSE,my_acls=? WHERE id=?", [$ownerDoc['my_acls'], $folder]);
	$delegated = $read($other, [$folder]);
	check(ids($delegated) === [$message], 'A fresh delegation must grant live search access');
	check($delegated['suggestions'] === $hits['suggestions'] && $delegated['terms'] === $hits['terms'],
		'A fresh delegation must allow the scoped suggestions and terms');
	$db->executeStatement('DELETE FROM *PREFIX*mail_delegations WHERE account_id=? AND user_id=?', [$account, $other]);
	check(ids($read($other)) === [], 'Revoked delegation still returns a matching message');
	check(!isset($counts()[$folder]), 'Delegation revocation must also hide counters');
	withoutHint($search->find($other, $typo), $proof, 'Revoked delegation still leaks a suggested or parsed term');
	rejectsScope($search, $proof, $folder);

	$db->executeStatement('UPDATE *PREFIX*mail_mailboxes SET my_acls=? WHERE id=?', ['l', $folder]);
	check(ids($read($owner)) === [], 'The stale document remains visible after read ACL removal');
	withoutHint($search->find($owner, $typo), $proof, 'An unreadable folder still contributes a suggested or parsed term');
	$db->executeStatement('UPDATE *PREFIX*mail_mailboxes SET my_acls=? WHERE id=?', [$ownerDoc['my_acls'], $folder]);
	check(ids($read($owner, [$folder])) === [$message], 'Restoring the ACL must restore visibility');

	$db->executeStatement('UPDATE *PREFIX*mail_messages SET flag_seen=FALSE,flag_flagged=TRUE WHERE id=?', [$message]);
	$flagged = "$proof is:unread is:starred";
	check(ids($search->find($owner, $flagged, [$folder])) === [$message], 'Flag filters must use current Mail state');
	check(ids($search->find($other, $flagged)) === [], 'A live flag filter leaks a revoked user’s document');
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET flag_seen=TRUE,flag_flagged=FALSE WHERE id=?', [$message]);
	check(ids($search->find($owner, $flagged, [$folder])) === [], 'A cached unread or starred flag still affects results');
	check(ids($search->find($owner, "$proof is:read", [$folder])) === [$message], 'The freshly read flag should match is:read');

	$db->executeStatement('UPDATE *PREFIX*mail_messages SET encrypted=TRUE WHERE id=?', [$message]);
	check(ids($read($owner)) === [], 'An encrypted message returned a previously indexed body');
	withoutHint($search->find($owner, $typo), $proof, 'An encrypted message still influences suggestions or terms');
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET encrypted=FALSE WHERE id=?', [$message]);

	$db->executeStatement('UPDATE *PREFIX*mail_accounts SET user_id=? WHERE id=?', [$other, $account]);
	check(ids($read($owner)) === [] && ids($read($other)) === [],
		'Changing account ownership retained access to the stale document');
	withoutHint($search->find($other, $typo), $proof, 'Account reassignment exposed a stale term');
	$db->executeStatement('UPDATE *PREFIX*mail_accounts SET user_id=? WHERE id=?', [$owner, $account]);

	$newUid = 1 + (int)$db->executeQuery('SELECT MAX(uid) FROM *PREFIX*mail_messages WHERE mailbox_id=?', [$otherFolder])->fetchOne();
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET mailbox_id=?,uid=? WHERE id=?', [$otherFolder, $newUid, $message]);
	check(ids($read($owner)) === [] && ids($read($other, [$otherFolder])) === [],
		'Moving a message across accounts exposed its stale document to either user');
	withoutHint($search->find($other, $typo), $proof, 'Moving a message across accounts exposed a stale term');
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET mailbox_id=?,uid=? WHERE id=?', [$folder, $ownerDoc['uid'], $message]);

	$pageIds = array_map('intval', $db->executeQuery('SELECT d.message_id FROM *PREFIX*osm_search d
		JOIN *PREFIX*mail_messages m ON m.id=d.message_id AND m.mailbox_id=d.mailbox_id
		WHERE d.owner_uid=? AND d.retry_at=0 AND m.flag_deleted IS NOT TRUE AND m.encrypted IS NOT TRUE
			ORDER BY d.message_id LIMIT 150', [$owner])->fetchFirstColumn());
	check(count($pageIds) >= 75, 'Fixture needs enough visible indexed messages for two pages');
	foreach ($pageIds as $pageId) {
		$db->executeStatement('UPDATE *PREFIX*osm_search SET body_txt=? WHERE message_id=?', [$paging, $pageId]);
	}
	$pageOne = $search->find($owner, $paging);
	check(is_numeric($pageOne['next']), 'A multi-page search must return a next offset');
	$pageTwo = $search->find($owner, $paging, null, [], 'relevance', (int)$pageOne['next']);
	check($pageTwo['items'] !== [] && !array_intersect(ids($pageOne), ids($pageTwo)), 'Paged results repeated earlier messages');
	$db->executeStatement('UPDATE *PREFIX*osm_search SET body_txt=? WHERE message_id=?',
		[$ownerDoc['body_txt'] . ' ' . $proof, $message]);

	$db->executeStatement('UPDATE *PREFIX*mail_messages SET flag_deleted=TRUE WHERE id=?', [$message]);
	check(ids($read($owner)) === [], 'A message marked deleted still returned stale index text');
	$db->executeStatement('UPDATE *PREFIX*mail_messages SET flag_deleted=FALSE WHERE id=?', [$message]);
	$db->executeStatement('DELETE FROM *PREFIX*mail_messages WHERE id=?', [$message]);
	check(ids($read($owner)) === [] && ids($read($other)) === [], 'A physically deleted message still returned stale index text');

	$baseline = $search->find($owner, $paging, [$folder]);
	check($baseline['partial'] === false, 'The covered fixture folder must start with a complete index');
	$missing = (int)$db->executeQuery('SELECT d.message_id FROM *PREFIX*osm_search d
		JOIN *PREFIX*mail_messages m ON m.id=d.message_id AND m.mailbox_id=d.mailbox_id
		WHERE d.mailbox_id=? AND d.retry_at=0 AND m.flag_deleted IS NOT TRUE AND m.encrypted IS NOT TRUE LIMIT 1', [$folder])->fetchOne();
	check($missing > 0, 'The coverage fixture requires another live indexed message in the same folder');
	$db->executeStatement('DELETE FROM *PREFIX*osm_search WHERE message_id=?', [$missing]);
	check($search->find($owner, $paging, [$folder])['partial'] === true, 'A missing visible index row must mark results partial');
	check($search->find($other, $paging, [$otherFolder])['partial'] === false,
		'A missing index row in a private folder must not affect another user’s coverage');
} finally {
	$db->rollBack();
}

echo "Search integration passed for indexed text, files, paging, live flags, delegation, ACLs, encryption and index lifecycle.\n";
