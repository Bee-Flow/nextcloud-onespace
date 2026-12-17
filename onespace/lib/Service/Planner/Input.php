<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

final class Input {
    public static function id(): string {
        return bin2hex(random_bytes(12));
    }

    public static function key(mixed $value, bool $allowEmpty = false): string {
        if (is_int($value)) {
            $value = (string)$value;
        }
        if ($allowEmpty && $value === '') {
            return '';
        }
        if (!is_string($value) || !preg_match('/^[A-Za-z0-9_-]{1,60}$/D', $value)) {
            throw new PlannerError('Ongeldige verwijzing.');
        }
        return $value;
    }

    public static function text(mixed $value, int $max = 120, bool $required = true, bool $multiline = false): string {
        if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
            throw new PlannerError('Vul geldige tekst in.');
        }
        $value = trim($value);
        if ($required && $value === '') {
            throw new PlannerError('Vul alle verplichte velden in.');
        }
        if (mb_strlen($value) > $max) {
            throw new PlannerError('Gebruik maximaal {max} tekens.', parameters: ['max' => $max]);
        }
        if (preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)
            || (!$multiline && preg_match('/[\r\n\t]/', $value))) {
            throw new PlannerError('Er staan ongeldige tekens in de tekst.');
        }
        return $value;
    }

    public static function color(mixed $value, bool $optional = false): string {
        if ($optional && $value === '') {
            return '';
        }
        if (!is_string($value) || !preg_match('/^#[a-fA-F0-9]{6}$/D', $value)) {
            throw new PlannerError('Kies een kleur in de vorm #RRGGBB.');
        }
        return $value;
    }

    public static function date(mixed $value): string {
        if ($value === null || $value === '') {
            return '';
        }
        if (!is_string($value) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $value, $parts)
            || !checkdate((int)$parts[2], (int)$parts[3], (int)$parts[1])) {
            throw new PlannerError('Kies een geldige datum.');
        }
        return $value;
    }

    public static function flag(mixed $value): bool {
        if (!is_bool($value)) {
            throw new PlannerError('Kies ja of nee.');
        }
        return $value;
    }

    public static function choice(mixed $value, array $choices): string {
        if (!is_string($value) || !in_array($value, $choices, true)) {
            throw new PlannerError('Kies een waarde uit de lijst.');
        }
        return $value;
    }

    public static function number(mixed $value, int $max): int {
        if (!is_int($value) || $value < 0 || $value > $max) {
            throw new PlannerError('Kies een geheel getal van 0 tot en met {max}.', parameters: ['max' => $max]);
        }
        return $value;
    }

    /** JSON carries an integer, multipart uploads a decimal string. Avoid implicit array-to-int casts. */
    public static function version(mixed $value): int {
        if (is_string($value) && preg_match('/^(0|[1-9][0-9]{0,9})$/D', $value)) {
            $value = (int)$value;
        }
        if (!is_int($value) || $value < 0 || $value > 2147483647) {
            throw new PlannerError('Ongeldig versienummer.');
        }
        return $value;
    }

    public static function points(mixed $value): ?float {
        if ($value === '' || $value === null) {
            return null;
        }
        if (!is_numeric($value) || !is_finite((float)$value) || $value < 0 || $value > 10000) {
            throw new PlannerError('Kies een schatting tussen 0 en 10.000 punten.');
        }
        return round((float)$value, 2);
    }

    public static function rows(mixed $value, int $max): array {
        if (!is_array($value) || !array_is_list($value) || count($value) > $max) {
            throw new PlannerError('Gebruik een lijst van maximaal {max} items.', parameters: ['max' => $max]);
        }
        return $value;
    }

    public static function record(mixed $value): array {
        if (!is_array($value) || ($value && array_is_list($value))) {
            throw new PlannerError('Ongeldige invoer.');
        }
        return $value;
    }

    public static function find(array $collection, mixed $id): int {
        $key = self::key($id);
        foreach ($collection as $index => $item) {
            if ($item['id'] === $key) {
                return $index;
            }
        }
        throw PlannerError::missing();
    }

    public static function keys(mixed $value, int $max): array {
        $keys = array_map(static fn ($id) => self::key($id), self::rows($value, $max));
        return array_values(array_unique($keys));
    }
}
