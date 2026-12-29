<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Search;

use OCP\ICacheFactory;
use OCP\IDBConnection;

/**
 * A complete coverage check is a potentially large anti-join. Cache only the
 * completion bit. Search rows, snippets and ACLs always come from live joins.
 */
final class Coverage {
	public function __construct(private IDBConnection $db, private ICacheFactory $factory, private Metrics $metrics) {
	}

	public function partial(string $uid, array $boxes, string $where): bool {
		$cache = null;
		if (!$this->db->inTransaction()) {
			try {
				$cache = $this->factory->createDistributed('osm-coverage');
				$identity = hash_init('sha256');
				hash_update($identity, $uid . "\0");
				foreach ($boxes as $box) {
					hash_update($identity, serialize([$box['id'], $box['user_id'], $box['sync_new_token'],
						$box['sync_changed_token'], $box['sync_vanished_token']]));
				}
				// A new Mail ID invalidates a positive result even before the next cron run.
				hash_update($identity, (string)$this->db->executeQuery('SELECT MAX(id) FROM *PREFIX*mail_messages')->fetchOne());
				$key = hash_final($identity);
				if ($cache->get($key)) {
					$this->metrics->record('coverage_hits');
					return false;
				}
			} catch (\Throwable) {
				$cache = null;
			}
		}

		$sql = 'SELECT 1' . Scope::SOURCE . 'LEFT JOIN *PREFIX*osm_search d ON ' . Scope::MATCH
			. ' WHERE ' . $where . ' AND (d.message_id IS NULL OR d.retry_at>0) LIMIT 1';
		if ($this->db->executeQuery($sql, [$uid,$uid])->fetchOne()) {
			return true;
		}
		if ($cache) {
			try {
				$cache->set($key, 1, 20);
			} catch (\Throwable) {
				// Recheck on the next search.
			}
		}
		return false;
	}
}
