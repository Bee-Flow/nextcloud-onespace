<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCP\DB\Exception;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use Throwable;

/**
 * A UID/GID can be reissued. A board may only refer to the current identity
 * if it was saved after the last removal. Keep one hash per retired principal.
 * This also covers former group members, who never had an access-index entry.
 */
final class Identities {
    private const TABLE = 'onespace_retired';
    private const CLOCK = 'sequence';

    public function __construct(private IDBConnection $db) {
    }

    public static function principal(string $kind, string $id): string {
        return hash('sha256', $kind . "\0" . $id);
    }

    public function revision(): int {
        $q = $this->db->getQueryBuilder();
        $result = $q->select('identity_rev')->from(self::TABLE)
            ->where($q->expr()->eq('principal', $q->createNamedParameter(self::CLOCK)))
            ->executeQuery();
        $revision = $result->fetchOne();
        $result->closeCursor();
        return (int)$revision;
    }

    public function retire(string $kind, string $id): void {
        $key = self::principal($kind, $id);
        // A fresh Nextcloud installation runs schema-only migrations. Create
        // the counter on first use and serialize increments in commit order.
        for ($attempt = 0; ; ++$attempt) {
            $this->db->beginTransaction();
            try {
                $q = $this->db->getQueryBuilder();
                $updated = $q->update(self::TABLE)
                    ->set('identity_rev', $q->func()->add('identity_rev', $q->createNamedParameter(1, IQueryBuilder::PARAM_INT)))
                    ->where($q->expr()->eq('principal', $q->createNamedParameter(self::CLOCK)))
                    ->executeStatement();
                if (!$updated) {
                    $this->insert(self::CLOCK, 1);
                }
                foreach ([self::TABLE, 'onespace_access'] as $table) {
                    $q = $this->db->getQueryBuilder();
                    $q->delete($table)->where($q->expr()->eq('principal', $q->createNamedParameter($key)))->executeStatement();
                }
                $this->insert($key, $this->revision());
                $this->db->commit();
                return;
            } catch (Throwable $e) {
                $this->db->rollBack();
                if ($attempt >= 2 || !$e instanceof Exception || !in_array($e->getReason(), [
                    Exception::REASON_DEADLOCK, Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION,
                ], true)) {
                    throw $e;
                }
            }
        }
    }

    private function insert(string $key, int $revision): void {
        $q = $this->db->getQueryBuilder();
        $q->insert(self::TABLE)->values([
            'principal' => $q->createNamedParameter($key),
            'identity_rev' => $q->createNamedParameter($revision, IQueryBuilder::PARAM_INT),
        ])->executeStatement();
    }

    /** @return array<string,int> One snapshot for an entire list of boards. */
    public function since(int $revision): array {
        $q = $this->db->getQueryBuilder();
        $result = $q->select('principal', 'identity_rev')->from(self::TABLE)
            ->where($q->expr()->gt('identity_rev', $q->createNamedParameter($revision, IQueryBuilder::PARAM_INT)))
            ->executeQuery();
        $removed = [];
        while (($row = $result->fetchAssociative()) !== false) {
            $removed[$row['principal']] = (int)$row['identity_rev'];
        }
        $result->closeCursor();
        return $removed;
    }

    /** Detach identity links before *any* permission check or projection.
     * Keep text, historical display names, files and all independent grants.
     * An orphan board has no owner. No other user is automatically promoted.
     */
    public static function apply(array &$board, int $saved, array $removed): void {
        $board['_identityRev'] = max($saved, $removed[self::CLOCK] ?? 0);
        if ($board['_identityRev'] === $saved) {
            return;
        }
        $affected = [];
        $retired = static function (string $id, string $kind = 'user') use ($saved, $removed, &$affected): bool {
            $key = self::principal($kind, $id);
            if (($removed[$key] ?? 0) <= $saved) {
                return false;
            }
            $affected[$key] = true;
            return true;
        };
        $board['members'] = array_values(array_filter($board['members'], static fn ($m) => !$retired($m['id'], $m['kind'])));
        if ($retired($board['owner'])) {
            $board['owner'] = '';
        }
        foreach ($board['cards'] as &$card) {
            if ($retired($card['creator'])) {
                $card['creator'] = '';
            }
            $card['assignees'] = array_values(array_filter($card['assignees'], static fn ($uid) => !$retired($uid)));
            foreach (['comments', 'attachments'] as $items) {
                foreach ($card[$items] as &$item) {
                    if ($retired($item['user'])) {
                        $item['user'] = '';
                    }
                }
                unset($item);
            }
        }
        unset($card);
        foreach ($board['activity'] as &$event) {
            if ($retired($event['user'])) {
                $event['user'] = '';
            }
        }
        unset($event);
        $poker = &$board['poker'];
        if ($poker) {
            if ($retired($poker['host'])) {
                $poker['host'] = $board['owner'];
            }
            foreach ($poker['votes'] as $index => &$vote) {
                if ($retired($vote['user'])) {
                    if ($poker['status'] === 'finished') {
                        $vote['user'] = '';
                    } else {
                        unset($poker['votes'][$index]);
                    }
                }
            }
            unset($vote);
            $poker['votes'] = array_values($poker['votes']);
        }
        if ($affected) {
            // Polling and command versions must change even before a normal
            // write persists the cleanup. Retain the actual CAS revision.
            $board['_storedRevision'] = $board['version'];
            $board['version'] += count($affected);
        }
    }
}
