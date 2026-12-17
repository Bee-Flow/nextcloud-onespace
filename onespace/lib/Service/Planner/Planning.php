<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

final class Planning {
    private const VALUES = ['0', '0.5', '1', '2', '3', '5', '8', '13', '20', '21', '34', '40', '55', '89', '100', '?', 'coffee'];

    public function __construct(private Board $board) {
    }

    public function sprint(string $action, array $data): string {
        $sprints = &$this->board->data['sprints'];
        if ($action === 'sprint.create') {
            if (count($sprints) >= 500) {
                throw PlannerError::size('Dit bord heeft al 500 sprints.');
            }
            $sprints[] = [
                'id' => Input::id(), 'title' => '', 'goal' => '', 'start' => '', 'end' => '',
                'status' => 'planned', 'started' => 0, 'closed' => 0, 'report' => null,
            ];
            $index = count($sprints) - 1;
        } else {
            $index = Input::find($sprints, $data['id'] ?? '');
        }
        $sprint = &$sprints[$index];
        $id = $sprint['id'];
        $name = $sprint['title'];
        if ($sprint['status'] === 'closed') {
            throw new PlannerError('Deze sprint is al afgesloten.');
        }

        switch ($action) {
            case 'sprint.create':
            case 'sprint.update':
                $name = $sprint['title'] = Input::text($data['title'] ?? $name);
                $sprint['goal'] = Input::text($data['goal'] ?? $sprint['goal'], 4000, false, true);
                $sprint['start'] = Input::date($data['start'] ?? $sprint['start']);
                $sprint['end'] = Input::date($data['end'] ?? $sprint['end']);
                if ($sprint['start'] && $sprint['end'] && $sprint['start'] > $sprint['end']) {
                    throw new PlannerError('Het einde van de sprint ligt voor de start.');
                }
                $message = $action === 'sprint.create' ? 'heeft sprint ‘{name}’ gepland' : 'heeft sprint ‘{name}’ gewijzigd';
                break;

            case 'sprint.start':
                if (in_array('active', array_column($sprints, 'status'), true)) {
                    throw new PlannerError('Sluit eerst de actieve sprint af.');
                }
                $sprint['status'] = 'active';
                $sprint['started'] = $this->board->now;
                $message = 'heeft sprint ‘{name}’ gestart';
                break;

            case 'sprint.close':
                if ($sprint['status'] !== 'active') {
                    throw new PlannerError('Alleen een actieve sprint kan worden afgesloten.');
                }
                $target = Input::key($data['target'] ?? '', true);
                if ($target === 'backlog') {
                    $target = '';
                }
                if ($target !== '' && $sprints[Input::find($sprints, $target)]['status'] !== 'planned') {
                    throw new PlannerError('Verplaats open kaarten naar de backlog of een geplande sprint.');
                }
                $sprint['report'] = $this->close($id, $target);
                $sprint['status'] = 'closed';
                $sprint['closed'] = $this->board->now;
                $message = 'heeft sprint ‘{name}’ afgesloten';
                break;

            case 'sprint.delete':
                if ($sprint['status'] !== 'planned') {
                    throw new PlannerError('Alleen een geplande sprint kan worden verwijderd.');
                }
                foreach ($this->board->data['cards'] as &$card) {
                    if ($card['sprint'] === $id) {
                        $card['sprint'] = '';
                        $card['backlog'] = true;
                        $card['updated'] = $this->board->now;
                    }
                }
                unset($card);
                array_splice($sprints, $index, 1);
                $message = 'heeft sprint ‘{name}’ verwijderd';
                break;
            default:
                throw new PlannerError('Onbekende sprintactie.');
        }
        $this->board->log($message, parameters: ['name' => $name]);
        return $id;
    }

    /** Capture the scope before moving unfinished work. Historical totals never follow later edits. */
    private function close(string $id, string $target): array {
        $report = ['total' => 0, 'done' => 0, 'points' => 0, 'donePoints' => 0, 'cards' => []];
        $lists = array_column($this->board->data['lists'], null, 'id');
        foreach ($this->board->data['cards'] as &$card) {
            if ($card['sprint'] !== $id) {
                continue;
            }
            if ($card['archived'] || $card['deleted'] || $lists[$card['list']]['archived'] || $lists[$card['list']]['deleted']) {
                // A restored card must not turn up as open work in a closed sprint.
                if ($card['status'] !== 'done') {
                    $card['sprint'] = '';
                    $card['backlog'] = true;
                    $card['updated'] = $this->board->now;
                }
                continue;
            }
            $done = $card['status'] === 'done';
            $report['cards'][] = [
                'id' => $card['id'], 'title' => $card['title'], 'done' => $done, 'points' => $card['points'],
            ];
            ++$report['total'];
            $report['points'] += $card['points'] ?? 0;
            if ($done) {
                ++$report['done'];
                $report['donePoints'] += $card['points'] ?? 0;
            } else {
                $card['sprint'] = $target;
                $card['backlog'] = $target === '';
                $card['updated'] = $this->board->now;
            }
        }
        unset($card);
        $report['points'] = round($report['points'], 2);
        $report['donePoints'] = round($report['donePoints'], 2);
        $this->board->cards->validateLimits();
        return $report;
    }

    public function poker(string $action, array $data): string {
        $state = &$this->board->data['poker'];
        $cards = &$this->board->data['cards'];
        $me = $this->board->uid;
        if ($action === 'poker.start') {
            if ($state && $state['status'] !== 'finished') {
                throw new PlannerError('Er loopt al een schatting. Rond die eerst af.');
            }
            $card = $cards[Input::find($cards, $data['card'] ?? '')];
            $lists = $this->board->data['lists'];
            $list = $lists[Input::find($lists, $card['list'])];
            if ($card['archived'] || $card['deleted'] || $list['archived'] || $list['deleted']) {
                throw new PlannerError('Kies een actieve kaart om te schatten.');
            }
            $state = [
                'id' => Input::id(), 'card' => $card['id'], 'status' => 'voting', 'host' => $me,
                'round' => 1, 'votes' => [], 'points' => null, 'started' => $this->board->now,
            ];
            $this->board->log('heeft Planning Poker gestart voor ‘{name}’', $card['id'], ['name' => $card['title']]);
            return $state['id'];
        }
        $roundId = Input::key($data['roundId'] ?? '');
        if (!$state || $state['id'] !== $roundId) {
            throw PlannerError::stale($this->board->data['version']);
        }
        if ($action === 'poker.vote') {
            if ($state['status'] !== 'voting') {
                throw PlannerError::stale($this->board->data['version']);
            }
            $choice = Input::choice($data['value'] ?? null, self::VALUES);
            $found = array_search($me, array_column($state['votes'], 'user'), true);
            $index = $found === false ? count($state['votes']) : $found;
            $state['votes'][$index] = ['user' => $me, 'value' => $choice];
            // Neither choices nor changes to a vote belong in the activity stream.
            return $roundId;
        }
        if ($me !== $state['host'] && !BoardAccess::manages($this->board->role)) {
            throw PlannerError::denied();
        }
        $card = &$cards[Input::find($cards, $state['card'])];
        if ($action === 'poker.cancel') {
            $state = null;
            $this->board->log('heeft Planning Poker beëindigd', $card['id']);
            return $roundId;
        }
        if ($state['status'] === 'finished') {
            throw new PlannerError('Deze schatting is afgerond. Start een nieuwe schatting.');
        }
        switch ($action) {
            case 'poker.reveal':
                $this->removeIneligibleVotes();
                if ($state['status'] !== 'voting' || !$state['votes']) {
                    throw new PlannerError('Er zijn geen verborgen stemmen om te tonen.');
                }
                $state['status'] = 'revealed';
                $this->board->log('heeft de stemmen voor ‘{name}’ onthuld', $card['id'], ['name' => $card['title']]);
                break;
            case 'poker.restart':
                $state['id'] = Input::id();
                ++$state['round'];
                $state['votes'] = [];
                $state['status'] = 'voting';
                $state['started'] = $this->board->now;
                $this->board->log('heeft een nieuwe stemronde gestart voor ‘{name}’', $card['id'], ['name' => $card['title']]);
                break;
            case 'poker.finish':
                $points = Input::points($data['points'] ?? null);
                if ($state['status'] !== 'revealed' || $points === null) {
                    throw new PlannerError('Onthul eerst de stemmen en kies het afgesproken puntenaantal.');
                }
                $state['points'] = $card['points'] = $points;
                $card['updated'] = $this->board->now;
                $state['status'] = 'finished';
                $this->board->log('heeft de schatting voor ‘{name}’ vastgelegd op {points} punten',
                    $card['id'], ['name' => $card['title'], 'points' => $points]);
                break;
            default:
                throw new PlannerError('Onbekende pokeractie.');
        }
        return $state['id'];
    }

    public function removeIneligibleVotes(): void {
        $poker = &$this->board->data['poker'];
        if (!$poker || $poker['status'] === 'finished') {
            return;
        }
        $canVote = fn (string $uid): bool => $this->board->access->canVote($this->board->data, $uid);
        $poker['votes'] = array_values(array_filter($poker['votes'], static fn ($v) => $canVote($v['user'])));
        if (!$canVote($poker['host'])) {
            $poker['host'] = $this->board->data['owner'];
        }
    }

    /** Anonymise historical reports and end a vote on a purged card. */
    public function forgetCards(array $removed): void {
        foreach ($this->board->data['sprints'] as &$sprint) {
            if ($sprint['report'] !== null) {
                foreach ($sprint['report']['cards'] as &$snapshot) {
                    if (isset($removed[$snapshot['id']])) {
                        $snapshot['title'] = $this->board->catalog->t('Verwijderde kaart');
                        $snapshot['id'] = Input::id();
                    }
                }
                unset($snapshot);
            }
        }
        unset($sprint);
        if (isset($removed[$this->board->data['poker']['card'] ?? ''])) {
            $this->board->data['poker'] = null;
        }
    }

    /** Construct a fresh projection. Hidden choices are never included in an API response. */
    public function visiblePoker(): ?array {
        $poker = $this->board->data['poker'];
        if (!$poker) {
            return null;
        }
        $votes = [];
        $poker['mine'] = null;
        foreach ($poker['votes'] as $vote) {
            if ($vote['user'] === $this->board->uid) {
                $poker['mine'] = $vote['value'];
            }
            $votes[] = ['user' => $vote['user'], 'value' => $poker['status'] === 'voting' ? null : $vote['value']];
        }
        $poker['votes'] = $votes;
        return $poker;
    }
}
