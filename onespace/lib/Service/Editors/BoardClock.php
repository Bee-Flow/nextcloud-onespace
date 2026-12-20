<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use OCP\ICache;
use OCP\ICacheFactory;
use OCP\IUser;
use OCP\Lock\ILockingProvider;

/**
 * Session state is transient. A timer has an independent revision so a stale
 * stop request can never end a new round. The browser only sets the duration.
 */
final class BoardClock {
    public function __construct(
        private ICacheFactory $factory,
        private ILockingProvider $locks,
    ) {
    }

    private function current(ICache $cache, string $key, int $now): ?array {
        $state = $cache->get($key);
        if (!is_array($state)) {
            return null;
        }
        if ($state['running']) {
            $state['remaining'] = $state['ends'] - $now;
        }
        return $state['remaining'] > 0 ? $state : null;
    }

    private function publicState(?array $state): ?array {
        if ($state === null) {
            return null;
        }
        unset($state['ends']);
        return $state;
    }

    public function read(int $id): ?array {
        $cache = $this->factory->createDistributed('onespace-boards');
        return $this->publicState($this->current($cache, 'timer-' . $id, time()));
    }

    public function update(int $id, IUser $user, string $action, int $seconds, string $revision): array {
        if (!in_array($action, ['start', 'pause', 'resume', 'stop'], true)
            || ($action === 'start' && ($seconds < 30 || $seconds > 5400))) {
            throw new \InvalidArgumentException();
        }
        $cache = $this->factory->createDistributed('onespace-boards');
        $key = 'timer-' . $id;
        $lock = 'onespace/' . $key;
        $this->locks->acquireLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
        try {
            $now = time();
            $timer = $this->current($cache, $key, $now);
            if (($timer['revision'] ?? '') !== $revision
                || ($action === 'start') !== ($timer === null)
                || ($action === 'pause' && !$timer['running'])
                || ($action === 'resume' && $timer['running'])) {
                throw new \DomainException();
            }
            if ($action === 'stop') {
                if (!$cache->remove($key)) {
                    throw new \RuntimeException();
                }
                return ['timer' => null];
            }
            $left = $timer['remaining'] ?? $seconds;
            $state = [
                'revision' => bin2hex(random_bytes(12)),
                'running' => $action !== 'pause',
                'remaining' => $left,
                'duration' => $timer['duration'] ?? $seconds,
                'ends' => $now + $left,
                'owner' => $timer['owner'] ?? mb_substr($user->getDisplayName(), 0, 80),
            ];
            $ttl = $state['running'] ? $left + 10 : 10800;
            if (!$cache->set($key, $state, $ttl) || $cache->get($key) === null) {
                throw new \RuntimeException();
            }
            return ['timer' => $this->publicState($state)];
        } finally {
            $this->locks->releaseLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
        }
    }
}
