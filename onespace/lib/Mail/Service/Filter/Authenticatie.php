<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Leest SPF, DKIM en DMARC uit Authentication-Results (RFC 8601). Alleen de bovenste regel van een vertrouwde
 * server telt; alles eronder kan de afzender er zelf in gezet hebben. Er wordt nooit zelf iets opgezocht.
 *
 * Uitkomst: 'ok' (dkim of dmarc klopt voor het domein in From), 'spf' (alleen spf klopt voor dat domein),
 * 'fout' (er is gecontroleerd en niets klopt) of 'onbekend' (geen bruikbare regel).
 */
class Authenticatie {
	public const OK = 'ok';
	public const SPF = 'spf';
	public const FOUT = 'fout';
	public const ONBEKEND = 'onbekend';

	public string $status = self::ONBEKEND;
	public string $spf = '';
	public string $dkim = '';
	public string $dmarc = '';

	/**
	 * @param list<string> $vertrouwd servernamen; '*.mailbox.org' staat voor mailbox.org en alles eronder
	 * @param int $maxReceived aantal Received-regels dat boven de regel mag staan; -1 = niet controleren
	 */
	public static function lees(Bericht $b, array $vertrouwd, int $maxReceived = -1): self {
		$uit = new self();
		// Geen of meer dan één afzender: dan is "het domein van de afzender" niet eenduidig.
		if (count($b->van) !== 1 || count($b->kopAlle('from')) !== 1) {
			return $uit;
		}
		$regel = null;
		$received = 0;
		foreach ($b->kop as [$naam, $waarde]) {
			if ($naam === 'received') {
				$received++;
			} elseif ($naam === 'authentication-results') {
				if ($maxReceived >= 0 && $received > $maxReceived) {
					break;
				}
				// Alleen de bovenste: alles eronder kan de afzender zelf hebben meegestuurd (RFC 8601, par. 7.1)
				if (self::vertrouwd($waarde, $vertrouwd)) {
					$regel = $waarde;
				}
				break;
			}
		}
		if ($regel === null) {
			return $uit;
		}
		$domein = $b->vanDomein();
		$dkimKlopt = false;
		$dmarcKlopt = false;
		$spfKlopt = false;
		$iets = false;
		$delen = self::delen($regel);
		array_shift($delen);
		foreach ($delen as $deel) {
			if (!preg_match('/^\s*(spf|dkim|dmarc)\s*=\s*([a-z]+)(.*)$/is', $deel, $m)) {
				continue;
			}
			$iets = true;
			$methode = strtolower($m[1]);
			$res = strtolower($m[2]);
			$eig = self::eigenschappen($m[3]);
			if ($methode === 'dkim') {
				if ($uit->dkim !== 'pass') {
					$uit->dkim = $res;
				}
				$d = $eig['header.d'] ?? Adres::domein($eig['header.i'] ?? '');
				if ($res === 'pass' && Adres::zelfdeOrg($d, $domein)) {
					$dkimKlopt = true;
				}
			} elseif ($methode === 'dmarc') {
				if ($uit->dmarc === '') {
					$uit->dmarc = $res;
					// Zonder header.from is niet te zien voor welk domein dit geldt.
					$f = $eig['header.from'] ?? '';
					$f = str_contains($f, '@') ? Adres::domein($f) : $f;
					$dmarcKlopt = $res === 'pass' && Adres::zelfdeOrg($f, $domein);
				}
			} elseif ($uit->spf === '') {
				$uit->spf = $res;
				$f = $eig['smtp.mailfrom'] ?? '';
				$f = str_contains($f, '@') ? Adres::domein($f) : $f;
				$spfKlopt = $res === 'pass' && Adres::zelfdeOrg($f, $domein);
			}
		}
		if (!$iets) {
			return $uit;
		}
		// Een expliciete dmarc=fail wint: dan zei de controlerende server zelf dat de afzender niet klopt.
		if ($uit->dmarc === 'fail') {
			$uit->status = self::FOUT;
		} elseif ($dkimKlopt || $dmarcKlopt) {
			$uit->status = self::OK;
		} elseif ($spfKlopt) {
			$uit->status = self::SPF;
		} elseif (in_array($uit->spf, ['temperror'], true) || $uit->dkim === 'temperror' || $uit->dmarc === 'temperror') {
			// Tijdelijke storing bij de controle: niet als vervalsing behandelen.
			$uit->status = self::ONBEKEND;
		} else {
			$uit->status = self::FOUT;
		}
		return $uit;
	}

	private static function vertrouwd(string $regel, array $vertrouwd): bool {
		$id = self::delen($regel)[0] ?? '';
		if (!preg_match('/^\s*"?([a-z0-9._-]+)"?(\s+\d+)?\s*$/i', $id, $m)) {
			return false;
		}
		$id = strtolower(rtrim($m[1], '.'));
		foreach ($vertrouwd as $v) {
			$v = strtolower(trim($v));
			if ($v === '' || $v === '*' || $v === '*.') {
				continue;
			}
			if (str_starts_with($v, '*.')) {
				if ($id === substr($v, 2) || str_ends_with($id, substr($v, 1))) {
					return true;
				}
			} elseif ($id === $v) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Splitst op ';' buiten aanhalingstekens, zonder het commentaar tussen haakjes: daar kan de afzender
	 * tekst in laten belanden ("spf=pass" in een reden).
	 *
	 * @return list<string>
	 */
	private static function delen(string $s): array {
		$uit = [];
		$nu = '';
		$diep = 0;
		$quote = false;
		$n = strlen($s);
		for ($i = 0; $i < $n; $i++) {
			$c = $s[$i];
			if ($c === '\\' && ($quote || $diep > 0)) {
				$i++;
				if ($diep === 0) {
					$nu .= $s[$i] ?? '';
				}
				continue;
			}
			if ($quote) {
				if ($c === '"') {
					$quote = false;
				}
				// Binnen aanhalingstekens nooit als scheiding of '=' laten meetellen
				$nu .= ($c === ';' || $c === '=' || ctype_space($c)) ? '_' : $c;
				continue;
			}
			if ($c === '(') {
				$diep++;
			} elseif ($c === ')') {
				if ($diep > 0) {
					$diep--;
				}
				$nu .= $diep === 0 ? ' ' : '';
			} elseif ($diep > 0) {
				continue;
			} elseif ($c === '"') {
				$quote = true;
				$nu .= $c;
			} elseif ($c === ';') {
				$uit[] = $nu;
				$nu = '';
			} else {
				$nu .= $c;
			}
		}
		$uit[] = $nu;
		return $uit;
	}

	/** @return array<string, string> */
	private static function eigenschappen(string $s): array {
		$uit = [];
		preg_match_all('/(?<!\S)([a-z]+\.[a-z0-9_-]+)\s*=\s*(\S+)/i', $s, $m, PREG_SET_ORDER);
		foreach ($m as $r) {
			$k = strtolower($r[1]);
			$uit[$k] ??= strtolower(trim($r[2], '"<>,'));
		}
		return $uit;
	}
}
