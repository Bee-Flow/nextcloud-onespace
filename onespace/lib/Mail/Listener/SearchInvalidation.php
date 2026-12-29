<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Listener;

use OCA\OneSpace\Mail\BackgroundJob\PromptIndexJob;
use OCA\OneSpace\Mail\Service\Search\Scope;
use OCA\Mail\Events\MailboxCacheClearedEvent;
use OCA\Mail\Events\MessageDeletedEvent;
use OCA\Mail\Events\NewMessagesSynchronized;
use OCP\BackgroundJob\IJobList;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\IDBConnection;
use OCP\User\Events\UserDeletedEvent;

final class SearchInvalidation implements IEventListener {
	public function __construct(private IDBConnection $db, private IJobList $jobs, private Scope $scope) {
	}

	public function handle(Event $event): void {
		if ($event instanceof NewMessagesSynchronized) {
			$this->queue($event);
		} elseif ($event instanceof UserDeletedEvent) {
			$this->db->executeStatement('DELETE FROM *PREFIX*osm_search WHERE owner_uid=?', [$event->getUser()->getUID()]);
		} elseif ($event instanceof MailboxCacheClearedEvent || $event instanceof MessageDeletedEvent) {
			$sql = 'DELETE FROM *PREFIX*osm_search WHERE account_id=? AND mailbox_id=?';
			$params = [$event->getAccount()->getId(), $event->getMailbox()->getId()];
			if ($event instanceof MessageDeletedEvent) {
				// Mail 6 also emits deletion for the old UID after moving the
				// same database row. Reuse its body only within the same owner
				// and account, and only for an eligible destination.
				if ($this->scope->configured()) {
					$this->followMove((int)$params[0], (int)$params[1], $event->getUid());
				}
				$sql .= ' AND mail_uid=?';
				$params[] = $event->getUid();
			}
			$this->db->executeStatement($sql, $params);
		}
	}

	private function followMove(int $account, int $source, int $uid): void {
		$sql = 'SELECT m.id,m.mailbox_id,m.uid,a.user_id' . Scope::SOURCE
			. 'JOIN *PREFIX*osm_search d ON d.message_id=m.id AND d.account_id=a.id AND d.owner_uid=a.user_id
			WHERE d.account_id=? AND d.mailbox_id=? AND d.mail_uid=? AND m.mailbox_id<>d.mailbox_id AND ' . Scope::VISIBLE;
		$moved = $this->db->executeQuery($sql, [$account, $source, $uid])->fetchAssociative();
		if ($moved && $this->scope->allowed($moved['user_id'])) {
			$this->db->executeStatement('UPDATE *PREFIX*osm_search SET mailbox_id=?,mail_uid=?
				WHERE message_id=? AND account_id=? AND owner_uid=? AND mailbox_id=? AND mail_uid=?',
				[$moved['mailbox_id'], $moved['uid'], $moved['id'], $account, $moved['user_id'], $source, $uid]);
		}
	}

	private function queue(NewMessagesSynchronized $event): void {
		try {
			$mailbox = $event->getMailbox();
			$id = (int)$mailbox->getId();
			if ($id > 0 && $event->getMessages() && $this->scope->configured()
				&& $this->scope->allowed($event->getAccount()->getUserId())) {
				// Nextcloud deduplicates jobs with the same class and argument.
				// Resolve mailbox ownership and eligibility again in the worker.
				$this->jobs->add(PromptIndexJob::class, ['mailbox' => $id]);
			}
		} catch (\Throwable) {
			// Periodic recovery covers an unavailable queue without interrupting Mail.
		}
	}
}
