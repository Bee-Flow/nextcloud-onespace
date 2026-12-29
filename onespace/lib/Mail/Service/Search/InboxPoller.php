<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Search;

use OCA\Mail\Db\MailboxMapper;
use OCA\Mail\Exception\MailboxLockedException;
use OCA\Mail\Protocol\ProtocolFactory;
use OCA\Mail\Service\AccountService;
use OCP\{ICacheFactory,IConfig,IDBConnection,Server};
use OCP\Lock\{ILockingProvider,LockedException};
use Psr\Log\LoggerInterface;

/** Explicit OCC operation for installations with a sub-minute scheduler. */
final class InboxPoller {
	private const APP = 'onespace';
	private const LOCK = 'onespace/mail/inbox-poll';

	public function __construct(
		private IDBConnection $db,
		private IConfig $config,
		private ICacheFactory $caches,
		private ILockingProvider $locks,
		private Scope $scope,
		private Metrics $metrics,
		private Indexer $indexer,
		private LoggerInterface $logger,
	) {
	}

	public static function key(string $owner, int $id): string {
		return hash('sha256', self::APP . "/sync\0" . $owner . "\0" . $id);
	}

	public function poll(): array {
		$counts = ['checked'=>0, 'deferred'=>0, 'failed'=>0];
		if (!$this->scope->configured() || $this->config->getSystemValueInt('app.mail.background-sync-interval',0) === -1) {
			throw new \DomainException('Background sync is disabled');
		}
		try {
			$this->locks->acquireLock(self::LOCK, ILockingProvider::LOCK_EXCLUSIVE);
		} catch (LockedException) {
			return $counts;
		}
		try {
			// Rotate on large installations. Archives and never-opened folders
			// stay on the standard Mail schedule. Never force initial sync here.
			$after = (int)$this->config->getAppValue(self::APP, 'poll_after','0');
			$cache = $this->caches->createDistributed('osm-recent-sync');
			$sql = "SELECT b.id,a.id AS account_id,a.user_id FROM *PREFIX*mail_mailboxes b
				JOIN *PREFIX*mail_accounts a ON b.account_id=a.id
				WHERE a.protocol='imap' AND LOWER(b.name)='inbox' AND b.selectable IS NOT FALSE
				AND (b.my_acls LIKE '%r%' OR (b.my_acls IS NULL AND b.shared IS NOT TRUE))
				AND b.sync_new_token IS NOT NULL AND b.sync_changed_token IS NOT NULL AND b.sync_vanished_token IS NOT NULL
				ORDER BY CASE WHEN b.id>? THEN 0 ELSE 1 END,b.id LIMIT 32";
			$rows = $this->db->executeQuery($sql,[$after])->fetchAllAssociative();
			$until = time()+20;
			foreach ($rows as $row) {
				$id = (int)$row['id'];
				$owner = $row['user_id'];
				$after = $id;
				$key = self::key($owner,$id);
				$backoff = 'retry_'.$id;
				$retry = json_decode($this->config->getAppValue(self::APP,$backoff,'[]'),true);
				if (($retry['at'] ?? 0)>time() || $cache->get($key) || !$this->scope->allowed($owner)) {
					$counts['deferred']++;
					continue;
				}
				try {
					$this->locks->acquireLock($key,ILockingProvider::LOCK_EXCLUSIVE);
				} catch (LockedException) {
					$counts['deferred']++;
					$this->metrics->record('sync_conflicts');
					continue;
				}
				$start = hrtime(true);
				try {
					$account = Server::get(AccountService::class)->find($owner,(int)$row['account_id']);
					$box = Server::get(MailboxMapper::class)->findByUid($id,$owner);
					if (!$box->isCached() || $box->hasLocks(time()) || !$box->isInbox()
						|| $box->getAccountId() !== $account->getId() || !$account->getMailAccount()->canAuthenticateImap()) {
						$counts['deferred']++;
						continue;
					}
					$factory = Server::get(ProtocolFactory::class);
					$this->metrics->record('imap_sync_requests');
					$factory->mailboxConnector($account)->syncOne($account,$box);
					$factory->messageConnector($account)->syncMailbox($account,$box,$this->logger,
						\Horde_Imap_Client::SYNC_NEWMSGSUIDS | \Horde_Imap_Client::SYNC_FLAGSUIDS | \Horde_Imap_Client::SYNC_VANISHEDUIDS);
					$cache->set($key,1,20);
					$cache->set('web-' . $key,1,50);
					if ($retry) {
						$this->config->deleteAppValue(self::APP,$backoff);
					}
					$counts['checked']++;
				} catch (MailboxLockedException) {
					$this->metrics->record('sync_conflicts');
					$counts['deferred']++;
				} catch (\Throwable) {
					$level = min(7,($retry['level'] ?? 0)+1);
					$max = min(900,15 * (2 ** $level));
					$this->config->setAppValue(self::APP,$backoff,json_encode(['level'=>$level,'at'=>time()+random_int(intdiv($max,2),$max)]));
					$this->metrics->record('imap_errors');
					$counts['failed']++;
				} finally {
					$this->locks->releaseLock($key,ILockingProvider::LOCK_EXCLUSIVE);
					$this->metrics->record('sync_duration_ms',intdiv(hrtime(true)-$start,1000000));
				}
				if (time()>=$until) {
					break;
				}
			}
			$this->config->setAppValue(self::APP,'poll_after',(string)$after);
			$counts['selected'] = $this->indexer->batch();
			return $counts;
		} finally {
			$this->locks->releaseLock(self::LOCK,ILockingProvider::LOCK_EXCLUSIVE);
		}
	}
}
