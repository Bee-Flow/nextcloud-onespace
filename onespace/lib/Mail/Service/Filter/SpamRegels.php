<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Het spamoordeel: eigen regels, plus Rspamd, plus de beschermregels (die gaan altijd voor). Alle gewichten en drempels
 * van de eigen regels en het eindoordeel staan in deze klasse.
 *
 * Een goed bericht kwijtraken is veel erger dan spam missen. 'Spam' (verplaatsen) vraagt daarom genoeg punten uit
 * minstens twee verschillende hoeken, en bij twijfel wint altijd de mildere uitkomst.
 */
class SpamRegels {
	use SpamAfzenderRegels;

	public const DREMPEL_TWIJFEL = 5.0;
	public const DREMPEL_SPAM = 10.0;
	/** Zoveel punten moet een groep hebben om als zelfstandige aanwijzing te tellen. */
	public const DREMPEL_GROEP = 3.0;

	public const GEWICHT = [
		'dmarc_fout' => 3.0,
		'spf_fout' => 1.5,
		'geen_controle' => 1.0,
		'auth_doorgestuurd' => 0.5,
		'antwoordadres' => 2.0,
		'antwoordadres_openbaar' => 3.0,
		'naam_van_bekende' => 5.0,
		'naam_met_adres' => 4.0,
		'doet_zich_voor_als' => 5.0,
		'eigen_domein_vervalst' => 5.0,
		'merk' => 4.0,
		'merk_bulk' => 2.5,
		'lijkt_op_eigen' => 5.0,
		'lijkt_op_bekend' => 4.0,
		'andere_tld' => 2.5,
		'meer_afzenders' => 4.0,
		'geen_afzender' => 3.0,
		'link_anders' => 4.0,
		'link_anders_ok' => 2.5,
		'link_anders_bulk' => 1.0,
		'link_ip' => 4.0,
		'link_verkort' => 2.0,
		'link_vreemd' => 4.0,
		'link_punycode' => 3.0,
		'bijlage_eng' => 7.0,
		'bijlage_dubbel' => 7.0,
		'bijlage_html' => 3.0,
		'bijlage_wachtwoord' => 4.0,
		'onderwerp_truc' => 3.0,
		'onderwerp_gemengd' => 4.0,
		'verborgen_tekst' => 2.0,
		'woorden' => 1.0,
		'woorden_max' => 3.0,
		'geen_message_id' => 2.0,
		'geen_datum' => 1.5,
		'datum_vreemd' => 1.0,
		'onbekend_massa' => 1.5,
		'niet_aan_mij' => 1.0,
	];

	/**
	 * @param ?RspamdAntwoord $rspamd null = geen antwoord: dan hooguit twijfel
	 * @param ?int $nu tijdstip (voor tests)
	 */
	public static function beoordeel(Bericht $b, Afzender $a, Context $c, ?RspamdAntwoord $rspamd = null, ?int $nu = null): Uitslag {
		$u = new Uitslag();
		$nu ??= time();

		// Vaste keuze van de gebruiker
		if ($a->keuzeSpam === 'spam') {
			$u->plus('keuze_spam', 'keuze', 0.0, $b->vanEmail());
			$u->uitkomst = Uitslag::SPAM;
			return $u;
		}

		$bekendOk = $a->bekend() && in_array($a->auth->status, [Authenticatie::OK, Authenticatie::SPF], true);
		$bulk = $b->isBulk();

		self::authenticatie($u, $b, $a, $c);
		self::identiteit($u, $b, $a, $c, $bekendOk);
		self::links($u, $b, $a);
		self::bijlagen($u, $b, $bekendOk);
		self::tekst($u, $b, $bulk);
		self::bouw($u, $b, $a, $c, $bulk, $nu);
		if ($bekendOk) {
			// Gewone schrijfstijl en rommelige kopregels van een bekende zijn geen aanwijzing.
			$u->redenen = array_values(array_filter($u->redenen, static fn (array $r): bool => !in_array($r['groep'], ['tekst', 'bouw'], true)));
			$u->punten = array_sum(array_column($u->redenen, 'punten'));
		}
		self::rspamd($u, $rspamd);

		$u->uitkomst = self::uitkomst($u, $b, $a, $bulk, $rspamd !== null);
		return $u;
	}

	private static function uitkomst(Uitslag $u, Bericht $b, Afzender $a, bool $bulk, bool $rspamd): int {
		if ($u->punten < self::DREMPEL_TWIJFEL) {
			return Uitslag::GOED;
		}
		$status = $a->auth->status;
		if ($a->keuzeSpam === 'vertrouwd' && $status !== Authenticatie::FOUT) {
			return Uitslag::GOED;
		}
		// Bekenden gaan nooit weg zolang niet vaststaat dat het adres vervalst is.
		if ($a->bekend() && $status !== Authenticatie::FOUT) {
			// Een echte bekende krijgt alleen een balk bij iets gevaarlijks (gehackt account), niet om de vorm.
			if ($status === Authenticatie::OK && !$u->heeft('bijlage_eng', 'bijlage_dubbel', 'bijlage_wachtwoord', 'link_anders', 'link_ip', 'link_vreemd', 'antwoordadres_openbaar')) {
				return Uitslag::GOED;
			}
			return Uitslag::TWIJFEL;
		}
		if ($u->punten < self::DREMPEL_SPAM) {
			return Uitslag::TWIJFEL;
		}
		// Zonder Rspamd alleen waarschuwen.
		if (!$rspamd) {
			return Uitslag::TWIJFEL;
		}
		// Staat vast dat het adres vervalst is (dmarc of spf zegt fail), of is er alleen niets gecontroleerd?
		$vervalst = $a->auth->dmarc === 'fail' || $a->auth->spf === 'fail';
		if ($a->bekend() && !$vervalst) {
			return Uitslag::TWIJFEL;
		}
		// Agenda-uitnodigingen en versleutelde mail (inhoud niet te lezen): hooguit twijfel.
		if ($b->isUitnodiging() || $b->versleuteld) {
			return Uitslag::TWIJFEL;
		}
		// Factuur, code, levering: hooguit twijfel, tenzij vaststaat dat de afzender niet is wie hij zegt.
		if (!$vervalst && self::isTransactioneel($b)) {
			return Uitslag::TWIJFEL;
		}
		$groepen = 0;
		foreach (['afzender', 'link', 'bijlage', 'tekst', 'bouw', 'rspamd', 'leren'] as $g) {
			if ($u->groep($g) >= self::DREMPEL_GROEP) {
				$groepen++;
			}
		}
		if ($groepen < 2) {
			return Uitslag::TWIJFEL;
		}
		// Niet te controleren is iets anders dan vervalst: dan alleen verplaatsen als het filter het leerde.
		if (!$vervalst && in_array($status, [Authenticatie::ONBEKEND, Authenticatie::FOUT], true) && $u->groep('leren') < self::DREMPEL_GROEP) {
			return Uitslag::TWIJFEL;
		}
		// Doorgestuurde mail en mailinglijsten breken spf, dkim en dmarc: daarop mag het nooit stuklopen.
		if ($b->isDoorgestuurd() && $u->punten - $u->groep('afzender') < self::DREMPEL_SPAM) {
			return Uitslag::TWIJFEL;
		}
		// Een nieuwsbrief van een gecontroleerde afzender gaat alleen weg als de gebruiker dat het filter leerde.
		if ($bulk && in_array($status, [Authenticatie::OK, Authenticatie::SPF], true) && $u->groep('leren') < self::DREMPEL_GROEP) {
			return Uitslag::TWIJFEL;
		}
		// Het lerende filter mag een oordeel versterken, nooit in zijn eentje de doorslag geven.
		if ($u->punten - $u->groep('leren') < 6.0) {
			return Uitslag::TWIJFEL;
		}
		// Alleen harde aanwijzingen, niet alleen vorm en woorden.
		if ($u->groep('afzender') + $u->groep('link') + $u->groep('bijlage') + $u->groep('rspamd') + $u->groep('leren') < 5.0) {
			return Uitslag::TWIJFEL;
		}
		return Uitslag::SPAM;
	}

	public static function isTransactioneel(Bericht $b): bool {
		return (bool)preg_match(Woorden::TRANSACTIE, $b->onderwerp);
	}


	private static function links(Uitslag $u, Bericht $b, Afzender $a): void {
		$gehad = [];
		$ok = in_array($a->auth->status, [Authenticatie::OK, Authenticatie::SPF], true);
		$eigenOrg = Adres::org($b->vanDomein());
		foreach ($b->links as $l) {
			$href = trim((string)preg_replace('/[\x00-\x20\x{200b}-\x{200f}\x{00ad}]+/u', '', $l['href']));
			if (preg_match('/^(javascript|vbscript|data):/i', $href)) {
				$gehad['link_vreemd'] ??= [self::GEWICHT['link_vreemd'], ''];
				continue;
			}
			if (!preg_match('~^(?:https?:)?//([^/?#\\\\]+)~i', $href, $m)) {
				continue;
			}
			$host = $m[1];
			if (str_contains($host, '@')) {
				$gehad['link_vreemd'] ??= [self::GEWICHT['link_vreemd'], $host];
				$host = substr($host, (int)strrpos($host, '@') + 1);
			}
			$host = (string)preg_replace('/:\d+$/', '', rawurldecode($host));
			if (preg_match('/^(\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:.]+\]|0x[0-9a-f]+|\d{8,10})$/i', $host)) {
				// Intern adres (router, testserver) is geen aanval van buiten
				if (!preg_match('/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/', $host)) {
					$gehad['link_ip'] ??= [self::GEWICHT['link_ip'], $host];
				}
				continue;
			}
			$host = Adres::ascii($host);
			$org = Adres::org($host);
			if (in_array($org, Woorden::VERKORTERS, true) && $org !== $eigenOrg) {
				$gehad['link_verkort'] ??= [$b->isBulk() && $ok ? 0.5 : self::GEWICHT['link_verkort'], $org];
			}
			if (str_contains($host, 'xn--') && $org !== $eigenOrg) {
				$gehad['link_punycode'] ??= [self::GEWICHT['link_punycode'], Adres::leesbaar($host)];
			}
			// Tekst die zelf een adres is, maar naar iets anders wijst
			$t = trim($l['tekst'], " \t\n\r.,;:!?()[]<>\"'");
			if (preg_match('~^(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:[/?#:]\S*)?$~iu', $t, $mt)) {
				$th = Adres::ascii($mt[1]);
				// Alleen iets wat echt een domein is: "factuur.pdf" of "node.js" niet
				if (!preg_match('/\.(pdf|docx?|xlsx?|pptx?|zip|jpe?g|png|gif|txt|csv|js|py|php|html?|mp[34]|exe|json|md|ts|vue|sh)$/i', $th)
					&& !Adres::zelfdeOrg($th, $host)) {
					$gewoon = in_array($org, Woorden::OMLEIDERS, true) || in_array($host, Woorden::OMLEIDERS, true)
						|| ($ok && $org === $eigenOrg) || ($ok && $b->isBulk());
					// Een bank, pakketdienst of overheid in de tekst en een link ergens anders heen: nooit gewoon.
					$gevoelig = !$b->isBulk() && self::isGevoelig($th) && !in_array($org, Woorden::OMLEIDERS, true);
					if (!$gewoon || $gevoelig) {
						$gehad['link_anders'] ??= [self::GEWICHT[$ok && !$gevoelig ? 'link_anders_ok' : 'link_anders'], $th . ' / ' . Adres::leesbaar($host)];
					} elseif ($ok === false) {
						$gehad['link_anders_bulk'] ??= [self::GEWICHT['link_anders_bulk'], $th . ' / ' . Adres::leesbaar($host)];
					}
				}
			}
		}
		foreach ($gehad as $code => [$p, $w]) {
			$u->plus($code, 'link', $p, $w);
		}
	}

	private static function isGevoelig(string $host): bool {
		foreach (Woorden::GEVOELIG as $merk) {
			foreach (Woorden::MERKEN[$merk] as $d) {
				if (Adres::zelfdeOrg($d, $host)) {
					return true;
				}
			}
		}
		return false;
	}

	private static function bijlagen(Uitslag $u, Bericht $b, bool $bekendOk): void {
		$gehad = [];
		foreach ($b->bijlagen as $bij) {
			// Unicode-omkering (gpj.exe) en spaties voor de extensie
			$omkering = (bool)preg_match('/[\x{202a}-\x{202e}\x{2066}-\x{2069}]/u', $bij['naam']);
			$naam = mb_strtolower(trim((string)preg_replace('/[\p{C}]+/u', '', $bij['naam']), " \t."), 'UTF-8');
			$delen = explode('.', $naam);
			$ext = count($delen) > 1 ? trim((string)end($delen)) : '';
			$voor = count($delen) > 2 ? trim($delen[count($delen) - 2]) : '';
			if ($omkering || (in_array($voor, Woorden::GEWONE_BIJLAGE, true) && (in_array($ext, Woorden::ENG_BIJLAGE, true) || in_array($ext, ['html', 'htm', 'shtml'], true)))
				|| preg_match('/\.[a-z0-9]{2,4}\s{3,}\S*\.[a-z0-9]{2,4}$/', $naam)) {
				$gehad['bijlage_dubbel'] ??= [self::GEWICHT['bijlage_dubbel'], $naam];
			} elseif (in_array($ext, Woorden::ENG_BIJLAGE, true)) {
				$gehad['bijlage_eng'] ??= [self::GEWICHT['bijlage_eng'], $naam];
			} elseif (in_array($ext, Woorden::VREEMDE_BIJLAGE, true) && !$bekendOk) {
				$gehad['bijlage_html'] ??= [self::GEWICHT['bijlage_html'], $naam];
			} elseif (in_array($ext, Woorden::ARCHIEF, true) && preg_match(Woorden::WACHTWOORD, $b->tekst)) {
				$gehad['bijlage_wachtwoord'] ??= [self::GEWICHT['bijlage_wachtwoord'], $naam];
			}
		}
		foreach ($gehad as $code => [$p, $w]) {
			$u->plus($code, 'bijlage', $p, $w);
		}
	}

	private static function tekst(Uitslag $u, Bericht $b, bool $bulk): void {
		$onderwerp = $b->onderwerp;
		if (preg_match('/[\x{200b}\x{2060}\x{feff}\x{00ad}\x{202a}-\x{202e}\x{2066}-\x{2069}]|[\x{1d400}-\x{1d7ff}]{3,}|[\x{ff21}-\x{ff5a}]{4,}/u', $onderwerp)) {
			$u->plus('onderwerp_truc', 'tekst', self::GEWICHT['onderwerp_truc']);
		}
		// Een woord met Latijnse en Cyrillische of Griekse letters door elkaar
		if (preg_match('/(?=\w*\p{Latin}{2})(?=\w*[\p{Cyrillic}\p{Greek}])[\p{Latin}\p{Cyrillic}\p{Greek}]{4,}/u', (string)preg_replace('/[µμΩαβγδ]/u', '', $onderwerp . ' ' . $b->vanNaam()))) {
			$u->plus('onderwerp_gemengd', 'tekst', self::GEWICHT['onderwerp_gemengd']);
		}
		if (!$bulk && $b->html !== '' && preg_match_all('/<(?:span|div|p|font|td)[^>]+style\s*=\s*["\'][^"\']*(?:font-size\s*:\s*[01](?:px|pt)?\s*[;"\']|display\s*:\s*none|visibility\s*:\s*hidden|(?:^|;|\s)opacity\s*:\s*0\s*[;"\'])/i', $b->html) >= 3) {
			$u->plus('verborgen_tekst', 'tekst', self::GEWICHT['verborgen_tekst']);
		}
		$alles = $onderwerp . "\n" . $b->vanNaam() . "\n" . mb_strcut($b->tekst, 0, 20000);
		$p = 0.0;
		foreach (Woorden::DRUK as $soort => $re) {
			if ($p < self::GEWICHT['woorden_max'] && preg_match($re, $alles)) {
				$u->plus('woorden', 'tekst', self::GEWICHT['woorden'], $soort);
				$p += self::GEWICHT['woorden'];
			}
		}
	}

	private static function bouw(Uitslag $u, Bericht $b, Afzender $a, Context $c, bool $bulk, int $nu): void {
		if (trim($b->kop1('message-id')) === '') {
			$u->plus('geen_message_id', 'bouw', self::GEWICHT['geen_message_id']);
		}
		if ($b->kop1('date') === '') {
			$u->plus('geen_datum', 'bouw', self::GEWICHT['geen_datum']);
		} elseif ($b->datum === null || $b->datum > $nu + 2 * 86400) {
			$u->plus('datum_vreemd', 'bouw', self::GEWICHT['datum_vreemd']);
		}
		if ($a->gezien || $a->bekend()) {
			return;
		}
		$aanMij = false;
		foreach (array_merge($b->aan, $b->cc) as $o) {
			$aanMij = $aanMij || $c->isEigen($o['email']);
		}
		if (!$aanMij && !$bulk && !$b->isDoorgestuurd()) {
			$u->plus('niet_aan_mij', 'bouw', self::GEWICHT['niet_aan_mij']);
		}
		if (($a->auth->status !== Authenticatie::OK && count($b->links) >= 1 && count($b->links) <= 3 && mb_strlen(trim($b->tekst)) < 60)
			|| (!$bulk && preg_match('/unsubscribe|afmelden|uitschrijven|opt.?out/iu', $b->tekst))) {
			$u->plus('onbekend_massa', 'bouw', self::GEWICHT['onbekend_massa']);
		}
	}

	private static function rspamd(Uitslag $u, ?RspamdAntwoord $r): void {
		if ($r === null) {
			return;
		}
		$r->telMee($u);
		if ($r->bayes > 0.0) {
			$u->plus($r->bayes >= 4.0 ? 'leren_spam' : 'leren_waarschijnlijk', 'leren', $r->bayes);
		} elseif ($r->bayes < 0.0 && !$u->heeft('naam_van_bekende', 'naam_met_adres', 'doet_zich_voor_als', 'eigen_domein_vervalst', 'lijkt_op_eigen', 'bijlage_eng', 'bijlage_dubbel')) {
			// Vertrouwde woorden mogen een gevaarlijk teken nooit wegpoetsen.
			$u->plus('leren_goed', 'leren', $r->bayes);
		}
	}
}
