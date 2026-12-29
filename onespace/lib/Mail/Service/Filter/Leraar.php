<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Db\FilterOpslag;

/**
 * Lessen voor het lerende deel van Rspamd. osm_geleerd onthoudt per bericht de laatste les; een les die niet aankomt
 * wordt later opnieuw geprobeerd, hooguit vijf keer. Leert Rspamd een bericht andersom, dan draait het de oude les terug.
 */
class Leraar {
	public const MAX_POGINGEN = 5;

	public function __construct(
		private FilterOpslag $opslag,
		private RspamdClient $rspamd,
		private MailBrug $brug,
		private Voorkeuren $voorkeuren,
	) {
	}

	/**
	 * Legt een les vast en probeert hem meteen over te brengen.
	 *
	 * @param callable(): ?string $ruw haalt de ruwe mail op; pas aangeroepen als er iets te leren is
	 * @return bool of dit een andere les is dan de vorige
	 */
	public function les(string $uid, string $sleutel, bool $spam, string $bron, callable $ruw): bool {
		$rij = $this->opslag->zetLes($uid, $sleutel, $spam, $bron);
		if ($rij === null) {
			return false;
		}
		if ($this->rspamd->kanLeren()) {
			$this->breng($uid, $rij, $ruw);
		}
		return true;
	}

	/** @return bool false als Rspamd de les niet aannam (dan heeft doorgaan nu geen zin) */
	private function breng(string $uid, array $rij, callable $ruw): bool {
		$mail = null;
		try {
			$mail = $ruw();
		} catch (\Throwable) {
			// Bericht even niet op te halen: telt als poging
		}
		$ok = false;
		if ($mail !== null) {
			$r = $this->rspamd->leer($mail, (new Sleutels($this->voorkeuren->sleutel($uid)))->gebruiker(), (int)$rij['spam'] === 1);
			if ($r === RspamdClient::NIET_INGESTELD) {
				return false;
			}
			$ok = $r === RspamdClient::GELEERD;
		}
		$this->opslag->lesPoging($uid, $rij, $ok, self::MAX_POGINGEN);
		return $ok || $mail === null;
	}

	/** Lessen die nog niet aankwamen. Stopt bij de eerste die mislukt: dan is Rspamd er waarschijnlijk niet. */
	public function probeerOpnieuw(string $uid, int $max = 50): void {
		if (!$this->voorkeuren->actief($uid) || $this->voorkeuren->lees($uid, 'spamStand') === 'uit'
			|| !$this->rspamd->kanLeren() || !$this->brug->beschikbaar()) {
			return;
		}
		foreach ($this->opslag->openLessen($uid, $max) as $rij) {
			$oordeel = $this->opslag->oordeel($uid, (string)$rij['sleutel']);
			$ruw = fn (): ?string => $oordeel === null ? null : $this->brug->ruwVanBericht($uid, (int)$oordeel['bericht_id'], (string)$rij['sleutel'], new Sleutels($this->voorkeuren->sleutel($uid)));
			if (!$this->breng($uid, $rij, $ruw)) {
				return;
			}
		}
	}
}
