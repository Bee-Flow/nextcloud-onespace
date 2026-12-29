<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** Het spamoordeel over één bericht, met de redenen. */
class Uitslag {
	public const GOED = 0;
	public const TWIJFEL = 1;
	public const SPAM = 2;

	public int $uitkomst = self::GOED;
	public float $punten = 0.0;
	/** @var list<array{code: string, groep: string, punten: float, waarde: string}> */
	public array $redenen = [];

	public function plus(string $code, string $groep, float $punten, string $waarde = ''): void {
		// Aanwijzingen van de afzender kort en zonder stuurtekens: ze komen als tekst op het scherm.
		$waarde = mb_strcut(trim((string)preg_replace('/[\p{C}]+/u', '', $waarde)), 0, 120);
		$this->punten += $punten;
		$this->redenen[] = ['code' => $code, 'groep' => $groep, 'punten' => $punten, 'waarde' => $waarde];
	}

	public function groep(string $groep): float {
		$s = 0.0;
		foreach ($this->redenen as $r) {
			if ($r['groep'] === $groep) {
				$s += $r['punten'];
			}
		}
		return $s;
	}

	public function heeft(string ...$codes): bool {
		foreach ($this->redenen as $r) {
			if (in_array($r['code'], $codes, true)) {
				return true;
			}
		}
		return false;
	}
}
