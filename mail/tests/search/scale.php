<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
// Runs the complete PHP search service on session-local tables.
use OCA\OneSpace\Mail\Service\Search\Search;
use OCP\{IDBConnection,Server};

if (PHP_SAPI !== 'cli' || getenv('SMART_MAIL_FIXTURE') !== 'sm6-isolated-nc') {
	exit(1);
}
require 'lib/base.php';
set_exception_handler(static function (Throwable $e): void { fwrite(STDERR, $e->getMessage() . ' at '. $e->getLine() . PHP_EOL); exit(1); });

$db = Server::get(IDBConnection::class);
if ($db->getDatabaseProvider() !== 'postgres') {
	exit(1);
}
$search = Server::get(Search::class);
$db->executeStatement('SET max_parallel_workers_per_gather=0');
$db->executeStatement('SET jit=off');
foreach (['mail_accounts','mail_mailboxes','mail_messages','mail_delegations','mail_recipients','mail_message_tags','osm_search','osm_counts'] as $table) {
	$db->executeStatement("CREATE TEMP TABLE *PREFIX*$table (LIKE public.*PREFIX*$table INCLUDING DEFAULTS INCLUDING INDEXES) ON COMMIT PRESERVE ROWS");
}
$db->executeStatement("INSERT INTO *PREFIX*mail_accounts(id,user_id,name,email,protocol)
	SELECT i,CASE WHEN i<=3 THEN 'sanne' ELSE 'piet' END,'Account '||i,'user'||i||'@example.test','imap' FROM generate_series(1,6) i");
$db->executeStatement("INSERT INTO *PREFIX*mail_mailboxes(id,account_id,name,name_hash,messages,unseen,selectable,shared,sync_new_token,sync_changed_token,sync_vanished_token)
	SELECT i,1+(i-1)%6,'Folder '||i,md5(i::text),1,0,TRUE,FALSE,'n','c','v' FROM generate_series(1,126) i");
$db->executeStatement("INSERT INTO *PREFIX*mail_delegations(id,account_id,user_id) VALUES (1,1,'piet')");
$previous = 0;
foreach ([20000,100000,500000] as $n) {
	$db->executeStatement("INSERT INTO *PREFIX*mail_messages(id,uid,mailbox_id,sent_at,subject,flag_deleted,encrypted,flag_important)
		SELECT i,i,1+i%126,1700000000+i,'Document '||i,FALSE,FALSE,FALSE FROM generate_series(".($previous+1).",$n) i");
	$db->executeStatement("INSERT INTO *PREFIX*osm_search(message_id,mail_uid,mailbox_id,account_id,owner_uid,retry_at,attempts,sender_txt,to_txt,cc_txt,subject_txt,files_txt,body_txt)
		SELECT i,i,1+i%126,1+i%6,CASE WHEN i%6<3 THEN 'sanne' ELSE 'piet' END,0,0,'sender@example.test','receiver@example.test','','document '||i,'',
		md5(i::text)||repeat(' example project planning and attachments. ',10)||CASE WHEN i%109=0 THEN 'invoice hetzner' ELSE 'contract' END
		FROM generate_series(".($previous+1).",$n) i");
	$previous=$n;
	foreach (['mail_accounts','mail_mailboxes','mail_messages','osm_search','mail_delegations'] as $table) {
		$db->executeStatement("ANALYZE *PREFIX*$table");
	}
	$times=[];
	for ($i=0;$i<=10;$i++) {
		$t=hrtime(true);
		$r=$search->find('sanne','hetzner');
		$ms=(hrtime(true)-$t)/1e6;
		if (count($r['items'])!==40 || $r['partial'] || $r['next']!==40) {
			throw new RuntimeException('Scope or coverage mismatch');
		}
		if (!$i) {
			printf("%d cold %.2f ms\n",$n,$ms);
		} else {
			$times[]=$ms;
		}
	}
	sort($times);
	printf("%d median %.2f p95 %.2f ms\n",$n,($times[4]+$times[5])/2,$times[9]);
}
