<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Search;

use OCA\Mail\Db\Mailbox;

trait IndexOpslag {
	private function save(array $row, int $retry, array $fields): void {
		// Check identity again after I/O. A concurrent reset or move must not
		// attach a late body to the replacement message.
		$identity = [$row['id'], $row['mailbox_id'], $row['uid'], $row['account_id'], $row['user_id']];
		$hasMessageId = $row['message_id'] !== null;
		$live = Scope::SOURCE . 'WHERE m.id=? AND b.id=? AND m.uid=? AND a.id=? AND a.user_id=? AND ' . Scope::VISIBLE
			. ($hasMessageId ? ' AND m.message_id=?' : ' AND m.message_id IS NULL') . ' AND ' . self::UNLOCKED;
		$cutoff = time() - Mailbox::LOCK_TIMEOUT;
		$args = [...$identity, ...($hasMessageId ? [$row['message_id']] : []), $cutoff, $cutoff, $cutoff];
		$level = $retry > 0 ? min(self::MAX_RETRY_LEVEL, (int)$row['attempts'] + 1) : 0;
		$values = [$retry, $level, ...array_map([Scope::class, 'fold'], $fields ?: array_fill(0, 6, ''))];
		$this->db->beginTransaction();
		try {
			$previous = $this->db->executeQuery('SELECT mailbox_id,mail_uid,account_id,owner_uid,retry_at
				FROM *PREFIX*osm_search WHERE message_id=?', [$row['id']])->fetchAssociative();
			$matches = $previous && (int)$previous['mailbox_id'] === (int)$row['mailbox_id']
				&& (int)$previous['mail_uid'] === (int)$row['uid'] && (int)$previous['account_id'] === (int)$row['account_id']
				&& $previous['owner_uid'] === $row['user_id'];
			if (!$matches || (int)$previous['retry_at'] > 0) {
				if ($previous && $this->db->executeQuery('SELECT 1' . $live, $args)->fetchOne()) {
					$this->db->executeStatement('DELETE FROM *PREFIX*osm_search WHERE message_id=?', [$row['id']]);
				}
				$this->db->executeStatement('INSERT INTO *PREFIX*osm_search
					(message_id,mailbox_id,mail_uid,account_id,owner_uid,retry_at,attempts,sender_txt,to_txt,cc_txt,subject_txt,files_txt,body_txt)
					SELECT m.id,b.id,m.uid,a.id,a.user_id,?,?,?,?,?,?,?,?' . $live, [...$values, ...$args]);
			}
			$this->db->commit();
		} catch (\Throwable $e) {
			$this->db->rollBack();
			throw $e;
		}
	}

	private function purgeStale(int $now): void {
		$after = (int)$this->config->getAppValue(self::APP, 'index_purge_after', '0');
		$due = (int)$this->config->getAppValue(self::APP, 'index_purge_at', '0');
		if ($after === 0 && $now < $due) {
			return;
		}
		$ids = $this->db->executeQuery('SELECT message_id FROM *PREFIX*osm_search WHERE message_id>? ORDER BY message_id LIMIT ' . self::WINDOW,
			[$after])->fetchFirstColumn();
		if (!$ids) {
			$this->config->setAppValue(self::APP, 'index_purge_after', '0');
			$this->config->setAppValue(self::APP, 'index_purge_at', (string)($now + self::RECOVERY_INTERVAL));
			return;
		}
		$top = (int)end($ids);
		$stale = $this->db->executeQuery('SELECT d.message_id FROM *PREFIX*osm_search d
			WHERE d.message_id>? AND d.message_id<=? AND NOT EXISTS (SELECT 1'
			. Scope::SOURCE . ' WHERE ' . Scope::MATCH . ' AND ' . Scope::VISIBLE . ')', [$after, $top])->fetchFirstColumn();
		if ($stale) {
			$this->db->executeStatement('DELETE FROM *PREFIX*osm_search WHERE message_id IN (' . implode(',', array_map('intval', $stale)) . ')');
		}
		$this->config->setAppValue(self::APP, 'index_purge_after', (string)$top);
	}
}
