<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

trait SpamAfzenderRegels {
	private static function authenticatie(Uitslag $u, Bericht $b, Afzender $a, Context $c): void {
		$auth = $a->auth;
		if ($auth->status !== Authenticatie::FOUT) {
			return;
		}
		if ($b->isDoorgestuurd()) {
			$u->plus('auth_doorgestuurd', 'afzender', self::GEWICHT['auth_doorgestuurd']);
			return;
		}
		if ($auth->dmarc === 'fail') {
			$u->plus('dmarc_fout', 'afzender', self::GEWICHT['dmarc_fout'], $b->vanDomein());
		} elseif ($auth->spf === 'fail') {
			$u->plus('spf_fout', 'afzender', self::GEWICHT['spf_fout'], $b->vanDomein());
		} else {
			$u->plus('geen_controle', 'afzender', self::GEWICHT['geen_controle'], $b->vanDomein());
		}
	}

	private static function identiteit(Uitslag $u, Bericht $b, Afzender $a, Context $c, bool $bekendOk): void {
		$email = $b->vanEmail();
		$domein = $b->vanDomein();
		if ($domein === '') {
			$u->plus('geen_afzender', 'afzender', self::GEWICHT['geen_afzender']);
			return;
		}
		if (count($b->van) > 1 || count($b->kopAlle('from')) > 1) {
			$u->plus('meer_afzenders', 'afzender', self::GEWICHT['meer_afzenders']);
		}
		if ($a->auth->status === Authenticatie::FOUT && !$b->isDoorgestuurd()) {
			if ($a->eigen || $a->collega) {
				$u->plus('eigen_domein_vervalst', 'afzender', self::GEWICHT['eigen_domein_vervalst'], $email);
			} elseif ($a->contact || $a->geschreven > 0 || $a->keuzeSpam === 'vertrouwd') {
				$u->plus('doet_zich_voor_als', 'afzender', self::GEWICHT['doet_zich_voor_als'], $email);
			}
		}
		$naam = $b->vanNaam();
		if (!$a->bekend() && $naam !== '') {
			// Een lijst of dienst die namens een collega mailt ("Jan Jansen via Teams") is geen misbruik.
			$bekend = $c->namen[Adres::naamSleutel($naam)] ?? null;
			if ($bekend !== null && !isset($bekend[$email]) && !$b->isLijst() && !self::zelfdeDomein($domein, array_keys($bekend))) {
				$u->plus('naam_van_bekende', 'afzender', self::GEWICHT['naam_van_bekende'], $naam);
			}
			if (preg_match('/[^\s<>"\'(),]+@([a-z0-9-]+\.)+[a-z]{2,}/iu', $naam, $m) && !Adres::zelfdeOrg(Adres::domein(Adres::normaal($m[0])), $domein) && !$b->isLijst()) {
				$u->plus('naam_met_adres', 'afzender', self::GEWICHT['naam_met_adres'], $m[0]);
			}
		}
		if (!$a->bekend()) {
			self::merk($u, $naam, $domein, $b->isBulk() && $a->auth->status === Authenticatie::OK);
			self::lijktOp($u, $domein, $c);
		}
		// Antwoord gaat ergens anders heen
		$r = $b->antwoordAan[0]['email'] ?? '';
		if ($r !== '' && str_contains($r, '@') && !$b->isLijst()) {
			$rd = Adres::domein($r);
			if (!Adres::zelfdeOrg($rd, $domein)) {
				if (Adres::isOpenbaar($rd) && !$b->isUitnodiging() && !isset($c->contacten[$r])) {
					$u->plus('antwoordadres_openbaar', 'afzender', self::GEWICHT['antwoordadres_openbaar'], $r);
				} elseif (!$b->isBulk() && !$b->isUitnodiging() && !$bekendOk && !$c->isEigen($r) && !isset($c->contacten[$r])) {
					$u->plus('antwoordadres', 'afzender', self::GEWICHT['antwoordadres'], $r);
				}
			}
		}
	}

	private static function zelfdeDomein(string $domein, array $adressen): bool {
		if (Adres::isOpenbaar($domein)) {
			return false;
		}
		foreach ($adressen as $e) {
			if (Adres::zelfdeOrg(Adres::domein((string)$e), $domein)) {
				return true;
			}
		}
		return false;
	}

	private static function merk(Uitslag $u, string $naam, string $domein, bool $netjes): void {
		$n = trim((string)preg_replace('/[^a-z0-9]+/', ' ', Adres::skelet($naam)));
		// skelet() maakt van cijfers letters; "office 365" apart vergelijken
		$n2 = trim((string)preg_replace('/[^a-z0-9]+/', ' ', mb_strtolower($naam, 'UTF-8')));
		foreach (Woorden::MERKEN as $merk => $domeinen) {
			if (!preg_match('/(^| )' . $merk . '( |$)/', $n) && !preg_match('/(^| )' . $merk . '( |$)/', $n2)) {
				continue;
			}
			foreach ($domeinen as $d) {
				if (Adres::zelfdeOrg($d, $domein)) {
					return;
				}
			}
			$u->plus('merk', 'afzender', self::GEWICHT[$netjes ? 'merk_bulk' : 'merk'], $merk . ' / ' . Adres::leesbaar($domein));
			return;
		}
		if (Adres::isOpenbaar($domein)) {
			return;
		}
		foreach (Woorden::MERKEN as $merk => $domeinen) {
			foreach ($domeinen as $d) {
				// rabobánk.nl, paypa1.com, mijn-rabobank.info; een andere extensie alleen zegt te weinig
				$soort = Adres::lijktOp($domein, $d);
				if ($soort !== null && $soort !== 'tld') {
					foreach ($domeinen as $e) {
						if (Adres::zelfdeOrg($e, $domein)) {
							return;
						}
					}
					$u->plus('merk', 'afzender', self::GEWICHT[$netjes ? 'merk_bulk' : 'merk'], $merk . ' / ' . Adres::leesbaar($domein));
					return;
				}
			}
		}
	}

	private static function lijktOp(Uitslag $u, string $domein, Context $c): void {
		$org = Adres::org($domein);
		if (Adres::isOpenbaar($domein) || in_array($org, $c->eigenDomeinen, true) || in_array($org, $c->bekendeDomeinen, true)) {
			return;
		}
		foreach ($c->eigenDomeinen as $d) {
			if (Adres::lijktOp($domein, $d) !== null) {
				$u->plus('lijkt_op_eigen', 'afzender', self::GEWICHT['lijkt_op_eigen'], Adres::leesbaar($domein) . ' / ' . $d);
				return;
			}
		}
		foreach ($c->bekendeDomeinen as $d) {
			$soort = Adres::lijktOp($domein, $d);
			if ($soort !== null) {
				$u->plus('lijkt_op_bekend', 'afzender', self::GEWICHT[$soort === 'tld' ? 'andere_tld' : 'lijkt_op_bekend'], Adres::leesbaar($domein) . ' / ' . $d);
				return;
			}
		}
	}
}
