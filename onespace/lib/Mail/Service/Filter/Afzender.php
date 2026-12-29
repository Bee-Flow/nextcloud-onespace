<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** De verhouding tussen de gebruiker en de afzender van één bericht. */
class Afzender {
	public bool $eigen = false;
	public bool $collega = false;
	public bool $contact = false;
	public int $geschreven = 0;
	public bool $antwoord = false;
	public bool $gezien = false;
	public ?string $keuzeSpam = null;
	public ?string $keuzePrioriteit = null;
	public Authenticatie $auth;

	public static function bepaal(Bericht $b, Context $c): self {
		$a = new self();
		$a->auth = Authenticatie::lees($b, $c->authserv, $c->authMaxReceived);
		$email = $b->vanEmail();
		$a->antwoord = ($c->eigenBericht)($b->verwijst());
		if ($email === '' || !str_contains($email, '@')) {
			return $a;
		}
		$a->eigen = $c->isEigen($email);
		$a->collega = $c->isCollega($email);
		$a->contact = isset($c->contacten[$email]);
		$a->geschreven = ($c->laatstGeschreven)($email);
		$a->gezien = ($c->eerderGezien)($email);
		$k = ($c->keuze)($email);
		$a->keuzeSpam = $k['spam'];
		$a->keuzePrioriteit = $k['prioriteit'];
		return $a;
	}

	/** Iemand die de gebruiker kent. Zegt pas iets als de authenticatie klopt: zie auth. */
	public function bekend(): bool {
		return $this->eigen || $this->collega || $this->contact || $this->geschreven > 0 || $this->antwoord || $this->keuzeSpam === 'vertrouwd';
	}
}
