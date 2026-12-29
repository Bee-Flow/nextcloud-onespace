<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Wat we van de gebruiker weten: zijn adressen, contacten, collega's en met wie hij mailt. Wordt per taak
 * één keer gevuld (ContextBouwer), met losse vragen voor het bericht dat aan de beurt is.
 */
class Context {
	/** @var list<string> */
	public array $eigenAdressen = [];
	/** @var list<string> registreerbare domeinen van de eigen adressen, zonder openbare maildiensten */
	public array $eigenDomeinen = [];
	/** @var array<string, true> */
	public array $contacten = [];
	/** @var array<string, array<string, true>> naamsleutel => bekende adressen van die persoon */
	public array $namen = [];
	/** @var list<string> registreerbare domeinen van mensen die de gebruiker zelf mailde, zonder openbare maildiensten */
	public array $bekendeDomeinen = [];
	/** @var list<string> */
	public array $authserv = ['*.mailbox.org'];
	public int $authMaxReceived = -1;

	/** @var callable(string): int wanneer de gebruiker dit adres voor het laatst mailde (0 = nooit) */
	public $laatstGeschreven;
	/** @var callable(list<string>): bool is een van deze Message-ID's door de gebruiker zelf verstuurd */
	public $eigenBericht;
	/** @var callable(string): bool eerder mail van dit adres gehad (buiten Ongewenst, ouder dan een dag) */
	public $eerderGezien;
	/** @var callable(string): array{spam: ?string, prioriteit: ?string} vaste keuze van de gebruiker */
	public $keuze;
	/** @var callable(string): int handmatige omzettingen: > 0 vaker naar Prioriteit, < 0 vaker naar Overige */
	public $omgezet;

	public function __construct() {
		$this->laatstGeschreven = static fn (string $a): int => 0;
		$this->eigenBericht = static fn (array $ids): bool => false;
		$this->eerderGezien = static fn (string $a): bool => false;
		$this->keuze = static fn (string $a): array => ['spam' => null, 'prioriteit' => null];
		$this->omgezet = static fn (string $a): int => 0;
	}

	public function voegNaamToe(string $naam, string $email): void {
		$sleutel = Adres::naamSleutel($naam);
		// Alleen volledige namen: "Info", "Jan" of "Support" zegt te weinig.
		if (str_contains($sleutel, ' ') && mb_strlen($sleutel) >= 7) {
			$this->namen[$sleutel][Adres::normaal($email)] = true;
		}
	}

	public function isEigen(string $email): bool {
		return in_array($email, $this->eigenAdressen, true);
	}

	public function isCollega(string $email): bool {
		return !$this->isEigen($email) && in_array(Adres::org(Adres::domein($email)), $this->eigenDomeinen, true);
	}
}
