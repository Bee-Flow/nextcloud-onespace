<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Eén ontvangen of verzonden bericht, ontdaan van alles wat met IMAP of de Mail-app te maken heeft.
 * De filters werken alleen hierop, zodat ze zonder mailserver te testen zijn.
 */
class Bericht {
	/** @var list<array{0: string, 1: string}> kopregels van boven naar beneden: [naam in kleine letters, waarde] */
	public array $kop = [];
	/** @var list<array{email: string, naam: string}> */
	public array $van = [];
	/** @var list<array{email: string, naam: string}> */
	public array $aan = [];
	/** @var list<array{email: string, naam: string}> */
	public array $cc = [];
	/** @var list<array{email: string, naam: string}> */
	public array $bcc = [];
	/** @var list<array{email: string, naam: string}> */
	public array $antwoordAan = [];
	public string $onderwerp = '';
	public string $tekst = '';
	public string $html = '';
	/** @var list<array{href: string, tekst: string}> */
	public array $links = [];
	/** @var list<array{naam: string, type: string}> */
	public array $bijlagen = [];
	public string $kalenderMethode = '';
	public string $kalender = '';
	public ?int $datum = null;
	public bool $versleuteld = false;

	/** @return list<string> alle waarden van een kopregel, bovenste eerst */
	public function kopAlle(string $naam): array {
		$uit = [];
		foreach ($this->kop as [$n, $w]) {
			if ($n === $naam) {
				$uit[] = $w;
			}
		}
		return $uit;
	}

	public function kop1(string $naam): string {
		return $this->kopAlle($naam)[0] ?? '';
	}

	public function vanEmail(): string {
		return $this->van[0]['email'] ?? '';
	}

	public function vanNaam(): string {
		return $this->van[0]['naam'] ?? '';
	}

	public function vanDomein(): string {
		return Adres::domein($this->vanEmail());
	}

	/** Nieuwsbrief, lijst, robot of andere verzending in het groot. */
	public function isBulk(): bool {
		return $this->kop1('list-unsubscribe') !== '' || $this->isLijst()
			|| (bool)preg_match('/^\s*(bulk|list|junk)/i', $this->kop1('precedence'))
			|| $this->isAutomatisch();
	}

	public function isLijst(): bool {
		return $this->kop1('list-id') !== '' || $this->kop1('list-post') !== '' || $this->kop1('mailing-list') !== '';
	}

	public function isAutomatisch(): bool {
		$a = strtolower(trim($this->kop1('auto-submitted')));
		return ($a !== '' && !str_starts_with($a, 'no')) || $this->kop1('x-autoreply') !== '' || $this->kop1('x-autorespond') !== ''
			|| preg_match('/^\s*(bulk|list|junk|auto_reply)/i', $this->kop1('precedence')) === 1
			|| ($this->kop1('x-auto-response-suppress') !== '' && preg_match('/^(automatisch antwoord|automatic reply|out of office|afwezig)/iu', $this->onderwerp) === 1);
	}

	public function isDoorgestuurd(): bool {
		return $this->kop1('resent-from') !== '' || $this->kop1('x-forwarded-for') !== '' || $this->kop1('x-forwarded-to') !== ''
			|| $this->kop1('arc-seal') !== '' || $this->kop1('x-google-smtp-source') !== '' || $this->isLijst();
	}

	public function isUitnodiging(): bool {
		return in_array($this->kalenderMethode, ['REQUEST', 'CANCEL', 'REPLY', 'COUNTER'], true);
	}

	/** @return list<string> Message-ID's uit In-Reply-To en References, met punthaken */
	public function verwijst(): array {
		preg_match_all('/<[^<>\s]{3,998}>/', $this->kop1('in-reply-to') . ' ' . $this->kop1('references'), $m);
		return array_values(array_unique(array_slice($m[0], 0, 100)));
	}
}
