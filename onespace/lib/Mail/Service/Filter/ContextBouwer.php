<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IUserManager;

/** Vult de Context van één gebruiker uit Mail, de adresboeken en de eigen tabellen. */
class ContextBouwer {
	public function __construct(
		private MailBrug $brug,
		private Adresboek $adresboek,
		private FilterOpslag $opslag,
		private Voorkeuren $voorkeuren,
		private IUserManager $gebruikers,
		private ITimeFactory $tijd,
	) {
	}

	public function maak(string $uid, Sleutels $sleutels): Context {
		$c = new Context();
		$nu = $this->tijd->getTime();
		$c->authserv = $this->voorkeuren->authserv();
		$c->authMaxReceived = $this->voorkeuren->authMaxReceived();
		$c->eigenAdressen = $this->brug->eigenAdressen($uid);
		$eigen = $this->gebruikers->get($uid);
		if ($eigen !== null && (string)$eigen->getEMailAddress() !== '') {
			// Het profieladres is zelf in te vullen en wordt niet gecontroleerd: het telt alleen mee als adres, niet als domein.
			$profiel = Adres::normaal($eigen->getEMailAddress());
		}
		foreach ($c->eigenAdressen as $e) {
			$d = Adres::org(Adres::domein($e));
			if ($d !== '' && !Adres::isOpenbaar($d) && !in_array($d, $c->eigenDomeinen, true)) {
				$c->eigenDomeinen[] = $d;
			}
		}
		if (isset($profiel) && !in_array($profiel, $c->eigenAdressen, true)) {
			$c->eigenAdressen[] = $profiel;
		}
		foreach ($this->adresboek->alles($uid) as $k) {
			if ($k['email'] !== '') {
				$c->contacten[$k['email']] = true;
				$c->voegNaamToe($k['naam'], $k['email']);
			}
		}
		foreach ($this->brug->eigenNamen($uid) as $naam) {
			foreach ($c->eigenAdressen as $e) {
				$c->voegNaamToe($naam, $e);
			}
		}
		$c->bekendeDomeinen = array_values(array_diff($this->brug->bekendeDomeinen($uid, $nu - 730 * 86400), $c->eigenDomeinen));

		$keuzes = [];
		foreach ($this->opslag->afzenders($uid) as $r) {
			$keuzes[(string)$r['email']] = ['spam' => $r['spam'], 'prioriteit' => $r['prioriteit']];
		}
		$c->keuze = static function (string $email) use ($keuzes): array {
			$adres = $keuzes[$email] ?? ['spam' => null, 'prioriteit' => null];
			$domein = $keuzes['@' . Adres::domein($email)] ?? ['spam' => null, 'prioriteit' => null];
			return ['spam' => $adres['spam'] ?? $domein['spam'], 'prioriteit' => $adres['prioriteit'] ?? $domein['prioriteit']];
		};
		$c->laatstGeschreven = fn (string $e): int => $this->brug->laatstGeschreven($uid, $e);
		$c->eigenBericht = fn (array $ids): bool => $this->brug->eigenBericht($uid, $ids);
		$c->eerderGezien = fn (string $e): bool => $this->brug->eerderGezien($uid, $e, $nu - 86400);
		$c->omgezet = fn (string $e): int => $this->opslag->omgezet($uid, $sleutels->adres($e));
		return $c;
	}
}
