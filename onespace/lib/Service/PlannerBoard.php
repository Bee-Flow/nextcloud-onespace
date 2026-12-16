<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCA\OneSpace\Service\PlannerInput as Input;
use OCP\IUser;

/**
 * One board, scoped to the calling account. Never expose the storage document
 * directly because poker choices must stay private until the host reveals them.
 */
final class PlannerBoard {
    public readonly string $uid;
    public readonly string $role;
    public readonly string $name;
    public readonly int $now;
    public readonly PlannerCards $cards;
    public readonly PlannerPlanning $planning;

    public function __construct(
        public array $data, public readonly PlannerAccess $access, public readonly IUser $me,
        public readonly LanguageCatalog $catalog,
    ) {
        $this->uid = $me->getUID();
        $this->name = $me->getDisplayName();
        $this->now = time();
        $this->role = $access->role($data, $me);
        if ($this->role === '') {
            throw PlannerError::missing();
        }
        $this->cards = new PlannerCards($this);
        $this->planning = new PlannerPlanning($this);
    }

    public static function create(
        PlannerAccess $access, IUser $me, string $title, string $color, string $description,
        string $template, ?array $seed, LanguageCatalog $catalog,
    ): self {
        $uid = $me->getUID();
        $data = [
            'id' => Input::id(), 'version' => 1, 'changed' => time(), 'owner' => $uid,
            'title' => Input::text($title), 'color' => Input::color($color),
            'description' => Input::text($description, 4000, false, true),
            'archived' => false, 'deleted' => false,
            'members' => [['id' => $uid, 'kind' => 'user', 'name' => $me->getDisplayName(), 'role' => 'owner']],
            'lists' => [], 'labels' => [], 'cards' => [], 'activity' => [], 'sprints' => [], 'poker' => null,
            'nextNumber' => 1,
        ];
        $board = new self($data, $access, $me, $catalog);
        Input::choice($template, ['kanban', 'scrum', 'empty']);
        if ($seed !== null) {
            $board->import(Input::record($seed));
        } elseif ($template !== 'empty') {
            // These are user-editable names. Localize them once, at creation only.
            $columns = [
                [$catalog->t('Te doen'), '#697D9D', false], [$catalog->t('Bezig'), '#1866C9', false],
                ...($template === 'scrum' ? [[$catalog->t('In review'), '#8356C9', false]] : []),
                [$catalog->t('Afgerond'), '#138565', true],
            ];
            foreach ($columns as [$name, $shade, $done]) {
                $board->saveList(['title' => $name, 'color' => $shade, 'done' => $done], true);
            }
            $labels = [
                [$catalog->t('Ontwerp'), '#8A5ADE'], [$catalog->t('Techniek'), '#1277CE'],
                [$catalog->t('Klant'), '#0E937F'], [$catalog->t('Bespreken'), '#D67823'],
            ];
            foreach ($labels as [$name, $shade]) {
                $board->saveLabel(['title' => $name, 'color' => $shade], true);
            }
        }
        $board->data['activity'] = [];
        $board->log($seed === null ? 'heeft het bord gemaakt' : 'heeft het bord geïmporteerd');
        return $board;
    }

    public function duplicate(string $title, bool $withCards): self {
        $copy = self::create($this->access, $this->me, $title, $this->data['color'],
            $this->data['description'], 'empty', null, $this->catalog);
        $copy->data['lists'] = $this->data['lists'];
        $copy->data['labels'] = $this->data['labels'];
        if ($withCards) {
            // A private copy has no other collaborators and no shared file references.
            foreach ($this->data['cards'] as $card) {
                $card['assignees'] = [];
                $card['creator'] = $this->uid;
                $card['comments'] = [];
                $card['attachments'] = [];
                $card['sprint'] = '';
                $copy->data['cards'][] = $card;
            }
            $copy->data['nextNumber'] = $this->data['nextNumber'];
        }
        $copy->data['activity'] = [];
        $copy->log('heeft dit bord gekopieerd');
        return $copy;
    }

    private function import(array $seed): void {
        // Treat every row as untrusted input. Never import ACLs, stored file
        // identifiers, identities of local comment authors or poker state.
        foreach (Input::rows($seed['lists'] ?? [], 100) as $list) {
            $this->saveList(Input::record($list), true, true);
        }
        foreach (Input::rows($seed['labels'] ?? [], 200) as $label) {
            $this->saveLabel(Input::record($label), true, true);
        }
        $this->cards->import(Input::rows($seed['cards'] ?? [], 5000));
    }

    public function log(string $text, string $card = '', array $parameters = []): void {
        array_unshift($this->data['activity'], [
            'user' => $this->uid, 'author' => $this->name, 'created' => $this->now,
            'text' => LanguageCatalog::format($text, $parameters), 'card' => $card,
            ...($parameters ? ['template' => $text, 'parameters' => $parameters] : []),
        ]);
        if (count($this->data['activity']) > 500) {
            array_pop($this->data['activity']);
        }
    }

    /** Build the board picker without constructing the command handlers for every board. */
    public static function summary(array $d, string $role): array {
        $summary = array_intersect_key($d, array_flip([
            'id', 'title', 'description', 'color', 'version', 'owner', 'archived', 'deleted', 'changed',
        ]));
        $summary['role'] = $role;
        $summary['count'] = 0;
        $summary['done'] = 0;
        $active = array_column(array_filter($d['lists'], static fn ($l) => !$l['deleted'] && !$l['archived']), null, 'id');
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

    /** A lightweight projection for My Tasks. Never send comments, rosters or poker data here. */
    public static function assigned(array $data, string $role, string $uid): ?array {
        if ($data['deleted'] || $data['archived']) {
            return null;
        }
        $active = array_column(array_filter($data['lists'], static fn ($l) => !$l['deleted'] && !$l['archived']), null, 'id');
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

    public function view(): array {
        $d = $this->data;
        $summary = self::summary($d, $this->role);
        $d['people'] = $this->access->roster($d, $this->me);
        // Translate only in the reader's view. Existing shared board data stays
        // in place, including the original display text for older clients.
        foreach ($d['activity'] as &$event) {
            $event['text'] = $this->catalog->t($event['template'] ?? $event['text'], $event['parameters'] ?? []);
            unset($event['template'], $event['parameters']);
        }
        unset($event);
        unset($d['nextNumber'], $d['_identityRev'], $d['_storedRevision']);
        $d['poker'] = $this->planning->visiblePoker();
        return $summary + $d;
    }

    public function checkWrite(string $action, array $data): void {
        if (!PlannerAccess::editable($this->role)) {
            throw PlannerError::denied();
        }
        if ((str_starts_with($action, 'board.') || str_starts_with($action, 'member.'))
            && !PlannerAccess::manages($this->role)) {
            throw PlannerError::denied();
        }
        if ($this->data['deleted'] && $action !== 'board.purge'
            && !($action === 'board.update' && ($data['deleted'] ?? null) === false)) {
            throw new PlannerError('Herstel het bord voordat je het wijzigt.');
        }
        if ($this->data['archived'] && !str_starts_with($action, 'board.') && $action !== 'member.remove') {
            throw new PlannerError('Haal het bord eerst uit het archief.');
        }
    }

    /** Dispatch a single command. Its validated result is committed by PlannerService. */
    public function apply(string $action, array $data): string {
        $this->checkWrite($action, $data);
        return match ($action) {
            'board.update' => $this->update($data),
            'member.set', 'member.remove' => $this->member($data, $action === 'member.remove'),
            'list.create', 'list.update' => $this->saveList($data, $action === 'list.create'),
            'label.create', 'label.update' => $this->saveLabel($data, $action === 'label.create'),
            'label.delete' => $this->deleteLabel($data),
            'card.create' => $this->cards->create($data),
            'card.update', 'card.move' => $this->cards->update($data),
            'card.copy' => $this->cards->copy($data),
            'card.bulk' => $this->cards->bulk($data),
            'comment.create', 'comment.update', 'comment.delete' => $this->cards->comment($action, $data),
            'sprint.create', 'sprint.update', 'sprint.start', 'sprint.close', 'sprint.delete' =>
                $this->planning->sprint($action, $data),
            'poker.start', 'poker.vote', 'poker.reveal', 'poker.restart', 'poker.finish', 'poker.cancel' =>
                $this->planning->poker($action, $data),
            default => throw new PlannerError('Onbekende bordactie.'),
        };
    }

    /**
     * Only the owner may empty the trash. Children outside a purged column
     * survive as independent cards. Return the blobs to delete *after* commit.
     *
     * @return list<string>
     */
    public function purgeItems(string $action, string $id): array {
        $this->checkWrite($action, []);
        if ($this->role !== 'owner') {
            throw PlannerError::denied();
        }
        $list = $action === 'list.purge';
        $items = $list ? $this->data['lists'] : $this->data['cards'];
        $index = Input::find($items, $id);
        if (!$items[$index]['deleted']) {
            throw new PlannerError('Verplaats dit item eerst naar de prullenbak.');
        }
        if ($list) {
            array_splice($this->data['lists'], $index, 1);
        }

        $removed = [];
        $files = [];
        foreach ($this->data['cards'] as $card) {
            if (($list ? $card['list'] : $card['id']) === $id) {
                $removed[$card['id']] = true;
                foreach ($card['attachments'] as $item) {
                    $files[] = $item['id'];
                }
            }
        }
        $remaining = [];
        foreach ($this->data['cards'] as $card) {
            if (isset($removed[$card['id']])) {
                continue;
            }
            if (isset($removed[$card['parent']])) {
                $card['parent'] = '';
                $card['updated'] = $this->now;
            }
            $links = array_filter($card['depends'], static fn ($other) => !isset($removed[$other]));
            if (count($links) !== count($card['depends'])) {
                $card['depends'] = array_values($links);
                $card['updated'] = $this->now;
            }
            $remaining[] = $card;
        }
        $this->data['cards'] = $remaining;

        foreach ($this->data['sprints'] as &$sprint) {
            if ($sprint['report'] !== null) {
                foreach ($sprint['report']['cards'] as &$snapshot) {
                    if (isset($removed[$snapshot['id']])) {
                        $snapshot['title'] = $this->catalog->t('Verwijderde kaart');
                        $snapshot['id'] = Input::id();
                    }
                }
                unset($snapshot);
            }
        }
        unset($sprint);
        if (isset($removed[$this->data['poker']['card'] ?? ''])) {
            $this->data['poker'] = null;
        }
        $this->data['activity'] = array_values(array_filter($this->data['activity'],
            static fn ($event) => !isset($removed[$event['card']])));
        $this->log($list ? 'heeft een kolom definitief verwijderd' : 'heeft een kaart definitief verwijderd');
        return $files;
    }

    private function update(array $patch): string {
        $board = &$this->data;
        $board['title'] = Input::text($patch['title'] ?? $board['title']);
        $board['description'] = Input::text($patch['description'] ?? $board['description'], 4000, false, true);
        $board['color'] = Input::color($patch['color'] ?? $board['color']);
        $board['archived'] = Input::flag($patch['archived'] ?? $board['archived']);
        $board['deleted'] = Input::flag($patch['deleted'] ?? $board['deleted']);
        $this->log(match (true) {
            isset($patch['deleted']) => $board['deleted'] ? 'heeft het bord in de prullenbak gezet' : 'heeft het bord hersteld',
            isset($patch['archived']) => $board['archived'] ? 'heeft het bord gearchiveerd' : 'heeft het bord uit het archief gehaald',
            default => 'heeft de bordinstellingen gewijzigd',
        });
        return $board['id'];
    }

    private function member(array $data, bool $remove): string {
        $id = Input::text($data['id'] ?? '', 255);
        $kind = Input::choice($data['kind'] ?? 'user', ['user', 'group']);
        if ($kind === 'user' && ($id === $this->data['owner'] || $id === $this->uid)) {
            throw PlannerError::denied();
        }
        $members = &$this->data['members'];
        $index = null;
        foreach ($members as $i => $member) {
            if ($member['kind'] === $kind && $member['id'] === $id) {
                $index = $i;
                break;
            }
        }
        $role = $remove ? '' : Input::choice($data['role'] ?? '', ['viewer', 'editor', 'manager']);
        if ($this->role !== 'owner' && ($role === 'manager' || ($index !== null && $members[$index]['role'] === 'manager'))) {
            throw PlannerError::denied();
        }
        if ($remove) {
            if ($index === null) {
                throw PlannerError::missing();
            }
            $name = $members[$index]['name'];
            array_splice($members, $index, 1);
            // Keep assignments valid when access is revoked. Historical comments
            // and activity retain their original author and timestamps.
            $assigned = [];
            foreach ($this->data['cards'] as $card) {
                foreach ($card['assignees'] as $assignee) {
                    $assigned[$assignee] ??= $this->access->assignable($this->data, $assignee);
                }
            }
            foreach ($this->data['cards'] as &$card) {
                $card['assignees'] = array_values(array_filter($card['assignees'], static fn ($uid) => $assigned[$uid]));
            }
            unset($card);
            $this->log('heeft de toegang voor {name} ingetrokken', parameters: ['name' => $name]);
        } else {
            $person = $this->access->recipient($this->me, $kind, $id);
            if ($index === null && count($members) >= 500) {
                throw PlannerError::size('Dit bord heeft al 500 leden of groepen.');
            }
            $members[$index ?? count($members)] = $person + ['role' => $role];
            $this->log('heeft de toegang voor {name} ingesteld', parameters: ['name' => $person['name']]);
        }
        $this->planning->removeIneligibleVotes();
        return $id;
    }

    private function saveList(array $data, bool $new, bool $import = false): string {
        $lists = &$this->data['lists'];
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
        if (!$new && ($item['deleted'] || $item['archived']) && $this->data['poker'] !== null) {
            $card = $this->data['cards'][Input::find($this->data['cards'], $this->data['poker']['card'])];
            if ($card['list'] === $item['id']) {
                $this->data['poker'] = null;
            }
        }
        if (!$new && $item['done'] !== $lists[$index]['done'] && $item['done']) {
            foreach ($this->data['cards'] as &$card) {
                if ($card['list'] === $item['id'] && !$card['deleted'] && !$card['archived'] && !$card['backlog']) {
                    $card['status'] = 'done';
                    $card['updated'] = $this->now;
                    $card['completed'] = $card['completed'] ?: $this->now;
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
        $this->cards->validateLimits();
        $this->log($new ? 'heeft kolom ‘{name}’ gemaakt' : 'heeft kolom ‘{name}’ gewijzigd', parameters: ['name' => $item['title']]);
        return $item['id'];
    }

    private function saveLabel(array $data, bool $new, bool $import = false): string {
        $labels = &$this->data['labels'];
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
        $this->log($new ? 'heeft label ‘{name}’ gemaakt' : 'heeft label ‘{name}’ gewijzigd', parameters: ['name' => $item['title']]);
        return $item['id'];
    }

    private function deleteLabel(array $data): string {
        $labels = &$this->data['labels'];
        $index = Input::find($labels, $data['id'] ?? '');
        $label = $labels[$index];
        array_splice($labels, $index, 1);
        foreach ($this->data['cards'] as &$card) {
            $card['labels'] = array_values(array_diff($card['labels'], [$label['id']]));
        }
        unset($card);
        $this->log('heeft label ‘{name}’ verwijderd', parameters: ['name' => $label['title']]);
        return $label['id'];
    }
}
