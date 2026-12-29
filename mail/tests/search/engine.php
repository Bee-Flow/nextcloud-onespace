<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later
// Run inside a fresh, disposable Nextcloud installation with Nextcloud Mail and OneSpace enabled.
use OCA\OneSpace\Mail\Service\Search\{Search,Scope};
use OCP\{IConfig,IDBConnection,Server};

if (PHP_SAPI !== 'cli' || getenv('SMART_MAIL_FIXTURE') !== 'sm6-clean') {
	exit(1);
}
require 'lib/base.php';
set_exception_handler(static function (Throwable $e): void {
	fwrite(STDERR, $e->getMessage() . ' at ' . $e->getLine() . PHP_EOL);
	exit(1);
});
$db = Server::get(IDBConnection::class);
if ($db->executeQuery('SELECT 1 FROM *PREFIX*mail_accounts LIMIT 1')->fetchOne()
	|| !Server::get(IConfig::class)->getAppValue('onespace', 'filter_vanaf', '')) {
	throw new RuntimeException('An empty installation with a filter start date is required');
}
$search = Server::get(Search::class);
$engine = Server::get(Scope::class)->prepare();
$db->beginTransaction();
try {
	$db->executeStatement("INSERT INTO *PREFIX*mail_accounts(id,user_id,name,email,protocol)
		VALUES (1,'fixture','Support','support@example.test','imap')");
	$db->executeStatement("INSERT INTO *PREFIX*mail_mailboxes(id,account_id,name,name_hash,messages,unseen,selectable,shared,sync_new_token,sync_changed_token,sync_vanished_token)
		VALUES (1,1,'INBOX','test',2,1,TRUE,FALSE,'n','c','v')");
	foreach ([1 => 'factuur', 2 => str_repeat('larger document ', 8000) . 'deep match'] as $id=>$text) {
		$db->executeStatement("INSERT INTO *PREFIX*mail_messages(id,uid,mailbox_id,sent_at,subject,flag_deleted,encrypted,flag_important)
			VALUES (?,?,1,1700000000,'Résumé',FALSE,FALSE,FALSE)", [$id,$id]);
		$db->executeStatement("INSERT INTO *PREFIX*osm_search(message_id,mail_uid,mailbox_id,account_id,owner_uid,retry_at,attempts,sender_txt,to_txt,cc_txt,subject_txt,files_txt,body_txt)
			VALUES (?,?,1,1,'fixture',0,0,'sender@example.test','receiver@example.test','','resume','',?)", [$id,$id,$text]);
	}
	foreach (['factu'=>1, 'subject:résumé AND "deep match"'=>2, 'deep'=>2] as $term=>$id) {
		$r = $search->find('fixture',$term,[1]);
		if (count($r['items'])!==1 || $r['partial'] || $r['items'][0]['databaseId']!==$id
			|| ($id===2 && !str_contains($r['items'][0]['previewText'],'deep match'))) {
			throw new RuntimeException('Body, scope or snippet mismatch');
		}
	}
	$db->executeStatement("UPDATE *PREFIX*mail_mailboxes SET my_acls='l' WHERE id=1");
	$r = $search->find('fixture','resume');
	if ($r['items'] || $r['suggestions']) {
		throw new RuntimeException('ACL mismatch');
	}
	if ((int)$db->executeQuery("SELECT samples FROM *PREFIX*osm_counts WHERE metric='search_duration_ms'")->fetchOne()<3) {
		throw new RuntimeException('Missing metrics');
	}
	echo $db->getDatabaseProvider() . " ($engine) fresh install, short and long bodies, filters, ACL and metrics passed.\n";
} finally {
	$db->rollBack();
}
