<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCP\DB\QueryBuilder\IQueryBuilder;

trait MailBrugHistorie {
	/** @return list<string> eigen adressen: accounts en aliassen */
	public function eigenAdressen(string $uid): array {
		$uit = [];
		foreach ($this->accounts($uid) as $a) {
			$uit[] = Adres::normaal($a->getEmail());
			foreach ($this->dienst('OCA\Mail\Service\AliasesService')->findAll((int)$a->getId(), $uid) as $alias) {
				$uit[] = Adres::normaal($alias->getAlias());
			}
		}
		return array_values(array_unique(array_filter($uit)));
	}

	/** @return list<string> namen waaronder de gebruiker zelf mailt */
	public function eigenNamen(string $uid): array {
		$uit = [];
		foreach ($this->accounts($uid) as $a) {
			$uit[] = (string)$a->getName();
			foreach ($this->dienst('OCA\Mail\Service\AliasesService')->findAll((int)$a->getId(), $uid) as $alias) {
				$uit[] = (string)$alias->getName();
			}
		}
		return array_values(array_filter($uit));
	}

	/** @return list<int> map-id's van de gebruiker met deze rol */
	private function mappen(string $uid, string ...$rollen): array {
		if (!isset($this->mappen[$uid])) {
			$this->mappen[$uid] = [];
			foreach ($this->accounts($uid) as $a) {
				foreach ($this->dienst('OCA\Mail\Db\MailboxMapper')->findAll($a) as $m) {
					$this->mappen[$uid][$this->rol($a, $m)][] = (int)$m->getId();
				}
			}
		}
		return array_merge([], ...array_map(fn (string $r): array => $this->mappen[$uid][$r] ?? [], $rollen));
	}

	private function kolom(IQueryBuilder $q): array {
		$r = $q->executeQuery();
		$uit = [];
		while (($v = $r->fetchOne()) !== false) {
			$uit[] = $v;
		}
		$r->closeCursor();
		return $uit;
	}

	/** Wanneer de gebruiker dit adres voor het laatst zelf mailde (Aan of CC); 0 = nooit. */
	public function laatstGeschreven(string $uid, string $email): int {
		$mappen = $this->mappen($uid, 'verzonden');
		if ($mappen === [] || $email === '') {
			return 0;
		}
		$q = $this->db->getQueryBuilder();
		$q->selectAlias($q->func()->max('m.sent_at'), 't')->from('mail_recipients', 'r')
			->join('r', 'mail_messages', 'm', $q->expr()->eq('r.message_id', 'm.id', IQueryBuilder::PARAM_INT))
			->where(
				$q->expr()->in('m.mailbox_id', $q->createNamedParameter($mappen, IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->in('r.type', $q->createNamedParameter([self::AAN, self::CC], IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->eq($q->func()->lower('r.email'), $q->createNamedParameter($email)),
			);
		return (int)($this->kolom($q)[0] ?? 0);
	}

	/** Staat een van deze Message-ID's in een map Verzonden van de gebruiker? */
	public function eigenBericht(string $uid, array $ids): bool {
		return $this->inMappen($this->mappen($uid, 'verzonden'), $ids);
	}

	public function inOngewenst(string $uid, array $ids): bool {
		return $this->inMappen($this->mappen($uid, 'ongewenst'), $ids);
	}

	private function inMappen(array $mappen, array $ids): bool {
		if ($mappen === [] || $ids === []) {
			return false;
		}
		$q = $this->db->getQueryBuilder();
		$q->select('id')->from('mail_messages')
			->where(
				$q->expr()->in('mailbox_id', $q->createNamedParameter($mappen, IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->in('message_id', $q->createNamedParameter($ids, IQueryBuilder::PARAM_STR_ARRAY)),
			)->setMaxResults(1);
		return $this->kolom($q) !== [];
	}

	public function eerderGezien(string $uid, string $email, int $voor): bool {
		$mappen = $this->mappen($uid, 'inbox', 'gewoon', 'archief');
		if ($mappen === [] || $email === '') {
			return false;
		}
		$q = $this->db->getQueryBuilder();
		$q->select('m.id')->from('mail_recipients', 'r')
			->join('r', 'mail_messages', 'm', $q->expr()->eq('r.message_id', 'm.id', IQueryBuilder::PARAM_INT))
			->where(
				$q->expr()->in('m.mailbox_id', $q->createNamedParameter($mappen, IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->eq('r.type', $q->createNamedParameter(self::VAN, IQueryBuilder::PARAM_INT)),
				$q->expr()->eq($q->func()->lower('r.email'), $q->createNamedParameter($email)),
				$q->expr()->lt('m.sent_at', $q->createNamedParameter($voor, IQueryBuilder::PARAM_INT)),
			)->setMaxResults(1);
		return $this->kolom($q) !== [];
	}

	/** @return list<string> registreerbare domeinen van mensen die de gebruiker zelf mailde */
	public function bekendeDomeinen(string $uid, int $sinds): array {
		$mappen = $this->mappen($uid, 'verzonden');
		if ($mappen === []) {
			return [];
		}
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct('r.email')->from('mail_recipients', 'r')
			->join('r', 'mail_messages', 'm', $q->expr()->eq('r.message_id', 'm.id', IQueryBuilder::PARAM_INT))
			->where(
				$q->expr()->in('m.mailbox_id', $q->createNamedParameter($mappen, IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->in('r.type', $q->createNamedParameter([self::AAN, self::CC], IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->gt('m.sent_at', $q->createNamedParameter($sinds, IQueryBuilder::PARAM_INT)),
			)->setMaxResults(5000);
		$uit = [];
		foreach ($this->kolom($q) as $email) {
			$d = Adres::domein(Adres::normaal((string)$email));
			if ($d !== '' && !Adres::isOpenbaar($d)) {
				$uit[Adres::org($d)] = true;
			}
		}
		return array_map('strval', array_keys($uit));
	}

	/**
	 * Staat het Prioriteit-label nu aan? Alleen voor berichten van de gebruiker zelf.
	 *
	 * @return array<int, bool>
	 */
	public function labelStand(string $uid, array $ids): array {
		if ($ids === []) {
			return [];
		}
		$q = $this->db->getQueryBuilder();
		$q->select('m.id', 'm.flag_important')->from('mail_messages', 'm')
			->join('m', 'mail_mailboxes', 'mb', $q->expr()->eq('m.mailbox_id', 'mb.id', IQueryBuilder::PARAM_INT))
			->join('mb', 'mail_accounts', 'a', $q->expr()->eq('mb.account_id', 'a.id', IQueryBuilder::PARAM_INT))
			->where(
				$q->expr()->eq('a.user_id', $q->createNamedParameter($uid)),
				$q->expr()->in('m.id', $q->createNamedParameter($ids, IQueryBuilder::PARAM_INT_ARRAY)),
			);
		$r = $q->executeQuery();
		$uit = [];
		while (($rij = $r->fetch()) !== false) {
			$uit[(int)$rij['id']] = (bool)$rij['flag_important'];
		}
		$r->closeCursor();
		return $uit;
	}
}
