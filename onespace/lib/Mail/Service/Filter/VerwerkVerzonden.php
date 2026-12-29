<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\Mail\Db\Message;

trait VerwerkVerzonden {
	// ---------------------------------------------------------------- verzonden

	private function verzonden(Ronde $r, Message $m): void {
		$bewaren = $this->voorkeuren->lees($r->uid, 'contactenBewaren') === 'aan';
		$leren = $this->voorkeuren->lees($r->uid, 'spamStand') !== 'uit';
		$vers = (int)$m->getSentAt() >= max($this->voorkeuren->vanaf(), $this->tijd->getTime() - self::MAX_LEEFTIJD);
		if (!$vers || (!$bewaren && !$leren)) {
			return;
		}
		$gelezen = $this->lees($r, $m);
		if ($gelezen === null) {
			return;
		}
		$b = $gelezen['bericht'];
		$c = $this->context($r);
		// Alleen wat van een eigen adres komt: een bericht van een ander in deze map is geen verzonden mail.
		if (!$c->isEigen($b->vanEmail()) || !ContactFilter::isEchtGeschreven($b)) {
			return;
		}
		$verwijst = $b->verwijst();
		$eerder = $verwijst === [] ? [] : $this->opslag->oordelenOpMsgid($r->uid, array_map($r->sleutels->msgid(...), $verwijst));
		if ($leren) {
			try {
				$this->leerVanAntwoord($r, $b, $eerder);
			} catch (\Throwable $e) {
				$this->meld($e);
			}
		}
		if (!$bewaren) {
			return;
		}
		// Antwoord op of doorsturen van iets uit Ongewenst: dat is geen kennismaking.
		foreach ($eerder as $o) {
			if ((int)$o['uitkomst'] === Uitslag::SPAM || (int)$o['plaats'] !== self::GEWOON) {
				return;
			}
		}
		if ($this->brug->inOngewenst($r->uid, $verwijst)) {
			return;
		}
		foreach (array_merge($b->aan, $b->cc) as $o) {
			if (isset($c->contacten[$o['email']])) {
				// Al bekend: onthouden, zodat het niet terugkomt als de gebruiker het later verwijdert.
				$this->opslag->merkContact($r->uid, $r->sleutels->adres($o['email']));
			}
		}
		foreach (ContactFilter::kandidaten($b, $c) as $k) {
			if (($c->keuze)($k['email'])['spam'] === 'spam') {
				continue;
			}
			if ($this->adresboek->bewaar($r->uid, $r->sleutels->adres($k['email']), $k['email'], $k['naam'])) {
				$c->contacten[$k['email']] = true;
			}
		}
	}

	/** Wie je antwoordt, stuurde geen spam. Alleen als het antwoord naar die afzender zelf ging. */
	private function leerVanAntwoord(Ronde $r, Bericht $b, array $eerder): void {
		if (!preg_match('/<[^<>\s]{3,998}>/', $b->kop1('in-reply-to'), $id)) {
			return;
		}
		$hash = $r->sleutels->msgid($id[0]);
		$op = array_values(array_filter($eerder, static fn (array $o): bool => $o['msgid_hash'] === $hash));
		if (count($op) !== 1 || (int)$op[0]['plaats'] !== self::GEWOON || (int)$op[0]['uitkomst'] === Uitslag::SPAM) {
			return;
		}
		$ontvangers = array_map(static fn (array $o): string => $r->sleutels->adres($o['email']), array_merge($b->aan, $b->cc));
		if (array_intersect([$op[0]['afz_hash'], (string)$op[0]['antw_hash']], $ontvangers) === []) {
			return;
		}
		// Een bewuste keuze van de gebruiker over dit bericht gaat altijd voor.
		if ($this->opslag->les($r->uid, (string)$op[0]['sleutel']) === null) {
			$o = $op[0];
			$this->leraar->les($r->uid, (string)$o['sleutel'], false, 'antwoord', fn (): ?string => $this->brug->ruwVanBericht($r->uid, (int)$o['bericht_id'], (string)$o['sleutel'], $r->sleutels));
		}
	}
}
