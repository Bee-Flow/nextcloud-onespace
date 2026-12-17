<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

final class BoardStructure {
    public function __construct(private readonly Board $board) {
    }

    public function saveList(array $data, bool $new, bool $import = false): string {
        $lists = &$this->board->data['lists'];
        if ($new && count($lists) >= 100) {
            throw PlannerError::size('Een bord kan maximaal 100 kolommen bevatten.');
        }
        $index = $new ? count($lists) : Input::find($lists, $data['id'] ?? '');
        $item = $new
            ? ['id' => $import ? Input::key($data['id'] ?? Input::id()) : Input::id(), 'title' => '',
                'color' => '#697D9D', 'limit' => 0, 'done' => false, 'deleted' => false, 'archived' => false]
            : $lists[$index];
        if ($new && in_array($item['id'], array_column($lists, 'id'), true)) {
            throw new PlannerError('Dubbele kolom in het importbestand.');
        }
        $item['title'] = Input::text($data['title'] ?? $item['title']);
        $item['color'] = Input::color($data['color'] ?? $item['color']);
        $item['limit'] = Input::number($data['limit'] ?? $item['limit'], 1000);
        foreach (['done', 'deleted', 'archived'] as $key) {
            $item[$key] = Input::flag($data[$key] ?? $item[$key]);
        }
        if (!$new && ($item['deleted'] || $item['archived']) && $this->board->data['poker'] !== null) {
            $card = $this->board->data['cards'][Input::find($this->board->data['cards'], $this->board->data['poker']['card'])];
            if ($card['list'] === $item['id']) {
                $this->board->data['poker'] = null;
            }
        }
        if (!$new && $item['done'] !== $lists[$index]['done'] && $item['done']) {
            foreach ($this->board->data['cards'] as &$card) {
                if ($card['list'] === $item['id'] && !$card['deleted'] && !$card['archived'] && !$card['backlog']) {
                    $card['status'] = 'done';
                    $card['updated'] = $this->board->now;
                    $card['completed'] = $card['completed'] ?: $this->board->now;
                }
            }
            unset($card);
        }
        $lists[$index] = $item;
        if (isset($data['index'])) {
            $target = min(Input::number($data['index'], 100), count($lists) - 1);
            array_splice($lists, $index, 1);
            array_splice($lists, $target, 0, [$item]);
        }
        $this->board->cards->validateLimits();
        $this->board->log($new ? 'heeft kolom ‘{name}’ gemaakt' : 'heeft kolom ‘{name}’ gewijzigd', parameters: ['name' => $item['title']]);
        return $item['id'];
    }

    public function saveLabel(array $data, bool $new, bool $import = false): string {
        $labels = &$this->board->data['labels'];
        if ($new && count($labels) >= 200) {
            throw PlannerError::size('Een bord kan maximaal 200 labels bevatten.');
        }
        $index = $new ? count($labels) : Input::find($labels, $data['id'] ?? '');
        $item = $new
            ? ['id' => $import ? Input::key($data['id'] ?? Input::id()) : Input::id(), 'title' => '', 'color' => '#146DC4']
            : $labels[$index];
        if ($new && in_array($item['id'], array_column($labels, 'id'), true)) {
            throw new PlannerError('Dubbel label in het importbestand.');
        }
        $item['title'] = Input::text($data['title'] ?? $item['title'], 60);
        $item['color'] = Input::color($data['color'] ?? $item['color']);
        $labels[$index] = $item;
        $this->board->log($new ? 'heeft label ‘{name}’ gemaakt' : 'heeft label ‘{name}’ gewijzigd', parameters: ['name' => $item['title']]);
        return $item['id'];
    }

    public function deleteLabel(array $data): string {
        $labels = &$this->board->data['labels'];
        $index = Input::find($labels, $data['id'] ?? '');
        $label = $labels[$index];
        array_splice($labels, $index, 1);
        foreach ($this->board->data['cards'] as &$card) {
            $card['labels'] = array_values(array_diff($card['labels'], [$label['id']]));
        }
        unset($card);
        $this->board->log('heeft label ‘{name}’ verwijderd', parameters: ['name' => $label['title']]);
        return $label['id'];
    }
}
