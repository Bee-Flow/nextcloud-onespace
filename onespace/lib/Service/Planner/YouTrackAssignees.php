<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCP\IUser;

/** Match only against users visible through Nextcloud's existing share search. */
final class YouTrackAssignees {
    private const MAX_LOOKUPS = 100;
    private array $people = [];
    private array $queries = [];
    private bool $limited = false;

    public function __construct(private BoardAccess $access, private IUser $me) {
    }

    public function forCard(mixed $value): array {
        $names = [];
        $mine = [];
        foreach (is_array($value) && array_is_list($value) ? $value : [$value] as $entry) {
            if (!is_array($entry)) {
                continue;
            }
            $login = self::clean($entry['login'] ?? '');
            $name = self::displayName(self::clean($entry['fullName'] ?? $entry['name'] ?? ''));
            if ($name === '' && $login === '') {
                continue;
            }
            $source = $name !== '' ? $name : self::displayName($login);
            if ($source === '') {
                continue;
            }
            if ($login !== '' && $name !== '' && $login !== $name && !str_contains($login, '@')) {
                $source .= " ($login)";
            }
            $names[$source] = true;
            $key = self::clean($entry['id'] ?? '') ?: ($login ?: $name);
            if (!isset($this->people[$key]) && count($this->people) >= self::MAX_LOOKUPS) {
                $this->limited = true;
                continue;
            }
            $this->people[$key] ??= $this->match($source, $login, $name, self::clean($entry['email'] ?? ''));
            if ($this->people[$key]['assignedToSelf']) {
                $mine = [$this->me->getUID()];
            }
        }
        return [array_keys($names), $mine];
    }

    public function preview(): array {
        return ['assignees' => array_values($this->people), 'assigneeSearchLimited' => $this->limited];
    }

    private function match(string $source, string $login, string $name, string $email): array {
        $uid = $this->me->getUID();
        $display = $this->me->getDisplayName();
        $meEmail = $this->me->getEMailAddress() ?? '';
        $ownEmail = $email !== '' && strcasecmp($email, $meEmail) === 0;
        $ownLogin = $login === $uid;
        $own = $ownEmail || ($ownLogin && ($email === '' || $meEmail === ''));
        $anotherLogin = false;
        $displayKey = self::nameKey($name);
        $matches = [];
        if ($ownEmail || $ownLogin || ($displayKey !== '' && $displayKey === self::nameKey($display))) {
            $matches[$uid] = ['id' => $uid, 'name' => $display];
        }
        foreach (array_unique([$login, $name]) as $query) {
            if ($query === '' || str_contains($query, '@')) {
                continue;
            }
            $this->queries[$query] ??= $this->access->search($this->me, $query);
            foreach ($this->queries[$query] as $candidate) {
                if ($candidate['kind'] !== 'user') {
                    continue;
                }
                $loginMatches = $login !== '' && strcasecmp($login, $candidate['id']) === 0;
                $anotherLogin = $anotherLogin || $loginMatches;
                if ($loginMatches || ($displayKey !== '' && $displayKey === self::nameKey($candidate['name']))) {
                    $matches[$candidate['id']] = ['id' => $candidate['id'], 'name' => $candidate['name']];
                }
            }
        }
        return ['source' => $source, 'matches' => array_values($matches), 'assignedToSelf' => $own && !$anotherLogin];
    }

    private static function displayName(string $value): string {
        if (!str_contains($value, '@')) {
            return $value;
        }
        // A display name may contain a mailbox in brackets or as a separate word.
        $name = trim(preg_replace('/\S*@\S*/u', '', $value), " \t,;()<>[]-");
        return $name !== '' ? $name : trim(explode('@', $value, 2)[0], " \t,;()<>[]-");
    }

    private static function clean(mixed $value): string {
        return is_string($value) ? mb_substr(trim(preg_replace('/[\x00-\x1f\x7f]+/', ' ', $value)), 0, 120) : '';
    }

    private static function nameKey(string $value): string {
        $characters = \Normalizer::normalize(mb_strtolower($value), \Normalizer::FORM_D);
        return $characters === false ? '' : preg_replace('/[^\p{L}\p{N}]+/u', '', $characters);
    }
}
