<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Prioriteit of Overige: een laag na de classificatie van de Mail-app. Een algemene basis (sociale, gespreks- en
 * inhoudskenmerken) plus het gedrag van de gebruiker. Bij onvoldoende zekerheid blijft de keuze van Mail staan.
 */
class Prioriteit {
	public const PRIORITEIT = 1;
	public const NEUTRAAL = 0;
	public const OVERIGE = -1;

	private const DREMPEL = 3.0;
	private const DAG = 86400;

	public static function bepaal(Bericht $b, Afzender $a, Context $c, int $spam = Uitslag::GOED, ?int $nu = null): int {
		$nu ??= time();
		$nep = $a->auth->status === Authenticatie::FOUT && !$b->isDoorgestuurd();
		// Vaste keuze wint, behalve voor iemand die zich als de afzender voordoet.
		if ($a->keuzePrioriteit === 'overige') {
			return self::OVERIGE;
		}
		if ($a->keuzePrioriteit === 'prioriteit' && !$nep) {
			return self::PRIORITEIT;
		}
		if ($spam !== Uitslag::GOED) {
			return self::NEUTRAAL;
		}
		$p = 0.0;
		$bekend = false;
		if (!$nep) {
			if ($a->antwoord) {
				$p += 4.0;
				$bekend = true;
			}
			if ($a->geschreven > 0) {
				$dagen = ($nu - $a->geschreven) / self::DAG;
				$p += $dagen <= 90 ? 3.0 : ($dagen <= 365 ? 2.0 : 1.0);
				$bekend = true;
			}
			if ($a->contact) {
				$p += 2.0;
				$bekend = true;
			}
			if ($a->collega) {
				$p += 2.0;
				$bekend = true;
			}
			if ($b->kalenderMethode === 'REQUEST' && self::uitgenodigd($b, $c)) {
				$p += $bekend ? 2.0 : 1.0;
			}
		}
		$allen = array_merge($b->aan, $b->cc);
		$aan = array_column($b->aan, 'email');
		$inAan = count(array_filter($aan, $c->isEigen(...))) > 0;
		if ($inAan && count($allen) === 1) {
			$p += 1.0;
		}
		if (count($allen) > 10) {
			$p -= 1.0;
		}
		if (!$inAan && count($allen) > 5 && count(array_filter(array_column($b->cc, 'email'), $c->isEigen(...))) > 0) {
			$p -= 2.0;
		}
		$bulk = $b->isBulk();
		if ($bulk) {
			$p -= 4.0;
		}
		if ($bulk && !$bekend) {
			$p -= 1.0;
		}
		$omgezet = ($c->omgezet)($b->vanEmail());
		if ($omgezet !== 0 && !$nep) {
			$p += max(-2, min(2, $omgezet)) * 2.0;
		}
		// Factuur, inlogcode of levering van een robot: niet vanzelf wegzetten.
		if ($bulk && $p < 0 && $omgezet >= 0 && SpamRegels::isTransactioneel($b)) {
			return self::NEUTRAAL;
		}
		if ($p >= self::DREMPEL) {
			return self::PRIORITEIT;
		}
		return $p <= -self::DREMPEL ? self::OVERIGE : self::NEUTRAAL;
	}

	private static function uitgenodigd(Bericht $b, Context $c): bool {
		$k = mb_strtolower((string)preg_replace("/\r?\n[ \t]/", '', $b->kalender), 'UTF-8');
		foreach ($c->eigenAdressen as $e) {
			if (preg_match('/^attendee[^\n]*mailto:' . preg_quote($e, '/') . '\s*$/m', $k)) {
				return true;
			}
		}
		return false;
	}
}
