<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Hulpfuncties voor adressen en domeinen. Puur: geen database, geen netwerk, geen DNS.
 */
class Adres {
	/** Openbare achtervoegsels van twee delen die in de praktijk voorkomen (geen volledige lijst). */
	private const DUBBEL = [
		'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk', 'ltd.uk', 'com.au', 'net.au', 'org.au', 'gov.au', 'co.nz', 'org.nz',
		'co.za', 'com.br', 'com.tr', 'co.jp', 'ne.jp', 'or.jp', 'co.in', 'co.kr', 'com.cn', 'com.hk', 'com.sg', 'com.mx',
		'com.ar', 'com.pl', 'com.ua', 'co.il', 'com.tw', 'com.my', 'co.id', 'com.ng', 'com.gh', 'com.ph', 'com.vn', 'com.pt',
	];

	/** Openbare maildiensten: hier zegt "hetzelfde domein" niets over de afzender. */
	private const OPENBAAR = [
		'gmail.com', 'googlemail.com', 'outlook.com', 'outlook.nl', 'hotmail.com', 'hotmail.nl', 'hotmail.be', 'live.nl', 'live.com',
		'live.be', 'msn.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.nl', 'ymail.com', 'aol.com', 'icloud.com', 'me.com', 'mac.com',
		'proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.net', 'gmx.de', 'web.de', 'mail.com', 'mail.ru', 'yandex.ru',
		'yandex.com', 'zoho.com', 'ziggo.nl', 'kpnmail.nl', 'planet.nl', 'xs4all.nl', 'hetnet.nl', 'home.nl', 'casema.nl', 'chello.nl',
		'upcmail.nl', 'quicknet.nl', 'telfort.nl', 'tele2.nl', 'solcon.nl', 'freedom.nl', 'online.nl', 'zeelandnet.nl', 'kpnplanet.nl',
		'telenet.be', 'skynet.be', 'proximus.be', 'mailbox.org', 'posteo.de', 'posteo.nl', 'tutanota.com', 'tuta.io', 'fastmail.com',
		'hey.com', 't-online.de', 'orange.fr', 'free.fr', 'laposte.net', 'wanadoo.nl', 'duck.com',
	];

	/** Tekens die in een domein of naam op een gewone letter lijken. */
	private const DUBBELGANGERS = [
		'а' => 'a', 'е' => 'e', 'о' => 'o', 'р' => 'p', 'с' => 'c', 'х' => 'x', 'у' => 'y', 'і' => 'i', 'ј' => 'j', 'ѕ' => 's',
		'ԁ' => 'd', 'һ' => 'h', 'ո' => 'n', 'ν' => 'v', 'ο' => 'o', 'α' => 'a', 'ρ' => 'p', 'κ' => 'k', 'τ' => 't', 'υ' => 'u',
		'ι' => 'i', 'ɡ' => 'g', 'ⅼ' => 'l', 'ı' => 'i', 'ł' => 'l', 'ø' => 'o', 'к' => 'k', 'м' => 'm', 'т' => 't', 'в' => 'b',
		'н' => 'h', 'ԛ' => 'q', 'ѡ' => 'w', '0' => 'o', '1' => 'l', '3' => 'e', '5' => 's', '|' => 'l',
	];

	public static function normaal(?string $adres): string {
		return mb_strtolower(trim((string)$adres, " \t\r\n<>\"'"), 'UTF-8');
	}

	public static function geldig(string $adres): bool {
		return strlen($adres) <= 254 && (bool)preg_match('/^[^\s@<>"(),;:\\\\\[\]\x00-\x1f]{1,64}@[^\s@<>"(),;:\\\\\[\]\x00-\x1f]+\.[^\s@.<>"(),;:\\\\\x00-\x1f]{2,}$/u', $adres);
	}

	public static function lokaal(string $adres): string {
		$p = strrpos($adres, '@');
		return $p === false ? $adres : substr($adres, 0, $p);
	}

	public static function domein(string $adres): string {
		$p = strrpos($adres, '@');
		return $p === false ? '' : self::ascii(substr($adres, $p + 1));
	}

	/** Domein in kleine letters en in de ascii-vorm (xn--), zonder punt aan het eind. */
	public static function ascii(string $domein): string {
		$domein = rtrim(mb_strtolower(trim($domein), 'UTF-8'), '.');
		if ($domein !== '' && preg_match('/[^\x00-\x7f]/', $domein) && function_exists('idn_to_ascii')) {
			$a = @idn_to_ascii($domein, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46);
			return $a === false ? $domein : $a;
		}
		return $domein;
	}

	public static function leesbaar(string $domein): string {
		if (str_contains($domein, 'xn--') && function_exists('idn_to_utf8')) {
			$u = @idn_to_utf8($domein, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46);
			return $u === false ? $domein : $u;
		}
		return $domein;
	}

	/** Het registreerbare domein: mail.voorbeeld.nl -> voorbeeld.nl (benadering, zonder volledige lijst). */
	public static function org(string $domein): string {
		$domein = self::ascii($domein);
		$delen = explode('.', $domein);
		$n = count($delen);
		if ($n <= 2) {
			return $domein;
		}
		$twee = $delen[$n - 2] . '.' . $delen[$n - 1];
		return in_array($twee, self::DUBBEL, true) ? $delen[$n - 3] . '.' . $twee : $twee;
	}

	public static function zelfdeOrg(string $a, string $b): bool {
		return $a !== '' && $b !== '' && self::org($a) === self::org($b);
	}

	public static function isOpenbaar(string $domein): bool {
		$domein = self::ascii($domein);
		return in_array($domein, self::OPENBAAR, true) || in_array(self::org($domein), self::OPENBAAR, true);
	}

	/** Het naamdeel van een registreerbaar domein: voorbeeld.co.uk -> voorbeeld. */
	private static function label(string $org): string {
		return (string)strstr($org, '.', true);
	}

	public static function skelet(string $tekst): string {
		$tekst = strtr(mb_strtolower($tekst, 'UTF-8'), self::DUBBELGANGERS);
		// Accenten weg (é -> e)
		if (class_exists(\Normalizer::class)) {
			$d = \Normalizer::normalize($tekst, \Normalizer::FORM_D);
			if (is_string($d)) {
				$tekst = (string)preg_replace('/\p{Mn}+/u', '', $d);
			}
		}
		return str_replace(['rn', 'vv'], ['m', 'w'], $tekst);
	}

	/**
	 * Lijkt een domein sterk op een bekend domein zonder het te zijn?
	 *
	 * @return string|null soort gelijkenis: 'teken', 'streepje', 'tld', 'homoglief' of null
	 */
	public static function lijktOp(string $domein, string $bekend): ?string {
		$a = self::org($domein);
		$b = self::org($bekend);
		if ($a === '' || $b === '' || $a === $b) {
			return null;
		}
		$la = self::label($a);
		$lb = self::label($b);
		// Van korte namen (kpn, bol, ing) lijken er toevallig te veel op elkaar.
		if (strlen($lb) < 5) {
			return null;
		}
		if ($la === $lb) {
			return 'tld';
		}
		$ua = self::label(self::leesbaar($a));
		if (str_contains($a, 'xn--') || preg_match('/\d|rn|vv/', $la)) {
			if (self::skelet($ua) === self::skelet(self::label(self::leesbaar($b)))) {
				return 'homoglief';
			}
		}
		if (str_replace('-', '', $la) === str_replace('-', '', $lb)) {
			return 'streepje';
		}
		if (strlen($lb) >= 6 && (preg_match('/(^|-)' . preg_quote($lb, '/') . '(-|$)/', $la)
			|| preg_match('/(^|-)' . preg_quote(self::skelet($lb), '/') . '(-|$)/', self::skelet($ua)))) {
			return 'streepje';
		}
		if (strlen($lb) >= 7 && abs(strlen($la) - strlen($lb)) <= 1 && levenshtein($la, $lb) === 1) {
			return 'teken';
		}
		// Twee verwisselde buurletters (beelfow)
		if (strlen($lb) >= 7 && strlen($la) === strlen($lb) && self::verwisseld($la, $lb)) {
			return 'teken';
		}
		return null;
	}

	private static function verwisseld(string $a, string $b): bool {
		for ($i = 0; $i < strlen($a) - 1; $i++) {
			if ($a[$i] !== $b[$i]) {
				return $a[$i] === $b[$i + 1] && $a[$i + 1] === $b[$i] && substr($a, $i + 2) === substr($b, $i + 2);
			}
		}
		return false;
	}

	/** Een adres waar geen mens achter zit, of een lijst-, afmeld- of eenmalig adres. */
	public static function isGeenPersoon(string $adres): bool {
		$l = mb_strtolower(self::lokaal($adres), 'UTF-8');
		if (preg_match('/^(no|do|geen|niet|ne)[._+-]?(not|pas)?[._+-]?(reply|respond|replay|antwoord(en)?|beantwoorden|reageren|repondre)/u', $l)
			|| preg_match('/(^|[._+-])(noreply|no-reply|no_reply|no\.reply|donotreply|do-not-reply)([._+-]|$)/u', $l)
			|| preg_match('/^(mailer-daemon|postmaster|bounces?|mdaemon|daemon|nobody|listserv|majordomo|mailman)([._+-]|$)/u', $l)
			|| preg_match('/(^|[._+-])(bounces?|unsub(scribe)?|unsubscribe|optout|opt-out|uitschrijven|afmelden|afmelding)([._+-]|$)/u', $l)
			|| preg_match('/^(list|lists|owner)-|-(request|owner|unsubscribe|subscribe|leave|join|confirm)$/u', $l)
			|| preg_match('/^(reply|replies|antwoord)[+=]/u', $l)) {
			return true;
		}
		if (preg_match('/^(list|lists|unsubscribe|unsub|bounces?)\./', self::domein($adres))) {
			return true;
		}
		return self::heeftToken($l);
	}

	/** Een lang willekeurig stuk in het lokale deel (eenmalig adres van een dienst). */
	private static function heeftToken(string $lokaal): bool {
		if (strlen($lokaal) >= 45) {
			return true;
		}
		foreach (preg_split('/[._+=-]+/', $lokaal) ?: [] as $deel) {
			$cijfers = preg_match_all('/\d/', $deel);
			$letters = preg_match_all('/[a-z]/', $deel);
			if ((strlen($deel) >= 12 && $cijfers >= 3 && $letters >= 2) || (strlen($deel) >= 20 && $cijfers >= 1)
				|| preg_match('/^[0-9a-f]{16,}$/', $deel) || preg_match('/^\d{12,}$/', $deel)) {
				return true;
			}
		}
		return false;
	}

	/** Naam om te vergelijken: kleine letters, zonder accenten en leestekens, "Achternaam, Voornaam" omgedraaid. */
	public static function naamSleutel(string $naam): string {
		$naam = trim($naam);
		if (preg_match('/^([^,]+),\s*([^,]+)$/u', $naam, $m)) {
			$naam = $m[2] . ' ' . $m[1];
		}
		$naam = self::skelet((string)preg_replace('/[\x{200b}-\x{200f}\x{2060}\x{feff}\x{00ad}]/u', '', $naam));
		return trim((string)preg_replace('/[^\p{L}\p{N}]+/u', ' ', $naam));
	}
}
