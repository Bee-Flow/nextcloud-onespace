<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

final class Cards {
    private readonly CardPatch $patch;

    public function __construct(private readonly Board $board) {
        $this->patch = new CardPatch($board);
    }

    /** Validate the entire graph only after every imported card has an ID. */
    public function import(array $rows): void {
        $cards = &$this->board->data['cards'];
        $seen = [];
        foreach ($rows as $data) {
            $data = Input::record($data);
            $id = Input::key($data['id'] ?? Input::id());
            if (isset($seen[$id])) {
                throw new PlannerError('Dubbele kaart in het importbestand.');
            }
            $seen[$id] = true;
            // Each import is private. Do not copy other users as assignees
            // until the new owner has granted them access to this board.
            $data['assignees'] = in_array($this->board->uid, Input::rows($data['assignees'] ?? [], 500), true) ? [$this->board->uid] : [];
            $data['sprint'] = '';
            $card = $this->patch->apply($this->defaults($id), $data, true);
            foreach (Input::rows($data['comments'] ?? [], 1000) as $comment) {
                $comment = Input::record($comment);
                $created = Input::number($comment['created'] ?? $this->board->now, $this->board->now + 86400);
                $card['comments'][] = [
                    'id' => Input::id(), 'user' => '', 'imported' => true,
                    'author' => Input::text($comment['author'] ?? 'Import', 255),
                    'text' => Input::text($comment['text'] ?? '', 10000, true, true),
                    'created' => $created, 'updated' => $created,
                ];
            }
            $cards[] = $card;
        }
        $this->validate();
    }

    private function defaults(string $id): array {
        return [
            'id' => $id, 'number' => $this->board->data['nextNumber']++,
            'title' => '', 'description' => '', 'type' => 'task', 'list' => '',
            'status' => 'todo', 'priority' => 'normal', 'points' => null, 'color' => '',
            'start' => '', 'due' => '', 'parent' => '', 'sprint' => '', 'backlog' => false,
            'labels' => [], 'assignees' => [], 'depends' => [], 'checks' => [],
            'archived' => false, 'deleted' => false, 'creator' => $this->board->uid,
            'created' => $this->board->now, 'updated' => $this->board->now, 'completed' => 0,
            'comments' => [], 'attachments' => [],
        ];
    }

    public function create(array $data): string {
        if (count($this->board->data['cards']) >= 5000) {
            throw PlannerError::size('Dit bord heeft al 5.000 kaarten.');
        }
        $id = Input::id();
        $card = $this->patch->apply($this->defaults($id), $data);
        $this->board->data['cards'][] = $card;
        $this->place(count($this->board->data['cards']) - 1, $data);
        $this->validate();
        $this->board->log('heeft kaart ‘{name}’ gemaakt', $id, ['name' => $card['title']]);
        return $id;
    }

    public function copy(array $data): string {
        $cards = $this->board->data['cards'];
        $source = $cards[Input::find($cards, $data['id'] ?? '')];
        $source['title'] = $data['title'] ?? mb_substr(
            $this->board->catalog->t('{name} (kopie)', ['name' => mb_substr($source['title'], 0, 245)]), 0, 255
        );
        $source['list'] = $data['list'] ?? $source['list'];
        $source['archived'] = false;
        $source['deleted'] = false;
        if ($source['sprint'] !== '') {
            $sprints = $this->board->data['sprints'];
            if ($sprints[Input::find($sprints, $source['sprint'])]['status'] === 'closed') {
                $source['sprint'] = '';
            }
        }
        $source['assignees'] = array_values(array_filter($source['assignees'],
            fn ($uid) => $this->board->access->assignable($this->board->data, $uid)));
        foreach ($source['checks'] as &$check) {
            $check['id'] = Input::id();
        }
        unset($check);
        return $this->create($source);
    }

    public function update(array $data, bool $bulk = false): string {
        $cards = &$this->board->data['cards'];
        $i = Input::find($cards, $data['id'] ?? '');
        $old = $cards[$i];
        $card = $this->patch->apply($old, $data);
        $cards[$i] = $card;
        $this->place($i, $data);
        if (!$bulk) {
            $this->validate();
        }
        $id = $card['id'];
        $text = match (true) {
            $old['deleted'] !== $card['deleted'] => $card['deleted'] ? 'heeft ‘{name}’ in de prullenbak gezet' : 'heeft ‘{name}’ hersteld',
            $old['archived'] !== $card['archived'] => $card['archived'] ? 'heeft ‘{name}’ gearchiveerd' : 'heeft ‘{name}’ uit het archief gehaald',
            $old['backlog'] !== $card['backlog'] && $card['backlog'] => 'heeft ‘{name}’ naar de backlog verplaatst',
            $old['status'] !== 'done' && $card['status'] === 'done' => 'heeft ‘{name}’ afgerond',
            $old['status'] === 'done' && $card['status'] !== 'done' => 'heeft ‘{name}’ heropend',
            $old['list'] !== $card['list'] => 'heeft ‘{name}’ verplaatst naar ‘{list}’',
            $old['sprint'] !== $card['sprint'] => 'heeft ‘{name}’ opnieuw ingepland',
            $old['points'] !== $card['points'] => 'heeft ‘{name}’ opnieuw geschat',
            $old['assignees'] !== $card['assignees'] => 'heeft ‘{name}’ opnieuw toegewezen',
            default => 'heeft ‘{name}’ gewijzigd',
        };
        $parameters = ['name' => $card['title']];
        if (str_contains($text, '{list}')) {
            $parameters['list'] = $this->board->listById($card['list'])['title'];
        }
        $this->board->log($text, $id, $parameters);
        if (($card['archived'] || $card['deleted']) && ($this->board->data['poker']['card'] ?? null) === $id) {
            $this->board->data['poker'] = null;
        }
        return $id;
    }

    public function bulk(array $data): string {
        $ids = Input::keys($data['ids'] ?? [], 250);
        if (!$ids) {
            throw new PlannerError('Selecteer minstens één kaart.');
        }
        $patch = array_intersect_key(Input::record($data['patch'] ?? null), array_flip([
            'list', 'status', 'archived', 'deleted', 'sprint', 'backlog',
            'assignees', 'labels', 'priority', 'start', 'due',
        ]));
        if (!$patch) {
            throw new PlannerError('Kies wat je wilt wijzigen.');
        }
        foreach ($ids as $id) {
            $this->update(['id' => $id] + $patch, true);
        }
        $this->validate();
        return $ids[0];
    }

    private function place(int $index, array $data): void {
        if (!isset($data['index']) && !array_key_exists('before', $data)) {
            return;
        }
        $cards = &$this->board->data['cards'];
        $card = $cards[$index];
        $before = Input::key($data['before'] ?? '', true);
        if ($before === $card['id']) {
            return;
        }
        array_splice($cards, $index, 1);
        $target = count($cards);
        if ($before !== '') {
            $target = Input::find($cards, $before);
            $sameSprint = !array_key_exists('list', $data) && array_key_exists('sprint', $data)
                && $cards[$target]['sprint'] === $card['sprint'];
            if ($cards[$target]['list'] !== $card['list'] && !$card['backlog'] && !$sameSprint) {
                throw new PlannerError('De positie hoort niet bij de gekozen kolom.');
            }
        } elseif (isset($data['index'])) {
            $position = Input::number($data['index'], 5000);
            foreach ($cards as $i => $item) {
                if ($item['list'] === $card['list'] && !$item['deleted'] && !$item['archived'] && $item['backlog'] === $card['backlog']) {
                    if ($position-- === 0) {
                        $target = $i;
                        break;
                    }
                }
            }
        }
        array_splice($cards, $target, 0, [$card]);
    }

    public function validateLimits(): void {
        $counts = [];
        foreach ($this->board->data['cards'] as $card) {
            if (!$card['deleted'] && !$card['archived'] && !$card['backlog']) {
                $counts[$card['list']] = ($counts[$card['list']] ?? 0) + 1;
            }
        }
        foreach ($this->board->data['lists'] as $list) {
            if ($list['limit'] > 0 && ($counts[$list['id']] ?? 0) > $list['limit']) {
                throw new PlannerError('De limiet van ‘{name}’ is bereikt.', 400, 'wip', parameters: ['name' => $list['title']]);
            }
        }
    }

    private function validate(): void {
        $this->validateLimits();
        $cards = array_column($this->board->data['cards'], null, 'id');
        $pending = [];
        $children = [];
        $ready = [];
        foreach ($cards as $id => $card) {
            if ($card['parent'] !== '') {
                $parent = $cards[$card['parent']] ?? null;
                if (!$parent || !in_array($parent['type'], CardPatch::PARENTS[$card['type']], true)) {
                    throw new PlannerError('Kies een geldige bovenliggende kaart van dit bord.');
                }
            }
            $pending[$id] = count($card['depends']);
            if ($pending[$id] === 0) {
                $ready[] = $id;
            }
            foreach ($card['depends'] as $dependency) {
                if (!isset($cards[$dependency])) {
                    throw new PlannerError('Een afhankelijke kaart hoort niet bij dit bord.');
                }
                $children[$dependency][] = $id;
            }
        }
        // Topological sort also catches indirect loops without recursive traversal.
        $processed = 0;
        while ($ready) {
            $id = array_pop($ready);
            ++$processed;
            foreach ($children[$id] ?? [] as $child) {
                if (--$pending[$child] === 0) {
                    $ready[] = $child;
                }
            }
        }
        if ($processed !== count($cards)) {
            throw new PlannerError('Door deze koppeling zouden kaarten op elkaar wachten.', 400, 'cycle');
        }
    }

    public function comment(string $action, array $data): string {
        $cards = &$this->board->data['cards'];
        $card = &$cards[Input::find($cards, $data['cardId'] ?? '')];
        if ($card['deleted']) {
            throw new PlannerError('Herstel de kaart voordat je reageert.');
        }
        $comments = &$card['comments'];
        if ($action === 'comment.create') {
            if (count($comments) >= 1000) {
                throw PlannerError::size('Deze kaart heeft al 1.000 reacties.');
            }
            $id = Input::id();
            $comments[] = [
                'id' => $id, 'user' => $this->board->uid, 'author' => $this->board->name,
                'text' => Input::text($data['text'] ?? '', 10000, true, true),
                'created' => $this->board->now, 'updated' => $this->board->now,
            ];
            $message = 'heeft een reactie geplaatst op ‘{name}’';
        } else {
            $i = Input::find($comments, $data['id'] ?? '');
            $id = $comments[$i]['id'];
            $own = $comments[$i]['user'] === $this->board->uid;
            if (!$own && ($action !== 'comment.delete' || !BoardAccess::manages($this->board->role))) {
                throw PlannerError::denied();
            }
            if ($action === 'comment.delete') {
                array_splice($comments, $i, 1);
                $message = 'heeft een reactie verwijderd op ‘{name}’';
            } else {
                $comments[$i]['text'] = Input::text($data['text'] ?? '', 10000, true, true);
                $comments[$i]['updated'] = $this->board->now;
                $message = 'heeft een reactie bewerkt op ‘{name}’';
            }
        }
        $card['updated'] = $this->board->now;
        $this->board->log($message, $card['id'], ['name' => $card['title']]);
        return $id;
    }
}
