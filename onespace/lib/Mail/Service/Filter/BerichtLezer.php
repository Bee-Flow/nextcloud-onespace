<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Maakt een Bericht van ruwe kopregels en de MIME-structuur. Gebruikt Horde, dat met de Mail-app meekomt.
 * Haalt nooit iets van buiten op: html wordt alleen als tekst gelezen, met netwerk en entiteiten uit.
 */
class BerichtLezer {
	public const MAX_TEKST = 200000;

	/**
	 * @param \Horde_Mime_Part $structuur
	 * @param callable(string, \Horde_Mime_Part): string $haalDeel geeft de gedecodeerde inhoud (bytes) van een tekstdeel
	 */
	public static function lees(string $kopTekst, $structuur, callable $haalDeel): Bericht {
		$b = new Bericht();
		self::kop($b, $kopTekst);

		$plat = $structuur->findBody('plain') ?? $structuur->findBody('text');
		$html = $structuur->findBody('html');
		if ($plat !== null && $plat !== $html) {
			$b->tekst = self::deel($structuur, (string)$plat, $haalDeel);
		}
		if ($html !== null) {
			$b->html = self::deel($structuur, (string)$html, $haalDeel);
			$htmlTekst = self::htmlNaarTekst($b);
			if (trim($b->tekst) === '') {
				$b->tekst = $htmlTekst;
			}
		}
		if ($b->links === [] && $b->tekst !== '') {
			preg_match_all('~https?://[^\s<>"\')\]]{4,500}~i', $b->tekst, $m);
			foreach (array_slice($m[0], 0, 200) as $u) {
				$b->links[] = ['href' => $u, 'tekst' => ''];
			}
		}

		$type = strtolower((string)$structuur->getType());
		$b->versleuteld = $type === 'multipart/encrypted'
			|| (in_array($type, ['application/pkcs7-mime', 'application/x-pkcs7-mime'], true)
				&& stripos((string)$structuur->getContentTypeParameter('smime-type'), 'signed') === false);
		foreach ($structuur->partIterator() as $deel) {
			$t = strtolower((string)$deel->getType());
			if ($t === 'text/calendar' && $b->kalenderMethode === '') {
				$b->kalender = self::deel($structuur, (string)$deel->getMimeId(), $haalDeel);
				$m = strtoupper((string)$deel->getContentTypeParameter('method'));
				if ($m === '' && preg_match('/^METHOD:\s*([A-Z]+)/mi', $b->kalender, $r)) {
					$m = strtoupper($r[1]);
				}
				$b->kalenderMethode = $m;
			}
			$naam = (string)$deel->getName(true);
			if ($deel->getPrimaryType() === 'multipart' || ($naam === '' && str_starts_with($t, 'text/'))) {
				continue;
			}
			if ($naam !== '' || $deel->isAttachment()) {
				$b->bijlagen[] = ['naam' => mb_strcut($naam, 0, 255), 'type' => $t];
			}
		}
		return $b;
	}

	private static function kop(Bericht $b, string $kop): void {
		$kop = str_replace(["\r\n", "\r"], "\n", $kop);
		$kop = (string)preg_replace('/\n[ \t]+/', ' ', $kop);
		foreach (array_slice(explode("\n", $kop), 0, 500) as $regel) {
			if (preg_match('/^([!-9;-~]+):[ \t]*(.*)$/s', $regel, $m)) {
				$b->kop[] = [strtolower($m[1]), substr($m[2], 0, 20000)];
			}
		}
		$b->onderwerp = self::decodeer($b->kop1('subject'));
		$b->van = self::adressen($b->kop1('from'));
		$b->aan = self::adressen(implode(', ', $b->kopAlle('to')));
		$b->cc = self::adressen(implode(', ', $b->kopAlle('cc')));
		$b->bcc = self::adressen(implode(', ', $b->kopAlle('bcc')));
		$b->antwoordAan = self::adressen($b->kop1('reply-to'));
		$d = $b->kop1('date');
		if ($d !== '') {
			$t = strtotime((string)preg_replace('/\s*\([^)]*\)/', '', $d));
			$b->datum = $t === false ? null : $t;
		}
	}

	public static function decodeer(string $s): string {
		if (class_exists(\Horde_Mime::class)) {
			$s = (string)\Horde_Mime::decode($s);
		}
		return self::utf8($s);
	}

	private static function utf8(string $s): string {
		return mb_check_encoding($s, 'UTF-8') ? $s : mb_convert_encoding($s, 'UTF-8', 'Windows-1252');
	}

	/** @return list<array{email: string, naam: string}> */
	public static function adressen(string $s): array {
		if (trim($s) === '') {
			return [];
		}
		$uit = [];
		try {
			$parser = new \Horde_Mail_Rfc822();
			$lijst = $parser->parseAddressList(substr($s, 0, 100000), ['default_domain' => null, 'validate' => false]);
			foreach ($lijst->raw_addresses as $a) {
				$host = (string)$a->host;
				$email = Adres::normaal($a->mailbox . ($host === '' ? '' : '@' . $host));
				$uit[] = ['email' => $email, 'naam' => trim(self::decodeer((string)$a->personal))];
			}
		} catch (\Throwable) {
			return $uit;
		}
		return $uit;
	}

	private static function deel($structuur, string $id, callable $haalDeel): string {
		$deel = $structuur->getPart($id);
		if (!$deel) {
			return '';
		}
		$s = substr($haalDeel($id, $deel), 0, self::MAX_TEKST);
		$set = strtolower((string)$deel->getCharset());
		if ($set !== '' && !in_array($set, ['utf-8', 'utf8', 'us-ascii', 'ascii'], true)) {
			$c = @iconv($set, 'UTF-8//IGNORE', $s);
			if (is_string($c) && $c !== '') {
				$s = $c;
			}
		}
		// Een afgekapte reeks aan het eind mag niet de hele tekst ongeldig maken.
		if (!mb_check_encoding($s, 'UTF-8')) {
			$t = mb_strcut($s, 0, strlen($s), 'UTF-8');
			$s = mb_check_encoding($t, 'UTF-8') ? $t : self::utf8($s);
		}
		return $s;
	}

	/** Tekst en links uit de html; de html zelf wordt nergens getoond of uitgevoerd. */
	private static function htmlNaarTekst(Bericht $b): string {
		$html = $b->html;
		if (trim($html) === '') {
			return '';
		}
		$dom = new \DOMDocument();
		$oud = libxml_use_internal_errors(true);
		$ok = $dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING | LIBXML_COMPACT);
		libxml_clear_errors();
		libxml_use_internal_errors($oud);
		if (!$ok) {
			return trim(strip_tags($html));
		}
		foreach ($dom->getElementsByTagName('a') as $i => $a) {
			if ($i >= 300) {
				break;
			}
			$href = trim($a->getAttribute('href'));
			if ($href !== '' && !preg_match('/^(mailto|tel|cid|#)/i', $href)) {
				$b->links[] = ['href' => substr($href, 0, 2000), 'tekst' => mb_strcut(trim((string)preg_replace('/\s+/u', ' ', $a->textContent)), 0, 300)];
			}
		}
		foreach (['script', 'style', 'head', 'title'] as $tag) {
			foreach (iterator_to_array($dom->getElementsByTagName($tag)) as $el) {
				$el->parentNode?->removeChild($el);
			}
		}
		foreach (['br', 'p', 'div', 'tr', 'li', 'td', 'h1', 'h2', 'h3'] as $tag) {
			foreach (iterator_to_array($dom->getElementsByTagName($tag)) as $el) {
				$el->parentNode?->insertBefore($dom->createTextNode($tag === 'td' ? ' ' : "\n"), $el->nextSibling);
			}
		}
		return trim((string)preg_replace("/[ \t]+/", ' ', $dom->textContent ?? ''));
	}
}
