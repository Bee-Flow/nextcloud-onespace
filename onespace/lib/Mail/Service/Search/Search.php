<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Service\Search;

use OCA\Mail\Db\MessageMapper;
use OCP\IDBConnection;
use OCP\Server;

final class Search {
	private const PAGE = 40;

	public function __construct(private IDBConnection $db, private Scope $scope, private Metrics $metrics, private Parser $parser, private Coverage $coverage) {}

	public function find(string $uid, string $query, ?array $folders=null, array $filters=[], string $sort='relevance', int $offset=0, string $timezone='UTC'): array {
		$start = hrtime(true);
		if (!$this->scope->configured() || !$this->scope->allowed($uid)) {
			throw new \DomainException();
		}
		if ($offset < 0 || $offset > 1000000 || count($folders ?? []) > 4096 || count($filters)>16
			|| !in_array($sort, ['date','relevance'], true) || !in_array($timezone, \DateTimeZone::listIdentifiers(\DateTimeZone::ALL_WITH_BC),true)) {
			throw new \InvalidArgumentException();
		}
		$now = new \DateTimeImmutable('now',new \DateTimeZone($timezone));
		[$boxes,$partial] = $this->boxes($uid,$folders);
		if (!$boxes) {
			return ['items'=>[], 'chips'=>[], 'terms'=>[], 'suggestions'=>[], 'bodySearched'=>false, 'partial'=>$partial, 'next'=>null];
		}
		$parsed = $this->parser->parse($query,$now,array_unique(array_merge(array_column($boxes,'email'),array_column($boxes,'account_name'))),array_column($boxes,'name'));
		$mode = $this->db->getDatabaseProvider();
		if ($mode === 'postgres') {
			$mode = $this->db->executeQuery("SELECT 1 FROM pg_extension WHERE extname='pg_trgm'")->fetchOne() ? 'trigram' : 'fts';
		}
		$ids = implode(',',array_keys($boxes));
		$scope = Scope::VISIBLE . " AND b.id IN ($ids) AND " . Scope::ACCESS;
		$partial = $partial || $this->coverage->partial($uid,$boxes,$scope);
		$body = ($filters['body'] ?? true) !== false;
		$fuzzy = $mode === 'trigram' && !empty($filters['fuzzy']);
		do {
			[$predicate,$params,$score,$rankParams,$terms] = (new Query($mode,$boxes,$body,$uid))->build($parsed['groups'],$filters,$now,$fuzzy);
			$rank = $sort === 'date' ? '0' : "($score + CASE WHEN m.flag_important THEN 2 ELSE 0 END + CASE WHEN m.sent_at>".(time()-2592000)." THEN 1 ELSE 0 END)";
			$sql = 'SELECT m.id,m.mailbox_id,'.$rank.' AS relevance' . Scope::SOURCE . 'JOIN *PREFIX*osm_search d ON '
				. Scope::MATCH . ' WHERE ' . $scope . ' AND d.retry_at=0 AND ' . $predicate
				. ' ORDER BY relevance DESC,m.sent_at DESC,m.id DESC LIMIT ' . (self::PAGE+1) . " OFFSET $offset";
			$rows = $this->db->executeQuery($sql,[...($sort==='date' ? [] : $rankParams),$uid,$uid,...$params])->fetchAllAssociative();
			if ($rows || $offset || $fuzzy || $mode!=='trigram' || !preg_match('/^[\pL\pN]{5,64}$/uD',trim($query))) {
				break;
			}
			$fuzzy = true;
		} while (true);
		$next = count($rows)>self::PAGE ? $offset+self::PAGE : null;
		$rows = array_slice($rows,0,self::PAGE);
		$items = $this->hydrate($uid,$rows,$boxes,$terms,$body);
		$suggestions = [];
		foreach ($items as $item) {
			foreach (array_merge($item['from'],$item['to'],$item['cc']) as $address) {
				if (!empty($address['email']) && count($suggestions)<8) {
					$suggestions[$address['email']] = true;
				}
			}
		}
		$elapsed = intdiv(hrtime(true)-$start,1000000);
		$this->metrics->record('search_duration_ms',$elapsed);
		if ($partial) {
			$this->metrics->record('search_partial');
		}
		$fields = array_column(array_merge(...$parsed['groups']), 'field');
		$bodySearched = $body && (in_array('free', $fields, true) || in_array('phrase', $fields, true));
		return ['items'=>$items,'terms'=>$terms,'chips'=>$parsed['chips'],'partial'=>$partial,'next'=>$next,'fuzzy'=>$fuzzy,'bodySearched'=>$bodySearched,
			'suggestions'=>array_keys($suggestions),'serverMs'=>$elapsed];
	}

	private function boxes(string $uid, ?array $folders): array {
		$where = '';
		if ($folders !== null) {
			if (!$folders) {
				return [[],false];
			}
			foreach ($folders as $id) {
				if (!is_int($id) || $id<1) {
					throw new \InvalidArgumentException();
				}
			}
			$where = ' AND b.id IN ('.implode(',',$folders).')';
		}
		$sql = "SELECT b.id,b.name,b.special_use,b.sync_new_token,b.sync_changed_token,b.sync_vanished_token,a.user_id,a.email,a.name AS account_name,a.protocol,
			a.sent_mailbox_id,a.archive_mailbox_id,a.drafts_mailbox_id,a.trash_mailbox_id,a.junk_mailbox_id
			FROM *PREFIX*mail_mailboxes b JOIN *PREFIX*mail_accounts a ON b.account_id=a.id WHERE
			b.selectable IS NOT FALSE AND (b.my_acls LIKE '%r%' OR (b.my_acls IS NULL AND b.shared IS NOT TRUE)) AND ".Scope::ACCESS.$where.' ORDER BY b.id';
		$boxes = [];
		$partial = false;
		$owners = [];
		foreach ($this->db->executeQuery($sql,[$uid,$uid])->iterateAssociative() as $row) {
			$owners[$row['user_id']] ??= $this->scope->allowed($row['user_id']);
			if (!$owners[$row['user_id']]) {
				$partial = true;
				continue;
			}
			if ($row['protocol']!=='imap' || !isset($row['sync_new_token'],$row['sync_changed_token'],$row['sync_vanished_token'])) {
				$partial = true;
				continue;
			}
			$row['account_name'] ??= '';
			$row['special'] = json_decode($row['special_use'] ?? '[]',true) ?: [];
			$row['role'] = strtolower($row['name']) === 'inbox' ? 'inbox' : '';
			foreach (['sent','drafts','trash','junk','archive'] as $role) {
				if ((int)$row[$role.'_mailbox_id']===(int)$row['id']) {
					$row['role']=$role;
				}
			}
			$boxes[(int)$row['id']]=$row;
		}
		return [$boxes,$partial];
	}

	private function hydrate(string $uid,array $rows,array $boxes,array $terms,bool $body): array {
		if (!$rows) {
			return [];
		}
		$list = array_map('intval',array_column($rows,'id'));
		$messages = [];
		// Message IDs were scoped by the live join. Tags belong to the viewer.
		foreach (Server::get(MessageMapper::class)->findByIds($uid,$list,'DESC') as $message) {
			$messages[$message->getId()]=$message->jsonSerialize();
		}
		// Recheck after hydration. The mailbox or delegation may have changed since ranking.
		$numbers = implode(',',$list);
		$snippets = [];
		// Transfer at most 256 characters per row, even for multi-megabyte bodies.
		$params = $body ? array_slice($terms, 0, 6) : [];
		$snippet = "''";
		if ($params) {
			$postgres = $this->db->getDatabaseProvider() === 'postgres';
			$position = $postgres ? 'strpos(d.body_txt, ?)' : 'instr(d.body_txt, ?)';
			$matches = implode(',', array_fill(0, count($params), "NULLIF($position,0)"));
			$max = $this->db->getDatabaseProvider() === 'sqlite' ? 'MAX' : 'GREATEST';
			$snippet = "substr(d.body_txt,$max(1,COALESCE($matches,1)-56),256)";
		}
		$sql = 'SELECT m.id,m.mailbox_id,'.$snippet.' AS snippet' . Scope::SOURCE
			. 'JOIN *PREFIX*osm_search d ON '.Scope::MATCH.' WHERE '.Scope::VISIBLE.' AND '.Scope::ACCESS." AND m.id IN ($numbers) AND d.retry_at=0";
		foreach ($this->db->executeQuery($sql,[...$params,$uid,$uid])->iterateAssociative() as $row) {
			$snippets[$row['id']]=$row;
		}
		$items = [];
		foreach ($rows as $row) {
			$id = $row['id'];
			$item = $messages[$id] ?? null;
			if (!$item || !isset($snippets[$id]) || (int)$snippets[$id]['mailbox_id']!==(int)$row['mailbox_id']
				|| !isset($boxes[$row['mailbox_id']]) || (int)$item['mailboxId']!==(int)$row['mailbox_id']) {
				continue;
			}
			$text = $snippets[$id]['snippet'];
			foreach ($terms as $term) {
				$pos = mb_strpos($text,(string)$term);
				if ($pos!==false) {
					$item['previewText'] = ($pos>55 ? '…' : '').mb_substr($text,max(0,$pos-55),200);
					break;
				}
			}
			$items[] = $item;
		}
		return $items;
	}
}
