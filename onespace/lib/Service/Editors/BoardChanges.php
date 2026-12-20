<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use OCP\ICache;

/**
 * Small edits to a large board. The file is always a complete, validated
 * document. A change set is applied only to the exact revision under lock.
 * The short-lived index contains revision hashes and item IDs, never text,
 * shapes, names or votes. A cache miss simply requires a full snapshot.
 */
final class BoardChanges {
    public const MAX_BYTES = 192 * 1024;
    private const MAX_ITEMS = 128;
    private const MAX_STEPS = 8;
    private const JSON = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_LINE_TERMINATORS;

    private function __construct(private array $upserts, private array $deletes) {
    }

    public static function decode(string $changes): self {
        if (strlen($changes) > self::MAX_BYTES) {
            throw new \LengthException();
        }
        $patch = json_decode($changes, false, 12);
        if (!is_object($patch) || count((array)$patch) !== 2
            || !is_array($patch->upserts ?? null) || !is_array($patch->deletes ?? null)
            || count($patch->upserts) + count($patch->deletes) > self::MAX_ITEMS
            || (!$patch->deletes && !$patch->upserts)) {
            throw new \InvalidArgumentException();
        }
        $seen = [];
        foreach ($patch->upserts as $item) {
            if (!is_object($item) || !BoardDocument::validId($item->id ?? null) || isset($seen[$item->id])) {
                throw new \InvalidArgumentException();
            }
            $seen[$item->id] = true;
        }
        foreach ($patch->deletes as $id) {
            if (!BoardDocument::validId($id) || isset($seen[$id])) {
                throw new \InvalidArgumentException();
            }
            $seen[$id] = true;
        }
        return new self($patch->upserts, $patch->deletes);
    }

    public function apply(string $document): string {
        $items = [];
        foreach (json_decode($document, false, 12)->items ?? [] as $item) {
            $items[$item->id] = $item;
        }
        foreach ($this->deletes as $id) {
            if (!isset($items[$id])) {
                throw new \InvalidArgumentException();
            }
            unset($items[$id]);
        }
        foreach ($this->upserts as $item) {
            $items[$item->id] = $item;
        }
        $next = json_encode(['version' => 1, 'items' => array_values($items)], self::JSON);
        if (!is_string($next) || !BoardDocument::valid($next)) {
            throw new \InvalidArgumentException();
        }
        return $next;
    }

    public function remember(ICache $cache, int $fileId, string $from, string $to): void {
        if ($from === $to) {
            return;
        }
        $key = 'changes-' . $fileId;
        $steps = $cache->get($key);
        if (($steps[0]['to'] ?? null) !== $from) {
            $steps = [];
        }
        $ids = [...$this->deletes, ...array_column($this->upserts, 'id')];
        array_unshift($steps, ['from' => $from, 'to' => $to, 'ids' => $ids]);
        $cache->set($key, array_slice($steps, 0, self::MAX_STEPS), 30);
    }

    public static function since(ICache $cache, int $fileId, string $from, string $to, string $document): ?string {
        if (!preg_match('/\A[a-f0-9]{64}\z/D', $from)) {
            return null;
        }
        $steps = $cache->get('changes-' . $fileId);
        if (!is_array($steps)) {
            return null;
        }
        $ids = [];
        foreach ($steps as $step) {
            if ($to !== $step['to']) {
                return null;
            }
            foreach ($step['ids'] as $id) {
                $ids[$id] = $id;
            }
            if (count($ids) > self::MAX_ITEMS) {
                return null;
            }
            $to = $step['from'];
            if ($from === $to) {
                $upserts = [];
                foreach (json_decode($document, false, 12)->items ?? [] as $item) {
                    if (isset($ids[$item->id])) {
                        $upserts[] = $item;
                        unset($ids[$item->id]);
                    }
                }
                $json = json_encode(['upserts' => $upserts, 'deletes' => array_values($ids)], self::JSON);
                return is_string($json) && strlen($json) <= self::MAX_BYTES && strlen($json) < strlen($document)
                    ? $json : null;
            }
        }
        return null;
    }
}
