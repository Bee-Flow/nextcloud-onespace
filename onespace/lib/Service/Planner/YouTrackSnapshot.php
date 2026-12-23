<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\Service\LanguageCatalog;

final class YouTrackSnapshot {
    public function __construct(
        private string $base, private LanguageCatalog $catalog, private YouTrackAssignees $assignees,
    ) {
    }

    public static function name(mixed $value, int $limit = 120): string {
        $text = is_string($value) ? preg_replace('/[\x00-\x1f\x7f]+/', ' ', $value) : '';
        return Input::text(mb_substr(trim($text), 0, $limit), $limit);
    }

    public function convert(array $board, array $issues): array {
        $title = self::name($board['name'] ?? '');
        $settings = $board['columnSettings'] ?? [];
        $fieldId = $settings['field']['id'] ?? null;
        $fieldName = $settings['field']['name'] ?? null;
        $columns = Input::rows($settings['columns'] ?? [], 100);
        usort($columns, static fn ($a, $b) => ($a['ordinal'] ?? 0) <=> ($b['ordinal'] ?? 0));
        $lists = $byId = $byName = [];
        foreach ($columns as $column) {
            $values = $column['fieldValues'] ?? [];
            $name = $column['presentation'] ?? implode(' / ', array_column($values, 'name'));
            $index = count($lists);
            $list = ['id' => 'column-' . $index, 'title' => self::name($name), 'done' => ($column['isResolved'] ?? false) === true];
            $lists[] = $list;
            foreach ($values as $value) {
                if (isset($value['id'])) {
                    $byId[$value['id']] ??= $index;
                }
                if (isset($value['name'])) {
                    $byName[$value['name']] ??= $index;
                }
            }
        }

        $cards = $labels = $openColumns = [];
        $shortened = $converted = [];
        $unmapped = 0;
        foreach ($issues as $row) {
            $issue = Input::record($row);
            $id = Input::key($issue['id'] ?? '');
            if (isset($cards[$id])) {
                continue;
            }
            $index = $this->column($issue, $fieldId, $fieldName, $byId, $byName);
            if ($index === null) {
                ++$unmapped;
            }
            // YouTrack can require several state fields to be resolved. OneSpace
            // completes every card in a done column, so keep mixed columns open.
            $done = array_key_exists('resolved', $issue) ? $issue['resolved'] !== null : ($lists[$index]['done'] ?? false);
            if ($index !== null && !$done) {
                $openColumns[$index] = true;
            }
            $readable = Input::key($issue['idReadable'] ?? '');
            $link = '[' . $readable . '](' . $this->base . '/issue/' . rawurlencode($readable) . ')';
            $description = trim($issue['description'] ?? '');
            $fields = $this->fields($issue);
            [$assigned, $localAssignees] = $this->assignees->forCard(
                $fields['assignee'] ?? $fields['assignees'] ?? $fields['toegewezen aan'] ?? null,
            );
            $types = self::names($fields['type'] ?? $fields['issue type'] ?? null, PHP_INT_MAX);
            $type = null;
            foreach ($types as $key => $name) {
                $type = $this->type($name);
                if ($type !== null) {
                    unset($types[$key]);
                    break;
                }
            }
            $source = $this->sourceDetails($fields, $assigned);
            if ($types) {
                foreach ($types as $name) {
                    $converted[$name] = $name;
                }
                $source = trim($this->catalog->t('YouTrack-type: {type}', ['type' => self::plainList($types)]) . "\n" . $source);
            }
            $text = implode("\n\n", array_filter([$link, $source, $description], 'strlen'));
            if (mb_strlen($text) > 65535) {
                $shortened[] = $readable;
                $text = mb_substr($text, 0, 65534) . '…';
            }
            $cards[$id] = [
                'title' => self::name($issue['summary'] ?? $readable, 255),
                'description' => Input::text($text, 65535, true, true),
                'list' => $index === null ? 'unmapped' : $lists[$index]['id'],
                'status' => $done ? 'done' : ($index === null || $index === 0 ? 'todo' : 'busy'),
                'labels' => $this->tags($issue['tags'] ?? [], $labels),
                'type' => $type ?? 'task',
                'priority' => $this->priority($fields),
                'due' => $this->due($fields),
                'points' => $this->points($fields),
                'assignees' => $localAssignees,
            ];
        }
        foreach (array_keys($openColumns) as $index) {
            $lists[$index]['done'] = false;
        }
        if ($unmapped > 0) {
            if (count($lists) === 100) {
                throw PlannerError::size('Dit YouTrack-bord heeft geen ruimte voor een extra kolom voor kaarten zonder match.');
            }
            $lists[] = ['id' => 'unmapped', 'title' => $this->catalog->t('Zonder kolom'), 'done' => false];
        }
        return [
            'title' => $title, 'unmapped' => $unmapped,
            'shortened' => $shortened, 'convertedTypes' => array_values($converted),
            'seed' => ['lists' => $lists, 'cards' => array_values($cards), 'labels' => array_values($labels)],
        ] + $this->assignees->preview();
    }

    private function fields(array $issue): array {
        $fields = [];
        foreach ($issue['customFields'] ?? [] as $field) {
            $name = $field['name'] ?? $field['projectCustomField']['field']['name'] ?? null;
            if (is_string($name)) {
                $fields[mb_strtolower(trim($name))] = $field['value'] ?? null;
            }
        }
        return $fields;
    }

    private static function names(mixed $value, int $limit = 120): array {
        $values = is_array($value) && array_is_list($value) ? $value : [$value];
        $names = [];
        foreach ($values as $entry) {
            $name = is_array($entry) ? ($entry['name'] ?? $entry['presentation'] ?? '') : $entry;
            if (is_string($name) && trim($name) !== '') {
                $names[] = self::name($name, $limit);
            }
        }
        return $names;
    }

    private function type(string $name): ?string {
        return match (mb_strtolower($name)) {
            'bug', 'defect', 'regression' => 'bug',
            'epic' => 'epic',
            'story', 'user story' => 'story',
            'subtask', 'sub-task' => 'subtask',
            '', 'task', 'taak' => 'task',
            default => null,
        };
    }

    private function priority(array $fields): string {
        return match (mb_strtolower(self::names($fields['priority'] ?? $fields['prioriteit'] ?? null)[0] ?? '')) {
            'blocker', 'critical', 'urgent', 'show-stopper' => 'urgent',
            'major', 'high' => 'high',
            'minor', 'low', 'trivial' => 'low',
            default => 'normal',
        };
    }

    private function due(array $fields): string {
        $value = $fields['due date'] ?? $fields['deadline'] ?? null;
        if (!is_int($value)) {
            return '';
        }
        $date = gmdate('Y-m-d', intdiv($value, 1000));
        return preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $date) && !str_starts_with($date, '0000-') ? $date : '';
    }

    private function points(array $fields): ?float {
        $value = $fields['story points'] ?? $fields['story point estimate'] ?? null;
        return is_numeric($value) && is_finite((float)$value) && $value >= 0 && $value <= 10000
            ? round((float)$value, 2) : null;
    }

    private function sourceDetails(array $fields, array $assignees): string {
        $lines = [];
        if ($assignees) {
            $lines[] = $this->catalog->t('Toegewezen in YouTrack: {names}', ['names' => self::plainList($assignees)]);
        }
        $components = self::names($fields['component'] ?? null);
        if ($components) {
            $lines[] = $this->catalog->t('YouTrack-component: {names}', ['names' => self::plainList($components)]);
        }
        $environments = self::names($fields['environment'] ?? null);
        if ($environments) {
            $lines[] = $this->catalog->t('YouTrack-omgeving: {names}', ['names' => self::plainList($environments)]);
        }
        return implode("\n", $lines);
    }

    private static function plainList(array $values): string {
        return strtr(implode(', ', $values), [
            '\\' => '\\\\', '&' => '&amp;', '<' => '&lt;', '>' => '&gt;', '[' => '\\[', ']' => '\\]',
            '*' => '\\*', '_' => '\\_', '`' => '\\`', '~' => '\\~',
        ]);
    }

    private function column(array $issue, ?string $fieldId, ?string $fieldName, array $byId, array $byName): ?int {
        foreach ($issue['customFields'] ?? [] as $field) {
            $definition = $field['projectCustomField']['field'] ?? [];
            if (($fieldId === null || $fieldId !== ($definition['id'] ?? null))
                && ($fieldName === null || $fieldName !== ($definition['name'] ?? null))) {
                continue;
            }
            $values = $field['value'] ?? null;
            if (!is_array($values)) {
                continue;
            }
            $matches = [];
            foreach (array_is_list($values) ? $values : [$values] as $value) {
                $match = $byId[$value['id'] ?? ''] ?? $byName[$value['name'] ?? ''] ?? $byName[$value['login'] ?? ''] ?? null;
                if ($match !== null) {
                    $matches[] = $match;
                }
            }
            if ($matches) {
                return min($matches);
            }
        }
        return null;
    }

    private function tags(array $tags, array &$labels): array {
        $ids = [];
        foreach ($tags as $tag) {
            $key = Input::key($tag['id'] ?? '');
            if (!isset($labels[$key])) {
                if (count($labels) === 200) {
                    throw PlannerError::size('De YouTrack-import bevat meer dan 200 labels. Kies een kleinere sprint.');
                }
                $labels[$key] = ['id' => 'tag-' . count($labels), 'title' => self::name($tag['name'] ?? '', 60)];
            }
            $ids[] = $labels[$key]['id'];
        }
        return array_values(array_unique($ids));
    }
}
