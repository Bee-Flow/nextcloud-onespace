<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

/**
 * Build a candidate card without mutating the board. Cross-card constraints
 * are checked after all edits in a bulk command have been applied.
 */
final class CardPatch {
    public const PARENTS = [
        'epic' => [], 'story' => ['epic'], 'task' => ['epic', 'story'],
        'bug' => ['epic', 'story'], 'subtask' => ['epic', 'story', 'task', 'bug'],
    ];

    public function __construct(private readonly Board $board) {
    }

    public function apply(array $card, array $input, bool $import = false): array {
        $old = $card;
        $card['title'] = Input::text($input['title'] ?? $card['title'], 255);
        $card['description'] = Input::text($input['description'] ?? $card['description'], 65535, false, true);
        $card['type'] = Input::choice($input['type'] ?? $card['type'], array_keys(self::PARENTS));
        $card['priority'] = Input::choice($input['priority'] ?? $card['priority'], ['low', 'normal', 'high', 'urgent']);
        $card['status'] = Input::choice($input['status'] ?? $card['status'], ['todo', 'busy', 'done']);
        $card['color'] = Input::color($input['color'] ?? $card['color'], true);
        foreach (['start', 'due'] as $date) {
            if (array_key_exists($date, $input)) {
                $card[$date] = Input::date($input[$date]);
            }
        }
        if ($card['start'] !== '' && $card['due'] !== '' && $card['start'] > $card['due']) {
            throw new PlannerError('De einddatum ligt voor de begindatum.');
        }
        if (array_key_exists('points', $input)) {
            $card['points'] = Input::points($input['points']);
        }
        foreach (['backlog', 'archived', 'deleted'] as $field) {
            $card[$field] = Input::flag($input[$field] ?? $card[$field]);
        }

        $card = $this->place($card, $old, $input, $import);
        $card = $this->relations($card, $old, $input);
        if (isset($input['checks'])) {
            $card['checks'] = $this->checklist($input['checks']);
        }
        return $card;
    }

    private function listForStatus(string $status): string {
        $active = array_values(array_filter($this->board->data['lists'],
            static fn ($l) => !$l['deleted'] && !$l['archived']));
        $open = array_values(array_filter($active, static fn ($l) => !$l['done']));
        if ($status === 'done') {
            foreach ($active as $list) {
                if ($list['done']) {
                    return $list['id'];
                }
            }
        }
        if ($status === 'busy' && count($open) > 1) {
            return $open[1]['id'];
        }
        return $open[0]['id'] ?? $active[0]['id'] ?? '';
    }

    private function place(array $card, array $old, array $input, bool $import): array {
        $data = $this->board->data;
        foreach (['parent', 'sprint'] as $key) {
            if (array_key_exists($key, $input)) {
                $card[$key] = Input::key($input[$key] ?? '', true);
            }
        }
        if (($input['backlog'] ?? false) && !isset($input['sprint'])) {
            $card['sprint'] = '';
        }
        $sprint = null;
        if ($card['sprint'] !== '') {
            $sprint = $data['sprints'][Input::find($data['sprints'], $card['sprint'])];
            if ($sprint['status'] === 'closed' && $old['sprint'] !== $card['sprint']) {
                throw new PlannerError('Kies een sprint die nog niet is afgesloten.');
            }
            $card['backlog'] = false;
        }

        $list = isset($input['list']) ? Input::key($input['list'], true) : '';
        if ($list === '') {
            $list = $card['list'];
            if ($list === '' || ($card['status'] !== $old['status'] &&
                ($card['status'] === 'done' || $this->board->listById($list)['done']))) {
                $candidate = $this->listForStatus($card['status']);
                if ($list === '' || ($candidate !== '' && $this->board->listById($candidate)['done'] === ($card['status'] === 'done'))) {
                    $list = $candidate;
                }
            }
        }
        if ($list === '') {
            throw new PlannerError('Maak eerst een kolom voor dit bord.');
        }
        $column = $this->board->listById($list);
        if (!$import && $list !== $old['list'] && ($column['archived'] || $column['deleted'])) {
            throw new PlannerError('Kies een actieve kolom.');
        }
        if ($column['done'] && !$card['backlog']) {
            if ($old['list'] === $list && $old['status'] === 'done' && $card['status'] !== 'done') {
                throw new PlannerError('Kies een open kolom om deze kaart te heropenen.');
            }
            $card['status'] = 'done';
        } elseif ($list !== $old['list'] && !$import && !isset($input['status']) && !$card['backlog']) {
            $card['status'] = $list === $this->listForStatus('todo') ? 'todo' : 'busy';
        }
        // Reopened work belongs on the live board. Historical points and
        // completion status stay in the immutable sprint snapshot.
        if (($sprint['status'] ?? '') === 'closed' && $card['status'] !== 'done') {
            $card['sprint'] = '';
        }
        $card['list'] = $list;
        $card['completed'] = $card['status'] === 'done' ? ($old['completed'] ?: $this->board->now) : 0;
        $card['updated'] = $this->board->now;
        return $card;
    }

    private function relations(array $card, array $old, array $input): array {
        $data = $this->board->data;
        foreach (['labels', 'depends'] as $key) {
            if (isset($input[$key])) {
                $card[$key] = Input::keys($input[$key], 200);
            }
        }
        if (array_diff($card['labels'], array_column($data['labels'], 'id'))) {
            throw new PlannerError('Een label hoort niet bij dit bord.');
        }
        if (isset($input['assignees'])) {
            $card['assignees'] = array_values(array_unique(array_map(
                static fn ($uid) => Input::text($uid, 255), Input::rows($input['assignees'], 100))));
            foreach (array_diff($card['assignees'], $old['assignees']) as $uid) {
                if (!$this->board->access->assignable($data, $uid)) {
                    throw new PlannerError('Je kunt alleen leden van dit bord aan een kaart toewijzen.');
                }
            }
        }
        return $card;
    }

    private function checklist(mixed $checks): array {
        $result = [];
        $ids = [];
        foreach (Input::rows($checks, 500) as $check) {
            $check = Input::record($check);
            $key = Input::key($check['id'] ?? Input::id());
            if (isset($ids[$key])) {
                throw new PlannerError('Dubbele regel in de checklist.');
            }
            $ids[$key] = true;
            $result[] = [
                'id' => $key, 'text' => Input::text($check['text'] ?? '', 500),
                'done' => Input::flag($check['done'] ?? false),
            ];
        }
        return $result;
    }
}
