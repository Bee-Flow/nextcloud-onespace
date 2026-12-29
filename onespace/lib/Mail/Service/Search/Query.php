<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Service\Search;

/** Compile only parser-defined fields. Neither values nor operators become SQL identifiers. */
final class Query {
	private array $params = [];
	private array $terms = [];
	private array $score = [];
	private array $rankParams = [];
	private string $document;

	public function __construct(private string $mode, private array $boxes, private bool $body, private string $uid) {
		$expr = $body ? Scope::TEXT : str_replace(" || ' ' || d.body_txt", '', Scope::TEXT);
		$this->document = $mode === 'mysql' ? 'CONCAT(' . str_replace(' || ', ',', $expr) . ')' : "($expr)";
	}

	public function build(array $groups, array $filters, \DateTimeImmutable $now, bool $fuzzy): array {
		$outer = [];
		foreach ($groups as $terms) {
			$and = [];
			foreach ($terms as $term) {
				$and[] = $this->condition($term['field'], $term['value'], $term['negative'], $fuzzy);
			}
			$outer[] = '(' . implode(' AND ', $and) . ')';
		}
		$where = $outer ? ['(' . implode(' OR ', $outer) . ')'] : [];
		foreach (['van'=>'from','aan'=>'to','onderwerp'=>'subject','ongelezen'=>'unread','vlag'=>'starred',
			'bijlage'=>'attachment','label'=>'label','vanaf'=>'after','tot'=>'before'] as $key=>$field) {
			$value = $filters[$key] ?? '';
			if ($value === '' || $value === false || $value === null) {
				continue;
			}
			if (!is_scalar($value) || strlen((string)$value)>256) {
				throw new \InvalidArgumentException();
			}
			if ($key === 'tot' || $key === 'vanaf') {
				$date = \DateTimeImmutable::createFromFormat('!Y-m-d', (string)$value, $now->getTimezone());
				if (!$date || $date->format('Y-m-d') !== $value) {
					throw new \InvalidArgumentException();
				}
				$value = ($key === 'tot' ? $date->modify('+1 day') : $date)->getTimestamp();
			}
			$where[] = $this->condition($field, (string)$value, false, false);
		}
		if (!empty($filters['aanMij'])) {
			$where[] = "EXISTS (SELECT 1 FROM *PREFIX*mail_recipients r WHERE r.message_id=m.id AND r.type IN (1,2) AND LOWER(r.email)=LOWER(a.email))";
		}
		if (!$where) {
			throw new \InvalidArgumentException();
		}
		$score = implode('+',array_slice($this->score,0,6)) ?: '0';
		return [implode(' AND ', $where),$this->params,$score,array_slice($this->rankParams,0,12),array_map('strval',array_keys($this->terms))];
	}

	private function condition(string $field, string $input, bool $negative, bool $fuzzy): string {
		$v = Scope::fold($input);
		$like = '%' . strtr($v, ['!'=>'!!','%'=>'!%','_'=>'!_']) . '%';
		if (!$negative && in_array($field, ['free','phrase','from','to','cc','filename','subject'], true)) {
			$this->terms[$v] = true;
			$this->score[] = "(CASE WHEN d.subject_txt LIKE ? ESCAPE '!' THEN 8 ELSE 0 END + CASE WHEN d.sender_txt LIKE ? ESCAPE '!' THEN 5 ELSE 0 END)";
			array_push($this->rankParams,$like,$like);
		}
		$fields = ['from'=>'sender_txt','to'=>'to_txt','cc'=>'cc_txt','subject'=>'subject_txt','filename'=>'files_txt'];
		if (isset($fields[$field])) {
			$sql = "d.{$fields[$field]} LIKE ? ESCAPE '!'";
			$this->params[] = $like;
		} elseif ($field === 'free' || $field === 'phrase') {
			if ($this->mode === 'fts' && $this->body && $field === 'free' && preg_match('/^[\pL\pN]{2,64}$/uD',$v)) {
				$limit = Scope::FTS_LIMIT;
				$size = "octet_length($this->document)";
				$sql = "(CASE WHEN $size<=$limit THEN to_tsvector('simple', $this->document) END) @@ to_tsquery('simple', ?)
					OR ($size>$limit AND $this->document LIKE ? ESCAPE '!')";
				array_push($this->params, $v . ':*', $like);
			} elseif ($fuzzy && !$negative && $field === 'free' && mb_strlen($v) >= 5) {
				$sql = "$this->document %> ?";
				$this->params[] = $v;
			} else {
				$sql = "$this->document LIKE ? ESCAPE '!'";
				$this->params[] = $like;
			}
		} elseif ($field === 'account' || $field === 'in') {
			$ids = [];
			foreach ($this->boxes as $box) {
				$name = $field === 'account' ? $box['email'].' '.$box['account_name'] : $box['name'];
				if (str_contains(Scope::fold($name),$v) || ($field === 'in' && ($box['role'] === $v || in_array($v,$box['special'],true)))) {
					$ids[] = (int)$box['id'];
				}
			}
			$sql = $ids ? 'b.id IN ('.implode(',',$ids).')' : '1=0';
		} elseif ($field === 'label') {
			$sql = "EXISTS (SELECT 1 FROM *PREFIX*mail_message_tags mt JOIN *PREFIX*mail_tags t ON t.id=mt.tag_id
				WHERE mt.imap_message_id=m.message_id AND t.user_id=? AND (LOWER(t.display_name)=? OR LOWER(t.imap_label)=?))";
			array_push($this->params,$this->uid,mb_strtolower($input),mb_strtolower($input));
		} elseif ($field === 'after' || $field === 'before') {
			$sql = $field === 'after' ? 'm.sent_at>=?' : 'm.sent_at<?';
			$this->params[] = (int)$v;
		} else {
			$sql = match ($field) {
				'unread' => 'm.flag_seen IS NOT TRUE',
				'starred' => 'm.flag_flagged IS TRUE',
				'attachment' => "(m.flag_attachments IS TRUE OR d.files_txt<>'')",
				default => throw new \InvalidArgumentException(),
			};
		}
		return ($negative ? 'NOT ' : '') . "($sql)";
	}
}
