<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\Service\LanguageCatalog;
use OCP\IUser;

/**
 * One board, scoped to the calling account. Never expose the storage document
 * directly because poker choices must stay private until the host reveals them.
 */
final class Board {
    public readonly string $uid;
    public readonly string $role;
    public readonly string $name;
    public readonly int $now;
    public readonly Cards $cards;
    public readonly Planning $planning;
    private readonly BoardStructure $structure;

    public function __construct(
        public array $data, public readonly BoardAccess $access, public readonly IUser $me,
        public readonly LanguageCatalog $catalog,
    ) {
        $this->uid = $me->getUID();
        $this->name = $me->getDisplayName();
        $this->now = time();
        $this->role = $access->role($data, $me);
        if ($this->role === '') {
            throw PlannerError::missing();
        }
        $this->cards = new Cards($this);
        $this->planning = new Planning($this);
        $this->structure = new BoardStructure($this);
    }

    public static function create(
        BoardAccess $access, IUser $me, string $title, string $color, string $description,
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
                $board->structure->saveList(['title' => $name, 'color' => $shade, 'done' => $done], true);
            }
            $labels = [
                [$catalog->t('Ontwerp'), '#8A5ADE'], [$catalog->t('Techniek'), '#1277CE'],
                [$catalog->t('Klant'), '#0E937F'], [$catalog->t('Bespreken'), '#D67823'],
            ];
            foreach ($labels as [$name, $shade]) {
                $board->structure->saveLabel(['title' => $name, 'color' => $shade], true);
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
            $this->structure->saveList(Input::record($list), true, true);
        }
        foreach (Input::rows($seed['labels'] ?? [], 200) as $label) {
            $this->structure->saveLabel(Input::record($label), true, true);
        }
        $this->cards->import(Input::rows($seed['cards'] ?? [], 5000));
    }

    public function listById(string $id): array {
        $lists = $this->data['lists'];
        return $lists[Input::find($lists, $id)];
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

    public function checkWrite(string $action, array $data): void {
        if (!BoardAccess::editable($this->role)) {
            throw PlannerError::denied();
        }
        if ((str_starts_with($action, 'board.') || str_starts_with($action, 'member.'))
            && !BoardAccess::manages($this->role)) {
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
            'list.create', 'list.update' => $this->structure->saveList($data, $action === 'list.create'),
            'label.create', 'label.update' => $this->structure->saveLabel($data, $action === 'label.create'),
            'label.delete' => $this->structure->deleteLabel($data),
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
        $this->removeCards($removed);
        $this->planning->forgetCards($removed);
        $this->data['activity'] = array_values(array_filter($this->data['activity'],
            static fn ($event) => !isset($removed[$event['card']])));
        $this->log($list ? 'heeft een kolom definitief verwijderd' : 'heeft een kaart definitief verwijderd');
        return $files;
    }

    /** @param array<string, true> $removed Card IDs indexed for membership checks. */
    private function removeCards(array $removed): void {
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
}
