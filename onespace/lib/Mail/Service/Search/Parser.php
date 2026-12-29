<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Search;

use DateTimeImmutable;
use InvalidArgumentException;

final class Parser {
	private const MAX_BYTES = 2048;
	private const MAX_TOKENS = 48;
	private const MAX_GROUPS = 8;
	private const MAX_TERMS = 24;
	private const FIELDS = [
		'from' => 'from', 'van' => 'from', 'afzender' => 'from',
		'to' => 'to', 'aan' => 'to', 'recipient' => 'to', 'ontvanger' => 'to', 'cc' => 'cc',
		'subject' => 'subject', 'onderwerp' => 'subject',
		'filename' => 'filename', 'file' => 'filename', 'bestand' => 'filename', 'bestandsnaam' => 'filename',
		'attachment' => 'attachment', 'bijlage' => 'attachment',
		'unread' => 'unread', 'ongelezen' => 'unread', 'starred' => 'starred', 'gemarkeerd' => 'starred',
		'after' => 'after', 'since' => 'after', 'na' => 'after', 'vanaf' => 'after',
		'before' => 'before', 'voor' => 'before', 'tot' => 'before',
		'in' => 'in', 'folder' => 'in', 'map' => 'in',
		'label' => 'label', 'tag' => 'label', 'account' => 'account',
	];
	private const FOLDERS = [
		'inbox' => 'inbox', 'postvak in' => 'inbox',
		'sent' => 'sent', 'sent items' => 'sent', 'sent mail' => 'sent', 'verzonden' => 'sent',
		'drafts' => 'drafts', 'concepten' => 'drafts',
		'archive' => 'archive', 'archief' => 'archive',
		'junk' => 'junk', 'spam' => 'junk', 'ongewenst' => 'junk',
		'trash' => 'trash', 'prullenbak' => 'trash',
	];
	private const MONTHS = [
		'january' => 1, 'januari' => 1, 'february' => 2, 'februari' => 2,
		'march' => 3, 'maart' => 3, 'april' => 4, 'may' => 5, 'mei' => 5,
		'june' => 6, 'juni' => 6, 'july' => 7, 'juli' => 7, 'august' => 8, 'augustus' => 8,
		'september' => 9, 'october' => 10, 'oktober' => 10, 'november' => 11, 'december' => 12,
	];
	private const ATTACHMENTS = [
		'pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx',
		'jpg', 'jpeg', 'png', 'gif', 'zip', 'ics', 'txt',
	];

	/**
	 * @param list<string> $accounts
	 * @param list<string> $folders
	 * @return array{groups: list<list<array{field: string, value: string, negative: bool}>>, chips: list<array{text: string, start: int, end: int}>}
	 */
	public function parse(string $input, DateTimeImmutable $now, array $accounts = [], array $folders = []): array {
		if (strlen($input) > self::MAX_BYTES || !mb_check_encoding($input, 'UTF-8')) {
			throw new InvalidArgumentException('Invalid search input');
		}
		preg_match_all('~(?:[^\s"]+|"(?:[^"\\\\]|\\\\.)*"|"[^"]*$)+~u', $input, $matches, PREG_OFFSET_CAPTURE);
		$tokens = $matches[0];
		if (count($tokens) > self::MAX_TOKENS) {
			throw new InvalidArgumentException('Too many search tokens');
		}
		$words = array_map(fn (array $token): string => $this->lower($token[0]), $tokens);
		$accountNames = $this->names($accounts, true);
		$folderNames = self::FOLDERS + $this->names($folders);
		$today = $now->setTime(0, 0);
		$groups = [];
		$group = [[]];
		$chips = [];
		for ($i = 0, $count = count($tokens); $i < $count; $i++) {
			$start = $tokens[$i][1];
			if (in_array($words[$i], ['and', 'en', '&'], true) && $group !== [[]] && $i < $count - 1) {
				continue;
			}
			if (in_array($words[$i], ['or', 'of', '|'], true) && $group !== [[]] && $i < $count - 1) {
				array_push($groups, ...$group);
				$group = [[]];
				continue;
			}
			$negative = false;
			if (in_array($words[$i], ['not', 'niet'], true) && $i < $count - 1) {
				$negative = true;
				$i++;
			}
			$raw = $tokens[$i][0];
			if (strlen($raw) > 1 && $raw[0] === '-') {
				$negative = !$negative;
				$raw = substr($raw, 1);
			}
			$lookahead = array_slice($words, $i, 6);
			$lookahead[0] = $this->lower($raw);
			$clause = $this->clause($raw, $lookahead, $tokens[$i + 1][0] ?? null, $today, $accountNames, $folderNames);
			$length = $clause[0] ?? 1;
			$quoted = $this->quoted($raw);
			$terms = $clause[1] ?? [$this->term($quoted ? 'phrase' : 'free', $this->unquote($raw))];
			$alternatives = $this->alternatives($terms, $negative);
			if ($terms[0]['value'] !== '') {
				$next = [];
				foreach ($group as $and) {
					foreach ($alternatives as $alternative) {
						$next[] = array_merge($and, $alternative);
						if (count($next) + count($groups) > self::MAX_GROUPS || count(end($next)) > self::MAX_TERMS) {
							throw new InvalidArgumentException('Search expression is too complex');
						}
					}
				}
				$group = $next;
			}
			$i += $length - 1;
			if ($clause !== null) {
				$end = $tokens[$i][1] + strlen($tokens[$i][0]);
				$chips[] = [
					'text' => substr($input, $start, $end - $start),
					'start' => $this->utf16($input, $start),
					'end' => $this->utf16($input, $end),
				];
			}
		}
		if ($group !== [[]]) {
			array_push($groups, ...$group);
		}
		return ['groups' => $groups, 'chips' => $chips];
	}

	private function clause(string $raw, array $words, ?string $next, DateTimeImmutable $today, array $accounts, array $folders): ?array {
		$first = $words[0];
		if (preg_match('/^([a-z]+):(.+)$/isD', $raw, $matches)) {
			$term = $this->operator(strtolower($matches[1]), $this->unquote($matches[2]), $today, $accounts, $folders);
			return $term === null ? null : [1, [$term]];
		}
		$period = $this->period($words, $today);
		if ($period !== null) {
			[$length, $from, $to] = $period;
			return [$length, [$this->term('after', (string)$from->getTimestamp()), $this->term('before', (string)$to->getTimestamp())]];
		}
		$flag = $this->flag($first);
		if ($flag !== null) {
			return [1, [$flag]];
		}
		if ($next !== null && !in_array($words[1], ['or', 'of', '|', 'not', 'niet'], true)
			&& ($this->quoted($next) || (!str_contains($next, ':') && $next[0] !== '-'))) {
			$value = $this->unquote($next);
			if ($value !== '' && in_array($first, ['van', 'from', 'aan', 'to', 'cc'], true)) {
				$field = self::FIELDS[$first];
				$terms = [$this->term($field, $value)];
				if ($field === 'to') {
					$terms[] = $this->term('in', 'sent');
				}
				return [2, $terms];
			}
			if (in_array($first, ['with', 'met', 'has', 'heeft'], true)) {
				$extension = ltrim($this->lower($value), '.');
				if (in_array($extension, self::ATTACHMENTS, true)) {
					return [2, [$this->term('filename', $extension)]];
				}
				if (in_array($extension, ['attachment', 'attachments', 'bijlage', 'bijlagen'], true)) {
					return [2, [$this->term('attachment', 'true')]];
				}
			}
			if (in_array($first, ['in', 'folder', 'map', 'account'], true)) {
				$known = $first === 'account' ? $accounts : $folders;
				$name = $this->knownName(array_slice($words, 1), $known);
				if ($name !== null) {
					return [$name[0] + 1, [$this->term($first === 'account' ? 'account' : 'in', $name[1])]];
				}
			}
		}
		if (!$this->quoted($raw)) {
			$account = $this->knownName($words, $accounts);
			if ($account !== null) {
				return [$account[0], [$this->term('account', $account[1])]];
			}
			$folder = $this->knownName($words, $folders);
			if ($folder !== null) {
				return [$folder[0], [$this->term('in', $folder[1])]];
			}
		}
		return null;
	}

	private function operator(string $operator, string $value, DateTimeImmutable $today, array $accounts, array $folders): ?array {
		if ($value === '') {
			return null;
		}
		$lower = $this->lower($value);
		if (in_array($operator, ['is', 'has', 'status', 'heeft'], true)) {
			return $this->flag($lower);
		}
		$field = self::FIELDS[$operator] ?? null;
		if ($field === null) {
			return null;
		}
		if (in_array($field, ['after', 'before'], true)) {
			$period = $this->period(explode(' ', $lower), $today);
			return $period === null ? null : $this->term($field, (string)$period[1]->getTimestamp());
		}
		if (in_array($field, ['attachment', 'unread', 'starred'], true)) {
			return match ($lower) {
				'true', 'ja', 'yes', '1' => $this->term($field, 'true'),
				'false', 'nee', 'no', '0' => $this->term($field, 'true', true),
				default => $field === 'attachment' ? $this->term('filename', ltrim($value, '.')) : null,
			};
		}
		return $this->term($field, match ($field) {
			'in' => $folders[$lower] ?? $value,
			'account' => $accounts[$lower] ?? $value,
			default => $value,
		});
	}

	private function flag(string $word): ?array {
		return match ($word) {
			'unread', 'ongelezen' => $this->term('unread', 'true'),
			'read', 'gelezen' => $this->term('unread', 'true', true),
			'starred', 'flagged', 'gemarkeerd' => $this->term('starred', 'true'),
			'unstarred', 'unflagged', 'ongemarkeerd' => $this->term('starred', 'true', true),
			'attachment', 'attachments', 'bijlage', 'bijlagen' => $this->term('attachment', 'true'),
			default => null,
		};
	}

	/** @return array{int, DateTimeImmutable, DateTimeImmutable}|null */
	private function period(array $words, DateTimeImmutable $today): ?array {
		$first = $words[0];
		if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $first, $date) && checkdate((int)$date[2], (int)$date[3], (int)$date[1])) {
			$day = $today->setDate((int)$date[1], (int)$date[2], (int)$date[3]);
			return [1, $day, $day->modify('+1 day')];
		}
		if (preg_match('/^(?:19|20)\d{2}$/D', $first)) {
			$start = $today->setDate((int)$first, 1, 1);
			return [1, $start, $start->modify('+1 year')];
		}
		if (isset(self::MONTHS[$first])) {
			$month = self::MONTHS[$first];
			$year = $words[1] ?? '';
			$explicit = preg_match('/^(?:19|20)\d{2}$/D', $year) === 1;
			$year = $explicit ? (int)$year : (int)$today->format('Y') - (int)($month > (int)$today->format('n'));
			$start = $today->setDate($year, $month, 1);
			return [$explicit ? 2 : 1, $start, $start->modify('+1 month')];
		}
		$distance = match ($first) {
			'today', 'vandaag' => 0,
			'yesterday', 'gisteren' => 1,
			'eergisteren' => 2,
			default => null,
		};
		if ($distance !== null) {
			$start = $today->modify("-$distance days");
			return [1, $start, $start->modify('+1 day')];
		}
		$second = $words[1] ?? '';
		$third = $words[2] ?? '';
		if (in_array($first, ['past', 'last', 'afgelopen', 'laatste'], true)
			&& preg_match('/^[1-9]\d{0,2}$/D', $second) && in_array($third, ['days', 'day', 'dagen', 'dag'], true)) {
			$earlier = (int)$second - 1;
			return [3, $today->modify("-$earlier days"), $today->modify('+1 day')];
		}
		if (in_array($first, ['last', 'previous', 'this', 'vorige', 'deze', 'dit'], true)) {
			$current = in_array($first, ['this', 'deze', 'dit'], true);
			[$boundary, $unit] = match ($second) {
				'week' => [$today->modify('monday this week'), 'week'],
				'month', 'maand' => [$today->modify('first day of this month'), 'month'],
				'year', 'jaar' => [$today->setDate((int)$today->format('Y'), 1, 1), 'year'],
				default => [null, null],
			};
			if ($boundary !== null) {
				return $current ? [2, $boundary, $boundary->modify("+1 $unit")] : [2, $boundary->modify("-1 $unit"), $boundary];
			}
		}
		return null;
	}

	private function names(array $values, bool $emailAliases = false): array {
		$exact = [];
		$aliases = [];
		foreach ($values as $value) {
			if (!is_string($value) || trim($value) === '') {
				continue;
			}
			$key = $this->lower(trim($value));
			$exact[$key] = $value;
			if ($emailAliases && preg_match('/^([^@\s]+)@[^@\s]+$/D', $key, $matches)) {
				$alias = $matches[1];
				$aliases[$alias] = array_key_exists($alias, $aliases) && $aliases[$alias] !== $value ? null : $value;
			}
		}
		return $exact + array_filter($aliases, static fn (?string $value): bool => $value !== null);
	}

	private function knownName(array $words, array $names): ?array {
		for ($length = min(count($words), 5); $length > 0; $length--) {
			$key = $this->unquote(implode(' ', array_slice($words, 0, $length)));
			if (isset($names[$key])) {
				return [$length, $names[$key]];
			}
		}
		return null;
	}

	private function term(string $field, string $value, bool $negative = false): array {
		return ['field' => $field, 'value' => $value, 'negative' => $negative];
	}

	private function alternatives(array $terms, bool $negative): array {
		if (!$negative) {
			return [$terms];
		}
		if (count($terms) === 2 && $terms[0]['field'] === 'to') {
			// A send folder is a hint for an affirmative recipient search.
			$terms = [$terms[0]];
		}
		return array_map(static function (array $term): array {
			$term['negative'] = !$term['negative'];
			return [$term];
		}, $terms);
	}

	private function lower(string $text): string {
		return mb_strtolower($text, 'UTF-8');
	}

	private function quoted(string $text): bool {
		return strlen($text) > 1 && $text[0] === '"' && str_ends_with($text, '"');
	}

	private function unquote(string $text): string {
		return $this->quoted($text) ? strtr(substr($text, 1, -1), ['\\"' => '"', '\\\\' => '\\']) : $text;
	}

	private function utf16(string $input, int $offset): int {
		return intdiv(strlen(mb_convert_encoding(substr($input, 0, $offset), 'UTF-16LE', 'UTF-8')), 2);
	}
}
