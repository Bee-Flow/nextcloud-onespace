<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

final class BoardView {
    private static function activeLists(array $data): array {
        $active = array_filter($data['lists'], static fn ($list) => !$list['deleted'] && !$list['archived']);
        return array_column($active, null, 'id');
    }

    /** Build the board picker without constructing the command handlers for every board. */
    public static function summary(array $d, string $role): array {
        $summary = array_intersect_key($d, array_flip([
            'id', 'title', 'description', 'color', 'version', 'owner', 'archived', 'deleted', 'changed',
        ]));
        $summary['role'] = $role;
        $summary['count'] = 0;
        $summary['done'] = 0;
        $active = self::activeLists($d);
        foreach ($d['cards'] as $card) {
            if (!$card['deleted'] && !$card['archived'] && isset($active[$card['list']])) {
                ++$summary['count'];
                if ($card['status'] === 'done') {
                    ++$summary['done'];
                }
            }
        }
        return $summary;
    }

    /** Expose only the reader's view of a board, never the storage document. */
    public static function detail(Board $board): array {
        $d = $board->data;
        $summary = self::summary($d, $board->role);
        $d['people'] = $board->access->roster($d, $board->me);
        // Translate only in the reader's view. Existing shared board data stays
        // in place, including the original display text for older clients.
        foreach ($d['activity'] as &$event) {
            $event['text'] = $board->catalog->t($event['template'] ?? $event['text'], $event['parameters'] ?? []);
            unset($event['template'], $event['parameters']);
        }
        unset($event);
        unset($d['nextNumber'], $d['_identityRev'], $d['_storedRevision']);
        $d['poker'] = $board->planning->visiblePoker();
        return $summary + $d;
    }

    /** A lightweight projection for My Tasks. Never send comments, rosters or poker data here. */
    public static function assigned(array $data, string $role, string $uid): ?array {
        if ($data['deleted'] || $data['archived']) {
            return null;
        }
        $active = self::activeLists($data);
        $cards = [];
        $lists = [];
        $labels = [];
        $fields = array_flip([
            'id', 'number', 'type', 'title', 'description', 'priority', 'status', 'start', 'due',
            'list', 'labels', 'archived', 'deleted',
        ]);
        foreach ($data['cards'] as $card) {
            if ($card['archived'] || $card['deleted'] || !isset($active[$card['list']])
                || !in_array($uid, $card['assignees'], true)) {
                continue;
            }
            $cards[] = array_intersect_key($card, $fields) + ['assignees' => [$uid]];
            $lists[$card['list']] = true;
            foreach ($card['labels'] as $label) {
                $labels[$label] = true;
            }
        }
        if (!$cards) {
            return null;
        }
        return [
            'id' => $data['id'], 'title' => $data['title'], 'version' => $data['version'], 'changed' => $data['changed'],
            'archived' => false, 'deleted' => false, 'role' => $role, 'cards' => $cards,
            'lists' => array_values(array_intersect_key($active, $lists)),
            'labels' => array_values(array_filter($data['labels'], static fn ($l) => isset($labels[$l['id']]))),
        ];
    }
}
