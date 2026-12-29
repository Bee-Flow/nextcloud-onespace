<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** Bepaalt uit een verzonden bericht welke ontvangers een contact mogen worden. Puur: de aanroeper controleert wat al bekend is. */
class ContactFilter {
	public const MAX_ONTVANGERS = 10;

	/** Is dit een bericht dat de gebruiker zelf schreef (geen automaat, uitnodigingsantwoord of afmelding)? */
	public static function isEchtGeschreven(Bericht $b): bool {
		if ($b->isAutomatisch()) {
			return false;
		}
		if ($b->kalenderMethode === 'REPLY' || preg_match('/^METHOD:\s*REPLY/mi', $b->kalender)) {
			return false;
		}
		// Een afmelding: onderwerp "unsubscribe" of een lege mail zonder onderwerp
		if (preg_match(Woorden::AFMELDEN, $b->onderwerp)) {
			return false;
		}
		if (trim($b->tekst) === '' && $b->bijlagen === [] && trim($b->onderwerp) === '' && !$b->versleuteld) {
			return false;
		}
		// Melding dat een bericht is gelezen of niet aankwam
		return !preg_match('~multipart/report~i', $b->kop1('content-type'));
	}

	/**
	 * @return list<array{email: string, naam: string}>
	 */
	public static function kandidaten(Bericht $b, Context $c): array {
		if (!self::isEchtGeschreven($b) || count($b->aan) + count($b->cc) + count($b->bcc) > self::MAX_ONTVANGERS) {
			return [];
		}
		$uit = [];
		foreach (array_merge($b->aan, $b->cc) as $o) {
			$e = $o['email'];
			if (!Adres::geldig($e) || $c->isEigen($e) || isset($c->contacten[$e]) || isset($uit[$e]) || Adres::isGeenPersoon($e)) {
				continue;
			}
			$uit[$e] = ['email' => $e, 'naam' => self::naam($o['naam'], $e)];
		}
		return array_values($uit);
	}

	/** Weergavenaam zonder stuurtekens; is er geen bruikbare naam, dan het adres. */
	private static function naam(string $naam, string $email): string {
		$naam = trim((string)preg_replace('/[\p{C}\s]+/u', ' ', $naam), " \t'\"");
		$naam = mb_strcut($naam, 0, 120);
		return $naam === '' || str_contains($naam, '@') ? $email : $naam;
	}
}
