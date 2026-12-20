<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use OCP\ICacheFactory;
use OCP\IConfig;
use OCP\IUser;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;

/** Short-lived hints only. Access and saved changes never depend on the presence cache. */
final class BoardRoom {
    private const COLORS = ['#9e4069', '#0b6d84', '#0958c3', '#6d44af', '#a24d0d', '#17734b'];
    private const TTL = 18;

    public function __construct(
        private ICacheFactory $factory,
        private ILockingProvider $locks,
        private IConfig $config,
    ) {
    }

    public function available(): bool {
        return $this->factory->isAvailable();
    }

    public function actor(IUser $user): string {
        return hash_hmac('sha256', "onespace:board\0" . $user->getUID(), $this->config->getSystemValueString('secret'));
    }

    /** At most one cursor per signed-in account. Never trust a client-supplied display name or identity. */
    public function presence(int $fileId, IUser $user, array $point, bool $leave, bool $editable, array $present): array {
        $room = 'room-' . $fileId;
        $key = 'onespace/' . $room;
        $now = time();
        $me = $this->actor($user);
        $cache = $this->factory->createDistributed('onespace-boards');
        $locked = false;
        try {
            try {
                $this->locks->acquireLock($key, ILockingProvider::LOCK_EXCLUSIVE);
                $locked = true;
            } catch (LockedException) {
                // A concurrent heartbeat has the roster. The next one will publish our new position.
            }
            $peers = array_filter((array)($cache->get($room) ?: []), static fn (array $p) => $p['until'] > $now);
            unset($peers[$me]);
            if ($locked) {
                if (!$leave && count($peers) < 100) {
                    $peers[$me] = [
                        'name' => mb_substr($user->getDisplayName(), 0, 80),
                        'editable' => $editable,
                        'view' => $editable ? $this->viewport($present) : null,
                        'color' => self::COLORS[hexdec(substr($me, 0, 4)) % count(self::COLORS)],
                        'until' => $now + self::TTL,
                        'x' => $this->coordinate($point['x'] ?? null),
                        'y' => $this->coordinate($point['y'] ?? null),
                    ];
                }
                $cache->set($room, $peers, self::TTL);
                unset($peers[$me]);
            }
            $visible = [];
            foreach ($peers as $id => $peer) {
                unset($peer['until']);
                $visible[] = ['id' => substr($id, 0, 16)] + $peer;
            }
            return $visible;
        } finally {
            if ($locked) {
                $this->locks->releaseLock($key, ILockingProvider::LOCK_EXCLUSIVE);
            }
        }
    }

    private function viewport(array $view): ?array {
        $x = $this->coordinate($view['x'] ?? null);
        $y = $this->coordinate($view['y'] ?? null);
        $zoom = $view['zoom'] ?? null;
        if ($x === null || $y === null || !(is_int($zoom) || is_float($zoom)) || $zoom < 0.00005 || $zoom > 5) {
            return null;
        }
        $position = ['x' => $x, 'y' => $y, 'zoom' => $zoom];
        // An older or incomplete view still carries a usable center and zoom.
        $width = $view['width'] ?? null;
        $height = $view['height'] ?? null;
        if (is_int($width) && is_int($height) && $width > 0 && $height > 0 && max($width, $height) <= 65536) {
            $position['width'] = $width;
            $position['height'] = $height;
        }
        return $position;
    }

    private function coordinate(mixed $value): ?float {
        return (is_float($value) || is_int($value)) && abs($value) <= 1000000 ? round($value, 1) : null;
    }
}
