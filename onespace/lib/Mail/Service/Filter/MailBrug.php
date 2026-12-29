<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Service\MailCompatibility;
use OCA\OneSpace\Mail\Service\Search\Metrics;
use OCA\Mail\Account;
use OCA\Mail\Contracts\IMailManager;
use OCA\Mail\Db\Mailbox;
use OCA\Mail\Db\Message;
use OCA\Mail\Db\MessageMapper;
use OCA\Mail\Service\MailManager;
use OCP\App\IAppManager;
use OCP\IDBConnection;
use OCP\Server;

/**
 * De enige plek die de interne API en tabellen van de Mail-app aanraakt. Verandert daar
 * iets, dan gooit een methode hier een fout en doet het filter niets; de aanroepers vangen dat op.
 */
class MailBrug {
	use MailBrugLezen;
	use MailBrugHistorie;

	public const LABEL = '$label1';
	private const VAN = 0;
	private const AAN = 1;
	private const CC = 2;

	private const NODIG = [
		'OCA\Mail\Db\MessageMapper' => ['findByMailboxAndIds', 'findByUserId', 'findByMessageId'],
		'OCA\Mail\Db\MailboxMapper' => ['findByUid', 'findAll'],
		'OCA\Mail\Db\TagMapper' => ['getTagByImapLabel', 'getAllTagsForMessages'],
		'OCA\Mail\Service\AccountService' => ['find', 'findByUserId'],
		'OCA\Mail\Service\AliasesService' => ['findAll'],
		'OCA\Mail\IMAP\IMAPClientFactory' => ['getClient'],
	];

	/** @var array<string, list<Account>> */
	private array $accounts = [];
	/** @var array<string, array<string, list<int>>> */
	private array $mappen = [];

	public function __construct(
		private IDBConnection $db,
		private IAppManager $apps,
		private ?Metrics $metrics = null,
	) {
	}

	/** Bestaat alles wat we nodig hebben nog? Zo niet, dan doen de filters niets. */
	public function beschikbaar(): bool {
		$versie = $this->apps->getAppVersion('mail');
		if (!MailCompatibility::supports($versie)) {
			return false;
		}
		$beheer = MailCompatibility::isMail6($versie)
			? [MailManager::class => ['moveMessage', 'flagMessages', 'tagMessages'],
				\OCA\Mail\IMAP\MessageMapper::class => ['getFullText']]
			: [IMailManager::class => ['moveMessage', 'flagMessage', 'tagMessage', 'getSource']];
		foreach (self::NODIG + $beheer as $klasse => $methodes) {
			if (!class_exists($klasse) && !interface_exists($klasse)) {
				return false;
			}
			foreach ($methodes as $m) {
				if (!method_exists($klasse, $m)) {
					return false;
				}
			}
		}
		return true;
	}

	private function dienst(string $klasse): object {
		return Server::get($klasse);
	}

	private function mail6(): bool {
		return MailCompatibility::isMail6($this->apps->getAppVersion('mail'));
	}

	/** Het account, alleen als het van deze gebruiker zelf is (gedelegeerde accounts tellen niet). */
	public function account(string $uid, int $id): ?Account {
		foreach ($this->accounts($uid) as $a) {
			if ((int)$a->getId() === $id) {
				return $a;
			}
		}
		return null;
	}

	/** @return list<Account> */
	public function accounts(string $uid): array {
		if (!isset($this->accounts[$uid])) {
			$alle = $this->dienst('OCA\Mail\Service\AccountService')->findByUserId($uid);
			$this->accounts[$uid] = array_values(array_filter($alle, static fn ($a): bool => $a->getUserId() === $uid));
		}
		return $this->accounts[$uid];
	}

	public function map(string $uid, int $accountId, int $mailboxId): ?Mailbox {
		try {
			$m = $this->dienst('OCA\Mail\Db\MailboxMapper')->findByUid($mailboxId, $uid);
		} catch (\OCP\AppFramework\Db\DoesNotExistException) {
			return null;
		}
		return (int)$m->getAccountId() === $accountId ? $m : null;
	}

	/** @return list<Message> de berichten die nog in deze map van deze gebruiker staan */
	public function berichten(string $uid, Mailbox $map, array $ids): array {
		$mapper = $this->dienst(MessageMapper::class);
		return array_values($this->mail6()
			? $mapper->findByMailboxAndIds($map, $uid, $ids, true)
			: $mapper->findByMailboxAndIds($map, $uid, $ids));
	}

	/** Eén bericht, alleen als het van deze gebruiker is. */
	public function bericht(string $uid, int $id): ?Message {
		try {
			return $this->dienst('OCA\Mail\Db\MessageMapper')->findByUserId($uid, $id);
		} catch (\OCP\AppFramework\Db\DoesNotExistException) {
			return null;
		}
	}

	/** Rol van een map: 'inbox', 'verzonden', 'ongewenst', 'overslaan' of 'gewoon'. */
	public function rol(Account $account, Mailbox $map): string {
		$ma = $account->getMailAccount();
		$id = (int)$map->getId();
		if ($map->isShared() === true || ($this->mail6() && $ma->isJmap())) {
			return 'overslaan';
		}
		if ($ma->getSentMailboxId() === $id || $map->isSpecialUse('sent')) {
			return 'verzonden';
		}
		if ($ma->getJunkMailboxId() === $id || $map->isSpecialUse('junk')) {
			return 'ongewenst';
		}
		foreach ([$ma->getDraftsMailboxId(), $ma->getTrashMailboxId(), $ma->getSnoozeMailboxId()] as $x) {
			if ($x === $id) {
				return 'overslaan';
			}
		}
		foreach (['drafts', 'trash', 'all', 'flagged'] as $s) {
			if ($map->isSpecialUse($s)) {
				return 'overslaan';
			}
		}
		if ($map->isInbox()) {
			return 'inbox';
		}
		// Nooit zelf gearchiveerde of weggelegde mail opnieuw beoordelen
		return $ma->getArchiveMailboxId() === $id || $map->isSpecialUse('archive') ? 'archief' : 'gewoon';
	}

	/** De gekozen Ongewenst-map van het account, of null: dan wordt er niets verplaatst. */
	public function ongewenst(string $uid, Account $account): ?Mailbox {
		$id = $account->getMailAccount()->getJunkMailboxId();
		return $id === null ? null : $this->map($uid, (int)$account->getId(), (int)$id);
	}

	/** Zonder de Horde-cache: de taak wil de werkelijke stand, niet wat een eerder proces onthield. */
	public function client(Account $account): \Horde_Imap_Client_Socket {
		if ($this->mail6() && $account->getMailAccount()->isJmap()) {
			throw new \LogicException('Mail filters require an IMAP account');
		}
		return $this->dienst('OCA\Mail\IMAP\IMAPClientFactory')->getClient($account, false);
	}

	/**
	 * Haalt kopregels en tekstdelen op (zonder bijlagen en zonder op gelezen te zetten). Null als het bericht er niet
	 * meer is, of als er op dit nummer iets anders staat dan Mail denkt.
	 *
	 * @return ?array{bericht: Bericht, vlaggen: list<string>, omvang: int}
	 */
	public function lees(\Horde_Imap_Client_Socket $client, Mailbox $map, Message $m): ?array {
		$q = new \Horde_Imap_Client_Fetch_Query();
		$q->structure();
		$q->flags();
		$q->imapDate();
		$q->size();
		$q->headerText(['peek' => true]);
		$ids = new \Horde_Imap_Client_Ids([(int)$m->getUid()]);
		$data = self::haal($client, $map, $q, $ids);
		if ($data === null) {
			return null;
		}
		if (abs($data->getImapDate()->getTimestamp() - (int)$m->getSentAt()) > 1) {
			return null;
		}
		$structuur = $data->getStructure();
		$kop = (string)$data->getHeaderText();
		$haal = function (string $id, $deel) use ($client, $map, $ids, $kop): string {
			$q = new \Horde_Imap_Client_Fetch_Query();
			$q->bodyPart($id, ['peek' => true, 'start' => 0, 'length' => (int)(BerichtLezer::MAX_TEKST * 1.4)]);
			$q->mimeHeader($id, ['peek' => true]);
			$d = self::haal($client, $map, $q, $ids);
			if ($d === null) {
				// Niet met een half gelezen bericht verder oordelen
				throw new \RuntimeException('deel niet gelezen');
			}
			$ruw = (string)$d->getBodyPart($id);
			$mk = (string)$d->getMimeHeader($id);
			$codering = preg_match('/^content-transfer-encoding:\s*"?([a-z0-9-]+)/mi', $mk !== '' ? $mk : $kop, $r) ? strtolower($r[1]) : '';
			return match ($codering) {
				'base64' => (string)base64_decode((string)preg_replace('/[^A-Za-z0-9+\/]/', '', $ruw)),
				'quoted-printable' => quoted_printable_decode($ruw),
				default => $ruw,
			};
		};
		$b = BerichtLezer::lees($kop, $structuur, $haal);
		if (Sleutels::volgbaar($m->getMessageId()) && !str_contains($b->kop1('message-id'), trim((string)$m->getMessageId(), '<> '))) {
			return null;
		}
		return ['bericht' => $b, 'vlaggen' => array_map('strtolower', $data->getFlags()), 'omvang' => (int)$data->getSize()];
	}

	/**
	 * Komt er tussendoor een vlagwijziging van een andere verbinding binnen, dan geeft Horde soms niets terug terwijl
	 * het bericht er is. Nog één keer vragen.
	 */
	private static function haal(\Horde_Imap_Client_Socket $client, Mailbox $map, \Horde_Imap_Client_Fetch_Query $q, \Horde_Imap_Client_Ids $ids): ?\Horde_Imap_Client_Data_Fetch {
		$uid = $ids->ids[0];
		return $client->fetch($map->getName(), $q, ['ids' => $ids])[$uid] ?? $client->fetch($map->getName(), $q, ['ids' => $ids])[$uid] ?? null;
	}

	/** De ruwe mail, zonder op gelezen te zetten. */
	public function ruw(\Horde_Imap_Client_Socket $client, Account $account, Mailbox $map, Message $m): ?string {
		if ($this->mail6()) {
			$mapper = $this->dienst(\OCA\Mail\IMAP\MessageMapper::class);
			return $mapper->getFullText($client, $map->getName(), (int)$m->getUid(), $account->getUserId(), false)
				?? $mapper->getFullText($client, $map->getName(), (int)$m->getUid(), $account->getUserId(), false);
		}
		$beheer = $this->dienst(IMailManager::class);
		return $beheer->getSource($client, $account, $map->getName(), (int)$m->getUid())
			?? $beheer->getSource($client, $account, $map->getName(), (int)$m->getUid());
	}

	/** De ruwe mail van een bericht dat we eerder zagen, mits het nog precies dat bericht is en niet te groot. */
	public function ruwVanBericht(string $uid, int $id, string $sleutel, Sleutels $sleutels): ?string {
		$m = $this->bericht($uid, $id);
		foreach ($m === null ? [] : $this->accounts($uid) as $account) {
			$map = $this->map($uid, (int)$account->getId(), (int)$m->getMailboxId());
			if ($map === null || $sleutels->bericht((int)$account->getId(), (string)$m->getMessageId(), (int)$m->getSentAt()) !== $sleutel) {
				continue;
			}
			$client = $this->client($account);
			try {
				$gelezen = $this->lees($client, $map, $m);
				return $gelezen === null || $gelezen['omvang'] > RspamdClient::MAX_BERICHT ? null : $this->ruw($client, $account, $map, $m);
			} finally {
				$client->logout();
			}
		}
		return null;
	}

	/** Verplaatst één bericht binnen hetzelfde account. Gooit een fout als het niet lukt. */
	public function verplaats(Account $account, Mailbox $van, Message $m, Mailbox $naar): void {
		if ($this->mail6()) {
			$this->dienst(MailManager::class)->moveMessage($account, $van, $m, $account, $naar);
			return;
		}
		$this->dienst(IMailManager::class)->moveMessage($account, $van->getName(), (int)$m->getUid(), $account, $naar->getName());
	}

	public function heeftLabel(Message $m): bool {
		foreach ($m->getTags() as $t) {
			if ($t->getImapLabel() === self::LABEL) {
				return true;
			}
		}
		return false;
	}

	/** Alleen voor het verse Message-object uit NewMessagesSynchronized. */
	public function hadLabelBijBinnenkomst(Message $m, string $uid): bool {
		if (!$this->mail6()) {
			return $this->heeftLabel($m);
		}
		// Mail 6 vult tags uit IMAP met de gebruikers-ID. Zijn classifier
		// voegt op hetzelfde object een tag zonder gebruikers-ID toe.
		foreach ($m->getTags() as $tag) {
			if ($tag->getImapLabel() === self::LABEL && $tag->getUserId() === $uid) {
				return true;
			}
		}
		return false;
	}

	/** Zet of haalt het label van de Prioriteit-tab, op dezelfde manier als de classificatie van Mail. */
	public function zetLabel(string $uid, Account $account, Mailbox $map, Message $m, bool $aan): void {
		$label = $this->dienst('OCA\Mail\Db\TagMapper')->getTagByImapLabel(self::LABEL, $uid);
		if ($this->mail6()) {
			$beheer = $this->dienst(MailManager::class);
			$beheer->flagMessages($account, $map, self::LABEL, $aan, $m);
			if ($this->heeftLabel($m) !== $aan) {
				$beheer->tagMessages($account, $map, $label, $aan, $m);
			}
			return;
		}
		$beheer = $this->dienst(IMailManager::class);
		$beheer->flagMessage($account, $map->getName(), (int)$m->getUid(), self::LABEL, $aan);
		if ($this->heeftLabel($m) !== $aan) {
			$beheer->tagMessage($account, $map->getName(), $m, $label, $aan);
		}
	}
}
