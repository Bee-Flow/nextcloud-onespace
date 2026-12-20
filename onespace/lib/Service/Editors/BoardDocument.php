<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

/** Restrict writes to the same small, inert format as the whiteboard reader. */
final class BoardDocument {
    public const MAX_BYTES = 4 * 1024 * 1024;

    private const TYPES = ['note', 'text', 'rectangle', 'ellipse', 'diamond', 'frame', 'pen', 'arrow', 'comment'];
    private const FIELDS = ['id', 'type', 'text', 'x', 'y', 'w', 'h', 'color', 'fontSize', 'bold', 'locked', 'votes', 'z'];

    public static function valid(string $json): bool {
        if (strlen($json) > self::MAX_BYTES) {
            return false;
        }
        $board = json_decode($json, false, 12);
        if (!is_object($board) || ($board->version ?? null) !== 1 || !is_array($board->items ?? null)
            || count((array)$board) !== 2 || count($board->items) > 2000) {
            return false;
        }
        $ids = [];
        foreach ($board->items as $item) {
            if (!is_object($item) || !self::item($item) || isset($ids[$item->id])) {
                return false;
            }
            $ids[$item->id] = true;
        }
        return true;
    }

    public static function validId(mixed $value): bool {
        return is_string($value) && preg_match('/\A[A-Za-z0-9_-]{1,80}\z/D', $value) === 1
            && !in_array($value, ['__proto__', 'prototype', 'constructor'], true);
    }

    private static function numeric(mixed $v, float $min, float $max): bool {
        return (is_int($v) || is_float($v)) && $v >= $min && $v <= $max;
    }

    private static function item(object $item): bool {
        if (!self::validId($item->id ?? null) || !in_array($item->type ?? null, self::TYPES, true)
            || !is_string($item->text ?? null) || strlen(mb_convert_encoding($item->text, 'UTF-16LE', 'UTF-8')) > 8000
            || !is_string($item->color ?? null) || !preg_match('/\A#[0-9a-f]{6}\z/iD', $item->color)
            || !is_bool($item->bold ?? null) || !is_bool($item->locked ?? null)
            || !self::numeric($item->fontSize ?? null, 10, 96) || !is_object($item->votes ?? null)
            || count((array)$item->votes) > 1000) {
            return false;
        }
        foreach ($item->votes as $actor => $voted) {
            if (!self::validId($actor) || $voted !== true) {
                return false;
            }
        }
        foreach (['x', 'y', 'w', 'h'] as $axis) {
            $position = in_array($axis, ['x', 'y'], true);
            if (!self::numeric($item->$axis ?? null, $position ? -1000000 : 1, $position ? 1000000 : 20000)) {
                return false;
            }
        }
        if (!is_int($item->z ?? null) || abs($item->z) > 9007199254740991) {
            return false;
        }
        $fields = self::FIELDS;
        if ($item->type === 'arrow') {
            if (!is_bool($item->flipX ?? null) || !is_bool($item->flipY ?? null)) {
                return false;
            }
            $fields = [...$fields, 'flipX', 'flipY', 'from', 'to'];
            foreach (['from', 'to'] as $side) {
                if (property_exists($item, $side) && (!self::validId($item->$side) || $item->$side === $item->id)) {
                    return false;
                }
            }
        }
        if ($item->type === 'comment') {
            if (!self::validId($item->by ?? null) || !is_string($item->author ?? null)
                || strlen(mb_convert_encoding($item->author, 'UTF-16LE', 'UTF-8')) > 200
                || !is_int($item->at ?? null) || $item->at < 0 || $item->at > 8640000000000000
                || !is_bool($item->resolved ?? null) || !property_exists($item, 'parent')
                || ($item->parent !== null && (!self::validId($item->parent) || $item->parent === $item->id))) {
                return false;
            }
            $fields = [...$fields, 'author', 'by', 'at', 'parent', 'resolved'];
        }
        if ($item->type === 'pen') {
            if (!is_array($item->points ?? null) || count($item->points) < 2 || count($item->points) > 4096) {
                return false;
            }
            foreach ($item->points as $pair) {
                if (!is_array($pair) || count($pair) !== 2 || !self::numeric($pair[0], 0, 1)
                    || !self::numeric($pair[1], 0, 1)) {
                    return false;
                }
            }
            $fields[] = 'points';
        }
        return !array_diff(array_keys((array)$item), $fields);
    }
}
