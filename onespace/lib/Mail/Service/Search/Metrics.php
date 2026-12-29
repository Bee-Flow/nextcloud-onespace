<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Service\Search;

use OCP\IDBConnection;

final class Metrics {
	public function __construct(private IDBConnection $db) {}

	// Fixed names, aggregate integers only. No account IDs, filters, errors or message data.
	public function record(string $name, int $value = 1): void {
		if (!in_array($name, ['sync_duration_ms','sync_reused','sync_conflicts','sync_lock_acquired','sync_lock_error','sync_lock_age_s',
			'search_duration_ms','search_errors','search_partial','cache_hits','cache_misses','coverage_hits','index_requests','index_fetched',
			'index_failed','job_failed','index_skipped','imap_errors','imap_search_requests','imap_sync_requests'], true)) {
			return;
		}
		try {
			$sql = 'INSERT INTO *PREFIX*osm_counts (metric,samples,total,peak) VALUES (?,1,?,?) ';
			$sql .= $this->db->getDatabaseProvider() === IDBConnection::PLATFORM_MYSQL
				? 'ON DUPLICATE KEY UPDATE samples=samples+1,total=total+?,peak=GREATEST(peak,?)'
				: 'ON CONFLICT(metric) DO UPDATE SET samples=*PREFIX*osm_counts.samples+1,total=*PREFIX*osm_counts.total+?,
				   peak=CASE WHEN *PREFIX*osm_counts.peak > ? THEN *PREFIX*osm_counts.peak ELSE excluded.peak END';
			$this->db->executeStatement($sql, [$name,$value,$value,$value,$value]);
		} catch (\Throwable) {
			// A statistics failure must not block reading or synchronising mail.
		}
	}
}
