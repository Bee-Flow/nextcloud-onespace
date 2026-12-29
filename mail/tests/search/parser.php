<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\Mail\Service\Search\Parser;

require __DIR__ . '/../../../onespace/lib/Mail/Service/Search/Parser.php';

$parser = new Parser();
$zone = new DateTimeZone('Europe/Amsterdam');
$now = new DateTimeImmutable('2026-04-04 15:14:00', $zone);
$timestamp = static fn (string $date): string => (string)(new DateTimeImmutable($date, $zone))->getTimestamp();
$term = static fn (string $field, string $value, bool $negative = false): array => compact('field', 'value', 'negative');
$span = static fn (string $from, string $until): array => [
	$term('after', $timestamp($from)), $term('before', $timestamp($until)),
];

function equivalent(mixed $actual, mixed $expected, string $example): void {
	if ($actual !== $expected) {
		throw new RuntimeException($example . ': ' . json_encode($actual, JSON_UNESCAPED_UNICODE));
	}
}

$accounts = ['Work', 'support@example.invalid', 'shared@example.invalid', 'shared@other.invalid'];
$folders = ['Project Alpha', 'Customer Mail'];
$parse = static fn (string $input): array => $parser->parse($input, $now, $accounts, $folders);

foreach ([
	'alpha AND beta OR gamma en -delta' => [
		[$term('free', 'alpha'), $term('free', 'beta')],
		[$term('free', 'gamma'), $term('free', 'delta', true)],
	],
	'alpha "AND" beta' => [[$term('free', 'alpha'), $term('phrase', 'AND'), $term('free', 'beta')]],
	'factuur hetzner december' => [[$term('free', 'factuur'), $term('free', 'hetzner'), ...$span('2025-12-01', '2026-01-01')]],
	'van ewoud vorige week' => [[$term('from', 'ewoud'), ...$span('2026-03-23', '2026-03-30')]],
	'offerte met pdf' => [[$term('free', 'offerte'), $term('filename', 'pdf')]],
	'ongelezen support' => [[$term('unread', 'true'), $term('account', 'support@example.invalid')]],
	'aan tom gisteren' => [[$term('to', 'tom'), $term('in', 'sent'), ...$span('2026-04-03', '2026-04-04')]],
	'contract 2025' => [[$term('free', 'contract'), ...$span('2025-01-01', '2026-01-01')]],
	'afgelopen 30 dagen' => [$span('2026-03-06', '2026-04-05')],
	'January 2025 folder Customer Mail' => [[...$span('2025-01-01', '2025-02-01'), $term('in', 'Customer Mail')]],
	'from:"Anne Jansen" is:unread -cc:tom@example.invalid OR folder:"Project Alpha" has:attachment' => [
		[$term('from', 'Anne Jansen'), $term('unread', 'true'), $term('cc', 'tom@example.invalid', true)],
		[$term('in', 'Project Alpha'), $term('attachment', 'true')],
	],
	'in:verzonden account:work na:2026-03-29 voor:2026-03-30 label:Urgent' => [
		[$term('in', 'sent'), $term('account', 'Work'), ...$span('2026-03-29', '2026-03-30'), $term('label', 'Urgent')],
	],
	'factuur niet gisteren of is:starred' => [
		[$term('free', 'factuur'), $term('after', $timestamp('2026-04-03'), true)],
		[$term('free', 'factuur'), $term('before', $timestamp('2026-04-04'), true)],
		[$term('starred', 'true')],
	],
	'-"urgent \\"message\\"" NOT unread -is:read' => [
		[$term('phrase', 'urgent "message"', true), $term('unread', 'true', true), $term('unread', 'true')],
	],
	'shared "december" unknown:value februari' => [
		[$term('free', 'shared'), $term('phrase', 'december'), $term('free', 'unknown:value'), ...$span('2026-02-01', '2026-03-01')],
	],
	'after:2026-02-30' => [[$term('free', 'after:2026-02-30')]],
	'   ' => [],
] as $input => $groups) {
	equivalent($parse($input)['groups'], $groups, $input);
}

equivalent($parse('📬  VAN "Renée Vos"  gisteren')['chips'], [
	['text' => 'VAN "Renée Vos"', 'start' => 4, 'end' => 19],
	['text' => 'gisteren', 'start' => 21, 'end' => 29],
], 'UTF-16 offsets with astral characters and accents');

$dst = $parser->parse('gisteren', new DateTimeImmutable('2026-03-30 10:00:00', $zone))['groups'][0];
equivalent((int)$dst[1]['value'] - (int)$dst[0]['value'], 23 * 3600, 'Search covers the 23-hour local day when DST starts');

foreach ([str_repeat('a', 2049), str_repeat('one ', 49), str_repeat('one OR ', 8) . 'one', str_repeat('one ', 25), str_repeat('-gisteren ', 4), "\xff"] as $invalid) {
	try {
		$parse($invalid);
		throw new RuntimeException('Invalid input accepted');
	} catch (InvalidArgumentException) {
	}
}

echo "Search parser fixtures passed.\n";
