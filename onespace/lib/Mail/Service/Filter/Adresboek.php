<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\Server;

/** Lezen van de adresboeken van de gebruiker en bewaren in het eigen adresboek "Automatisch bewaard". */
class Adresboek {
	private const URI = 'beeflow-automatisch';
	private const NAAM = 'Automatisch bewaard';
	private const BACKEND = 'OCA\DAV\CardDAV\CardDavBackend';

	public function __construct(
		private IDBConnection $db,
		private FilterOpslag $opslag,
	) {
	}

	/**
	 * Alle adressen uit de adresboeken van de gebruiker (eigen en met hem gedeeld), met de namen erbij.
	 *
	 * @return list<array{email: string, naam: string}>
	 */
	public function alles(string $uid): array {
		$boeken = array_map(
			static fn (array $b): int => (int)$b['id'],
			Server::get(self::BACKEND)->getAddressBooksForUser('principals/users/' . $uid),
		);
		if ($boeken === []) {
			return [];
		}
		$q = $this->db->getQueryBuilder();
		$q->select('cardid', 'name', 'value')->from('cards_properties')
			->where(
				$q->expr()->in('addressbookid', $q->createNamedParameter($boeken, IQueryBuilder::PARAM_INT_ARRAY)),
				$q->expr()->in('name', $q->createNamedParameter(['FN', 'EMAIL'], IQueryBuilder::PARAM_STR_ARRAY)),
			)->setMaxResults(100000);
		$r = $q->executeQuery();
		$naam = [];
		$email = [];
		while (($rij = $r->fetch()) !== false) {
			if ($rij['name'] === 'FN') {
				$naam[(int)$rij['cardid']] = (string)$rij['value'];
			} else {
				$email[] = [(int)$rij['cardid'], Adres::normaal((string)$rij['value'])];
			}
		}
		$r->closeCursor();
		return array_map(static fn (array $e): array => ['email' => $e[1], 'naam' => $naam[$e[0]] ?? ''], $email);
	}

	/**
	 * Bewaart een nieuw contact. Een adres waarover al eens is beslist (ook: door de gebruiker verwijderd) wordt
	 * overgeslagen.
	 *
	 * @return bool of er een contact bij kwam
	 */
	public function bewaar(string $uid, string $hash, string $email, string $naam): bool {
		if (!$this->opslag->merkContact($uid, $hash)) {
			return false;
		}
		try {
			$boek = $this->boek($uid);
			$id = strtoupper(bin2hex(random_bytes(16)));
			$kaart = new \Sabre\VObject\Component\VCard(['VERSION' => '4.0', 'UID' => $id], false);
			$kaart->add('FN', $naam);
			$kaart->add('EMAIL', $email);
			Server::get(self::BACKEND)->createCard($boek, $id . '.vcf', $kaart->serialize());
			return true;
		} catch (\Throwable $e) {
			$this->opslag->vergeetContact($uid, $hash);
			throw $e;
		}
	}

	private function boek(string $uid): int {
		$backend = Server::get(self::BACKEND);
		$principal = 'principals/users/' . $uid;
		$boek = $backend->getAddressBooksByUri($principal, self::URI);
		if ($boek === null) {
			try {
				return (int)$backend->createAddressBook($principal, self::URI, ['{DAV:}displayname' => self::NAAM]);
			} catch (\Throwable $e) {
				// Tegelijk aangemaakt door een andere taak
				$boek = $backend->getAddressBooksByUri($principal, self::URI);
				if ($boek === null) {
					throw $e;
				}
			}
		}
		return (int)$boek['id'];
	}
}
