<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCA\OneSpace\Service\Planner\Attachments;
use OCA\OneSpace\Service\Planner\Board;
use OCA\OneSpace\Service\Planner\BoardAccess;
use OCA\OneSpace\Service\Planner\BoardStore;
use OCA\OneSpace\Service\Planner\BoardView;
use OCA\OneSpace\Service\Planner\Input;
use OCA\OneSpace\Service\Planner\PlannerError;
use OCP\IUser;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;
use Throwable;

final class PlannerService {
    public function __construct(
        private BoardStore $store, private BoardAccess $access, private Attachments $files,
        private LanguageCatalog $catalog, private ILockingProvider $locks,
    ) {
    }

    public function boards(bool $details, bool $assigned, int $limit = 0, string $after = ''): array {
        $me = $this->access->current();
        $groups = $this->access->groups($me);
        $boards = [];
        foreach ($this->store->listFor($me->getUID(), $groups, $after, $limit) as $data) {
            $role = $this->access->role($data, $me, $groups);
            if ($role === '') {
                continue;
            }
            $tasks = $assigned ? BoardView::assigned($data, $role, $me->getUID()) : null;
            if ($assigned && $tasks === null) {
                continue;
            }
            // Count only visible entries. Never expose a hidden board's ID
            // in a cursor or build a directory roster for the lookahead.
            if ($limit && count($boards) === $limit) {
                return ['boards' => $boards, 'next' => $boards[$limit - 1]['id']];
            }
            if ($tasks !== null) {
                $boards[] = $tasks;
            } elseif ($details) {
                $boards[] = BoardView::detail(new Board($data, $this->access, $me, $this->catalog));
            } else {
                $boards[] = BoardView::summary($data, $role);
            }
        }
        if ($limit) {
            return ['boards' => $boards, 'next' => null];
        }
        usort($boards, static fn ($a, $b) => ($b['changed'] <=> $a['changed']) ?: strnatcasecmp($a['title'], $b['title']));
        return ['boards' => $boards];
    }

    private function load(IUser $me, string $id): Board {
        return new Board($this->store->get($id), $this->access, $me, $this->catalog);
    }

    public function board(string $id, int $since): array {
        $board = $this->load($this->access->current(), $id);
        if ($since === $board->data['version']) {
            return ['unchanged' => true, 'version' => $since];
        }
        return ['board' => BoardView::detail($board)];
    }

    public function people(string $query): array {
        return ['people' => $this->access->search($this->access->current(), $query)];
    }

    public function create(
        string $title, string $color, string $description, string $template, ?array $seed, string $copyFrom, bool $withCards,
    ): array {
        $identityRev = $this->store->identityRevision();
        $me = $this->access->current();
        $board = $copyFrom !== ''
            ? $this->load($me, $copyFrom)->duplicate($title, $withCards)
            : Board::create($this->access, $me, $title, $color, $description, $template, $seed, $this->catalog);
        $board->data['_identityRev'] = $identityRev;
        $this->store->save($board->data, null, true);
        return ['board' => BoardView::detail($board), 'id' => $board->data['id']];
    }

    private function commit(Board $board, bool $membersChanged = false): void {
        $previous = $board->data['version'];
        $board->data['version']++;
        $board->data['changed'] = $board->now;
        $this->store->save($board->data, $previous, $membersChanged);
    }

    public function command(string $id, int $version, string $action, array $data): array {
        $me = $this->access->current();
        for ($attempt = 0; ; ++$attempt) {
            $board = $this->load($me, $id);
            // A vote only overwrites this user's own choice in a named open
            // round. Re-read and merge simultaneous votes without replacing
            // another participant's update, or crossing a reveal/restart.
            if ($action !== 'poker.vote' && $version !== $board->data['version']) {
                throw PlannerError::stale($board->data['version']);
            }
            if ($action === 'board.purge') {
                $board->checkWrite($action, $data);
                if ($board->role !== 'owner' || !$board->data['deleted']) {
                    throw PlannerError::denied();
                }
                $this->store->purge($board->data);
                $this->files->clean($id);
                return ['board' => null, 'id' => $id, 'purged' => true];
            }
            $cleanup = [];
            if ($action === 'file.delete') {
                $entity = $this->files->detach($board, $data);
                $cleanup[] = $entity;
            } elseif ($action === 'list.purge' || $action === 'card.purge') {
                $entity = Input::key($data['id'] ?? '');
                $cleanup = $board->purgeItems($action, $entity);
            } else {
                $entity = $board->apply($action, $data);
            }
            try {
                $this->commit($board, str_starts_with($action, 'member.'));
            } catch (PlannerError $error) {
                if ($error->status !== 409) {
                    throw $error;
                }
                if ($action !== 'poker.vote' || $attempt >= 5) {
                    throw PlannerError::stale($this->load($me, $id)->data['version']);
                }
                continue;
            }
            foreach ($cleanup as $fileId) {
                $this->files->clean($id, $fileId);
            }
            return ['board' => BoardView::detail($board), 'id' => $entity];
        }
    }

    public function upload(string $id, int $version, string $cardId, ?array $upload): array {
        $board = $this->load($this->access->current(), $id);
        if ($version !== $board->data['version']) {
            throw PlannerError::stale($board->data['version']);
        }
        $board->checkWrite('file.create', []);
        // Nextcloud may create the board folder on the first write. Serialize
        // uploads before touching appdata, including cleanup of a lost revision.
        $key = 'onespace/uploads/' . $board->data['id'];
        try {
            $this->locks->acquireLock($key, ILockingProvider::LOCK_EXCLUSIVE);
        } catch (LockedException) {
            throw PlannerError::stale();
        }
        try {
            $file = $this->files->attach($board, $cardId, $upload);
            $this->commit($board);
        } catch (Throwable $e) {
            if (isset($file)) {
                $this->files->clean($id, $file);
            }
            throw $e;
        } finally {
            $this->locks->releaseLock($key, ILockingProvider::LOCK_EXCLUSIVE);
        }
        return ['board' => BoardView::detail($board), 'id' => $file];
    }

    public function download(string $id, string $fileId): array {
        $board = $this->load($this->access->current(), $id);
        return $this->files->download($board, $fileId);
    }
}
