<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Search;

use OCA\Mail\Db\Mailbox;
use OCA\Mail\Db\MailboxMapper;
use OCA\Mail\Db\Message;
use OCA\Mail\Db\MessageMapper;
use OCA\Mail\Protocol\ProtocolFactory;
use OCA\Mail\Service\AccountService;
use OCA\Mail\Service\MailManager;
use OCA\Mail\Service\SmimeService;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;
use OCP\Server;

final class Indexer {
	use IndexOpslag;

	private const LOCK = 'onespace/mail/search-index';
	private const APP = 'onespace';
	private const WINDOW = 512;
	private const BATCH_SIZE = 24;
	private const MAILBOX_CHUNK = 8;
	private const MAX_BODY_BYTES = 8000000;
	private const PROMPT_SIZE = 12;
	private const RECOVERY_INTERVAL = 300;
	private const MAX_RETRY_LEVEL = 6;
	private const COLUMNS = 'SELECT m.id,m.mailbox_id,m.uid,m.message_id,a.id AS account_id,a.user_id,d.attempts';
	private const UNLOCKED = ' (b.sync_new_lock IS NULL OR b.sync_new_lock<=?)
		AND (b.sync_changed_lock IS NULL OR b.sync_changed_lock<=?)
		AND (b.sync_vanished_lock IS NULL OR b.sync_vanished_lock<=?) ';
	private bool $backfillWork = false;

	public function __construct(
		private IDBConnection $db,
		private Scope $scope,
		private Metrics $metrics,
		private ILockingProvider $locks,
		private IConfig $config,
	) {
	}

	public function batch(int $limit = self::BATCH_SIZE): int {
		$this->backfillWork = false;
		return $this->withLock(function () use ($limit): int {
			$now = time();
			$this->purgeStale($now);
			return $this->process($this->pending(max(1, min(self::BATCH_SIZE, $limit)), $now));
		});
	}

	public function hasBackfillWork(): bool {
		return $this->backfillWork;
	}

	public function batchMailbox(int $mailboxId): int {
		if ($mailboxId < 1) {
			return 0;
		}
		return $this->withLock(function () use ($mailboxId): int {
			return $this->process($this->candidates('b.id=?', [$mailboxId], 'DESC', self::PROMPT_SIZE, time(), true));
		});
	}

	private function withLock(callable $work): int {
		if (!$this->scope->configured()) {
			return 0;
		}
		try {
			$this->locks->acquireLock(self::LOCK, ILockingProvider::LOCK_EXCLUSIVE);
		} catch (LockedException) {
			return 0;
		}
		try {
			return $work();
		} finally {
			$this->locks->releaseLock(self::LOCK, ILockingProvider::LOCK_EXCLUSIVE);
		}
	}

	private function process(array $rows): int {
		$groups = [];
		$allowed = [];
		foreach ($rows as $row) {
			$owner = $row['user_id'];
			$allowed[$owner] ??= $this->scope->allowed($owner);
			if ($allowed[$owner]) {
				$groups[$row['mailbox_id']][$row['id']] = $row;
			} elseif ((int)$row['attempts'] > 0) {
				// Ineligible accounts must not monopolize the due-retry window.
				$this->db->executeStatement('UPDATE *PREFIX*osm_search SET retry_at=?
					WHERE message_id=? AND owner_uid=? AND retry_at>0 AND retry_at<=?',
					[time() + random_int(900, 1800), $row['id'], $owner, time()]);
			}
		}
		foreach ($groups as $group) {
			foreach (array_chunk($group, self::MAILBOX_CHUNK, true) as $chunk) {
				$this->fetch($chunk);
			}
		}
		return count($rows);
	}

	private function pending(int $limit, int $now): array {
		$state = $this->config->getAppValue(self::APP, 'index_high', '');
		$high = $state === '' ? (int)$this->db->executeQuery('SELECT MAX(id) FROM *PREFIX*mail_messages')->fetchOne() : (int)$state;
		if ($state === '') {
			$this->config->setAppValue(self::APP, 'index_high', (string)$high);
		}
		// Serve due retries by their own index so they cannot wait for an old Mail
		// ID window, or starve incoming/initial backfill work after a large outage.
		$retries = $limit > 1 ? $this->retries(intdiv($limit + 3, 4), $now) : [];
		$limit -= count($retries);
		$newIds = $this->db->executeQuery('SELECT id FROM *PREFIX*mail_messages WHERE id>? ORDER BY id ASC LIMIT ' . self::WINDOW,
			[$high])->fetchFirstColumn();
		$rows = [];
		if ($newIds) {
			$top = (int)end($newIds);
			$rows = $this->candidates('m.id>? AND m.id<=?', [$high, $top], 'ASC', $limit, $now);
			$this->backfillWork = count($newIds) === self::WINDOW || count($rows) === $limit;
			$high = count($rows) === $limit ? (int)end($rows)['id'] : $top;
			$this->config->setAppValue(self::APP, 'index_high', (string)$high);
			if (count($rows) === $limit) {
				return array_merge($rows, $retries);
			}
		}
		if (!$rows && $limit === 1 && !$retries) {
			$retries = $this->retries(1, $now);
			if ($retries) {
				return $retries;
			}
		}

		// Recover interrupted batches, moved messages, expired leases and older gaps.
		// Bound the scan by Mail IDs even when no candidates are left in this range.
		$before = (int)$this->config->getAppValue(self::APP, 'index_before', '0');
		$after = (int)$this->config->getAppValue(self::APP, 'index_recover_at', '0');
		if ($before === 0 && $now < $after) {
			return array_merge($rows, $retries);
		}
		$before = $before ?: $high + 1;
		if ($rows) {
			$before = min($before, (int)$rows[0]['id']);
		}
		$olderIds = $this->db->executeQuery('SELECT id FROM *PREFIX*mail_messages WHERE id<? ORDER BY id DESC LIMIT ' . self::WINDOW,
			[$before])->fetchFirstColumn();
		if (!$olderIds) {
			$this->config->setAppValue(self::APP, 'index_before', '0');
			$this->config->setAppValue(self::APP, 'index_recover_at', (string)($now + self::RECOVERY_INTERVAL));
			return array_merge($rows, $retries);
		}
		$bottom = (int)end($olderIds);
		$space = $limit - count($rows);
		$older = $this->candidates('m.id<? AND m.id>=?', [$before, $bottom], 'DESC', $space, $now);
		$this->backfillWork = $this->backfillWork || count($olderIds) === self::WINDOW || count($older) === $space;
		$this->config->setAppValue(self::APP, 'index_before', (string)(count($older) === $space ? end($older)['id'] : $bottom));
		return array_merge($rows, $retries, $older);
	}

	private function candidates(string $where, array $params, string $direction, int $limit, int $now, bool $includeRetries = false): array {
		$cutoff = $now - Mailbox::LOCK_TIMEOUT;
		$pending = $includeRetries ? '(d.message_id IS NULL OR (d.retry_at>0 AND d.retry_at<=?))' : 'd.message_id IS NULL';
		$sql = self::COLUMNS . Scope::SOURCE . 'LEFT JOIN *PREFIX*osm_search d ON ' . Scope::MATCH
			. ' WHERE ' . Scope::VISIBLE . ' AND ' . self::UNLOCKED
			. " AND $pending AND ($where) ORDER BY m.id $direction LIMIT $limit";
		return $this->db->executeQuery($sql, [$cutoff, $cutoff, $cutoff, ...($includeRetries ? [$now] : []), ...$params])->fetchAllAssociative();
	}

	private function retries(int $limit, int $now): array {
		$cutoff = $now - Mailbox::LOCK_TIMEOUT;
		$sql = self::COLUMNS . Scope::SOURCE . 'JOIN *PREFIX*osm_search d ON ' . Scope::MATCH
			. ' WHERE ' . Scope::VISIBLE . ' AND ' . self::UNLOCKED
			. " AND d.retry_at>0 AND d.retry_at<=? ORDER BY d.retry_at,d.message_id LIMIT $limit";
		return $this->db->executeQuery($sql, [$cutoff, $cutoff, $cutoff, $now])->fetchAllAssociative();
	}

	private function fetch(array $rows): void {
		$first = reset($rows);
		$owner = $first['user_id'];
		$accountId = (int)$first['account_id'];
		$boxId = (int)$first['mailbox_id'];
		try {
			$account = Server::get(AccountService::class)->find($owner, $accountId);
			$box = Server::get(MailboxMapper::class)->findByUid($boxId, $owner);
			if (!$box->isCached() || $box->hasLocks(time()) || (int)$box->getAccountId() !== $accountId) {
				return;
			}
			$messages = Server::get(MessageMapper::class)->findByMailboxAndIds($box, $owner, array_keys($rows));
			if (!$messages) {
				return;
			}
			$this->metrics->record('index_requests');
			$client = Server::get(ProtocolFactory::class)->imapClient($account);
			// Horde criteria=0 verifies UIDVALIDITY only, without asking for
			// changed messages. This is essential for generated Message-IDs.
			$client->sync($box->getName(), $box->getSyncNewToken(), ['criteria' => 0]);
			$sizes = $this->preflight($client, $box->getName(), $messages);
			$plain = [];
			$bytes = 0;
			foreach ($messages as $local) {
				$size = $sizes[$local->getUid()] ?? null;
				if ($size === null) {
					continue;
				}
				if ($size < 0 || $size > self::MAX_BODY_BYTES) {
					$this->save($rows[$local->getId()], -1, []);
					unset($rows[$local->getId()]);
					$this->metrics->record('index_skipped');
					continue;
				}
				if ($plain && $bytes + $size > self::MAX_BODY_BYTES) {
					$this->load($account, $box, $plain, $rows);
					$plain = [];
					$bytes = 0;
				}
				$bytes += $size;
				$plain[] = $local;
			}
			if ($plain) {
				$this->load($account, $box, $plain, $rows);
			}
		} catch (\Throwable) {
			$this->metrics->record('imap_errors');
		}
		foreach ($rows as $row) {
			$level = min(self::MAX_RETRY_LEVEL, (int)$row['attempts'] + 1);
			// Keep recovering from an outage while limiting repeat calls for a stubborn message.
			$delay = $level === self::MAX_RETRY_LEVEL ? 86400 : 15 * (2 ** $level);
			$this->save($row, time() + random_int(intdiv($delay, 2), $delay), []);
			$this->metrics->record('index_failed');
		}
	}

	private function load(\OCA\Mail\Account $account, Mailbox $box, array $plain, array &$rows): void {
		$remote = Server::get(MailManager::class)->getImapMessages($account, $box, true, ...$plain);
		$byUid = [];
		foreach ($remote as $message) {
			$byUid[$message->getUid()] = $message;
		}
		foreach ($plain as $local) {
			$row = $rows[$local->getId()];
			$message = $byUid[$row['uid']] ?? null;
			if (!$message) {
				continue;
			}
			$identity = new Message();
			$identity->setMessageId($message->getMessageId());
			$remoteId = $identity->getMessageId();
			$generated = $remoteId === null && str_contains((string)$row['message_id'], '.nextcloud-mail-generated.');
			if (!$generated && $remoteId !== $row['message_id']) {
				continue;
			}
			$skip = $message->isEncrypted() || $message->isPgpMimeEncrypted() || str_contains($message->getPlainBody(), '-----BEGIN PGP MESSAGE-----');
			$data = $skip ? [] : $message->getFullMessage((int)$row['id']);
			$body = html_entity_decode(strip_tags(preg_replace('/<[^>]*>/', ' ', ($data['body'] ?? '') . ' ' . ($data['signature'] ?? ''))), ENT_QUOTES | ENT_HTML5);
			if (str_contains($body, '-----BEGIN PGP MESSAGE-----') || strlen($body) > self::MAX_BODY_BYTES) {
				$skip = true;
			}
			$files = [];
			foreach (array_merge($data['attachments'] ?? [], $data['inlineAttachments'] ?? []) as $file) {
				$files[] = ($file['fileName'] ?? '') . ' ' . ($file['mime'] ?? '');
			}
			$this->save($row, $skip ? -1 : 0, $skip ? [] : [
				$this->addresses($data['from']), $this->addresses($data['to']), $this->addresses($data['cc']),
				$data['subject'], implode(' ', $files), $body,
			]);
			unset($rows[$row['id']]);
			$this->metrics->record($skip ? 'index_skipped' : 'index_fetched');
		}
	}

	/**
	 * @param list<Message> $messages
	 * @return array<int,int> UID to estimated bytes to load, -1 for encrypted content
	 */
	private function preflight(\Horde_Imap_Client_Socket $client, string $mailbox, array $messages): array {
		$query = new \Horde_Imap_Client_Fetch_Query();
		$query->structure();
		$query->size();
		$smime = Server::get(SmimeService::class);
		$smime->addEncryptionCheckQueries($query);
		$uids = array_map(static fn (Message $m): int => $m->getUid(), $messages);
		$found = [];
		foreach ($client->fetch($mailbox, $query, ['ids' => new \Horde_Imap_Client_Ids($uids)]) as $uid => $data) {
			$structure = $data->getStructure();
			if ($structure instanceof \Horde_Mime_Part) {
				if ($smime->isEncrypted($data) || $structure->getType() === 'multipart/encrypted') {
					$found[$uid] = -1;
					continue;
				}
				// Mail fetches complete signed messages for verification. Plain
				// files in ordinary multipart mail are indexed by name only.
				$total = (int)$data->getSize();
				$signed = $structure->getType() === 'multipart/signed'
					|| $structure->getContentTypeParameter('smime-type') === 'signed-data';
				$found[$uid] = $signed ? $total : $this->bodyBytes($structure, $total);
			}
		}
		return $found;
	}

	private function bodyBytes(\Horde_Mime_Part $part, int $total): int {
		if ($part->getType() !== 'text/calendar' && ($part->isAttachment() || $part->getType() === 'message/rfc822')) {
			return 0;
		}
		$children = $part->getParts();
		if (!$children) {
			return (int)$part->getBytes() ?: $total;
		}
		$size = 0;
		foreach ($children as $child) {
			$size += $this->bodyBytes($child, $total);
		}
		return $size;
	}

	private function addresses(mixed $addresses): string {
		$list = [];
		foreach ($addresses as $address) {
			$entry = $address instanceof \JsonSerializable ? $address->jsonSerialize() : (array)$address;
			$list[] = ($entry['label'] ?? '') . ' ' . ($entry['email'] ?? '');
		}
		return implode(' ', $list);
	}
}
