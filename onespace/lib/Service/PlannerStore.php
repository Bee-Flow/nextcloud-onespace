<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use Throwable;

/**
 * Stores a revisioned board as one transactional aggregate. All writes,
 * including poker votes and grants, use optimistic compare-and-swap.
 */
final class PlannerStore {
    private const TABLE = 'onespace_boards';
    private const ACCESS = 'onespace_access';
    private const MAX_BYTES = 8 * 1024 * 1024;

    public function __construct(private IDBConnection $db, private PlannerIdentities $identities) {
    }

    public function identityRevision(): int {
        return $this->identities->revision();
    }

    public function get(string $id): array {
        if (!preg_match('/^[a-f0-9]{24}$/D', $id)) {
            throw PlannerError::missing();
        }
        $query = $this->db->getQueryBuilder();
        $result = $query->select('content', 'identity_rev')->from(self::TABLE)
            ->where($query->expr()->eq('boardid', $query->createNamedParameter($id)))
            ->executeQuery();
        $row = $result->fetchAssociative();
        $result->closeCursor();
        if (!$row) {
            throw PlannerError::missing();
        }
        return self::decode($row, $this->identities->since((int)$row['identity_rev']));
    }

    /** @param list<string> $groups */
    public function listFor(string $user, array $groups, string $after = '', int $limit = 0): \Generator {
        $principals = [PlannerIdentities::principal('user', $user)];
        foreach ($groups as $group) {
            $principals[] = PlannerIdentities::principal('group', (string)$group);
        }
        // Split large directory memberships to stay under SQLite's bind limit.
        $ids = [];
        $oldest = PHP_INT_MAX;
        foreach (array_chunk($principals, 500) as $chunk) {
            $q = $this->db->getQueryBuilder();
            $q->select('b.boardid', 'b.identity_rev')->from(self::ACCESS, 'a')
                ->innerJoin('a', self::TABLE, 'b', $q->expr()->eq('a.boardid', 'b.boardid'))
                ->where($q->expr()->in('a.principal', $q->createNamedParameter($chunk, IQueryBuilder::PARAM_STR_ARRAY)));
            if ($after !== '') {
                $q->andWhere($q->expr()->gt('b.boardid', $q->createNamedParameter($after)));
            }
            $result = $q->executeQuery();
            while (($row = $result->fetchAssociative()) !== false) {
                $ids[$row['boardid']] = true;
                $oldest = min($oldest, (int)$row['identity_rev']);
            }
            $result->closeCursor();
        }
        $removed = $ids ? $this->identities->since($oldest) : [];
        // A random board ID is stable while a card is edited or renamed.
        // Order across membership batches as well as within a database page.
        if ($limit) {
            ksort($ids, SORT_STRING);
        }
        // The driver can buffer every selected row, up to 8 MiB each.
        foreach (array_chunk(array_keys($ids), min(8, $limit ?: 8)) as $chunk) {
            $q = $this->db->getQueryBuilder();
            $q->select('content', 'identity_rev')->from(self::TABLE)
                ->where($q->expr()->in('boardid', $q->createNamedParameter($chunk, IQueryBuilder::PARAM_STR_ARRAY)));
            if ($limit) {
                $q->orderBy('boardid', 'ASC');
            }
            $result = $q->executeQuery();
            try {
                while (($row = $result->fetchAssociative()) !== false) {
                    yield self::decode($row, $removed);
                }
            } finally {
                $result->closeCursor();
            }
        }
    }

    public function save(array $board, ?int $previous, bool $grantsChanged = false): void {
        $identityRev = $board['_identityRev'];
        $previous = $board['_storedRevision'] ?? $previous;
        unset($board['_identityRev'], $board['_storedRevision']);
        $content = json_encode($board, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (strlen($content) > self::MAX_BYTES) {
            throw PlannerError::size('Dit bord is groter dan 8 MiB. Verdeel het werk over meerdere borden.');
        }

        $id = $board['id'];
        $this->db->beginTransaction();
        try {
            $q = $this->db->getQueryBuilder();
            $values = [
                'revision' => $q->createNamedParameter($board['version'], IQueryBuilder::PARAM_INT),
                'identity_rev' => $q->createNamedParameter($identityRev, IQueryBuilder::PARAM_INT),
                'changed' => $q->createNamedParameter($board['changed'], IQueryBuilder::PARAM_INT),
                'content' => $q->createNamedParameter($content),
            ];
            if ($previous === null) {
                $values['boardid'] = $q->createNamedParameter($id);
                $q->insert(self::TABLE)->values($values)->executeStatement();
            } else {
                $q->update(self::TABLE);
                foreach ($values as $key => $value) {
                    $q->set($key, $value);
                }
                $updated = $q->where($q->expr()->eq('boardid', $q->createNamedParameter($id)))
                    ->andWhere($q->expr()->eq('revision', $q->createNamedParameter($previous, IQueryBuilder::PARAM_INT)))
                    ->executeStatement();
                if ($updated !== 1) {
                    throw PlannerError::stale();
                }
            }
            if ($previous === null || $grantsChanged) {
                $this->syncAccess($id, $board['members']);
            }
            if ($identityRev !== $this->identityRevision()) {
                throw PlannerError::stale();
            }
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function purge(array $board): void {
        $id = $board['id'];
        $revision = $board['_storedRevision'] ?? $board['version'];
        $this->db->beginTransaction();
        try {
            $q = $this->db->getQueryBuilder();
            $rows = $q->delete(self::TABLE)
                ->where($q->expr()->eq('boardid', $q->createNamedParameter($id)))
                ->andWhere($q->expr()->eq('revision', $q->createNamedParameter($revision, IQueryBuilder::PARAM_INT)))
                ->executeStatement();
            if ($rows !== 1 || $board['_identityRev'] !== $this->identityRevision()) {
                throw PlannerError::stale();
            }
            $this->syncAccess($id, []);
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    private function syncAccess(string $id, array $members): void {
        $q = $this->db->getQueryBuilder();
        $q->delete(self::ACCESS)->where($q->expr()->eq('boardid', $q->createNamedParameter($id)))->executeStatement();
        foreach ($members as $member) {
            $key = PlannerIdentities::principal($member['kind'], $member['id']);
            $q = $this->db->getQueryBuilder();
            $q->insert(self::ACCESS)->values([
                'boardid' => $q->createNamedParameter($id),
                'principal' => $q->createNamedParameter($key),
            ])->executeStatement();
        }
    }

    private static function decode(array $row, array $removed): array {
        $board = json_decode($row['content'], true, 64, JSON_THROW_ON_ERROR);
        PlannerIdentities::apply($board, (int)$row['identity_rev'], $removed);
        return $board;
    }
}
