<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\Mail\Db\Message;

trait VerwerkPrioriteit {
	// ---------------------------------------------------------------- prioriteit

	private function prioriteit(Ronde $r, Message $m, string $sleutel, array $label, Bericht $b, Afzender $a, Context $c, int $spam): void {
		[$naMail, $bijBinnenkomst] = $label;
		$nu = (bool)$m->getFlagImportant() || $this->brug->heeftLabel($m);
		$keuze = Prioriteit::bepaal($b, $a, $c, $spam, $this->tijd->getTime());
		// Label van een regel op de server, of intussen met de hand omgezet: afblijven.
		$afblijven = $bijBinnenkomst || $nu !== $naMail;
		$wil = match (true) {
			$afblijven, $keuze === Prioriteit::NEUTRAAL => $nu,
			default => $keuze === Prioriteit::PRIORITEIT,
		};
		$nieuw = $this->opslag->nieuweBeslissing($r->uid, [
			'bericht_id' => (int)$m->getId(),
			'sleutel' => $sleutel,
			'afz_hash' => $r->sleutels->adres($b->vanEmail()),
			'stand' => $wil ? 1 : 0,
			'handmatig' => $nu !== $naMail ? ($nu ? 1 : -1) : 0,
		]);
		if ($nieuw && $wil !== $nu) {
			$this->brug->zetLabel($r->uid, $r->account, $r->map, $m, $wil);
		}
	}

	/** Wat de gebruiker sinds onze beslissing omzette, is leerdata. We zetten het nooit terug. */
	private function leerOmzettingen(Ronde $r): void {
		if ($this->voorkeuren->lees($r->uid, 'prioriteitFilter') !== 'aan') {
			return;
		}
		try {
			$open = $this->opslag->openBeslissingen($r->uid, $this->tijd->getTime() - 14 * 86400);
			$stand = $this->brug->labelStand($r->uid, array_map(static fn (array $o): int => (int)$o['bericht_id'], $open));
			foreach ($open as $o) {
				$nu = $stand[(int)$o['bericht_id']] ?? null;
				if ($nu !== null && $nu !== ((int)$o['stand'] === 1)) {
					$this->opslag->zetHandmatig($r->uid, (int)$o['id'], $nu ? 1 : -1);
				}
			}
		} catch (\Throwable $e) {
			$this->meld($e);
		}
	}
}
