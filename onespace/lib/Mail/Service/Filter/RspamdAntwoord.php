<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/**
 * Het antwoord van Rspamd, streng gevalideerd en teruggebracht tot wat het filter gebruikt: het lerende deel en de
 * overige symbolen. Klopt er iets niet aan het antwoord, dan is er geen antwoord.
 */
class RspamdAntwoord {
	/** Eén symbool telt voor hooguit zoveel mee, alle symbolen samen (zonder het lerende deel) ook. */
	public const MAX_SYMBOOL = 4.0;
	public const MAX_SAMEN = 6.0;

	/**
	 * Wat nooit meetelt: alles over de envelop, het IP-adres en de bezorging (die kent Rspamd hier niet: we scannen
	 * een afgeleverd bericht), en echtheid (die komt uit Authenticatie). BROKEN_HEADERS hoort ook bij de envelop.
	 */
	private const OVERSLAAN = '/^(R_SPF|SPF_|R_DKIM|DKIM_|DMARC_|ARC_|AUTH_|RCVD_|RBL_|RECEIVED_|DWL_|FUZZY_|HFILTER_H|HFILTER_FROMHOST|HFILTER_RCPT|FORGED_|RDNS_|ASN|MX_|GREYLIST|RATELIMIT|NEURAL|REPUTATION|WHITELIST_|BLACKLIST_|VIOLATED_|ONCE_RECEIVED|DIRECT_TO_MX|BROKEN_HEADERS|DATE_IN_PAST|ENVFROM_|FROM_NEQ_ENVFROM|TO_DN|RCPT_|PREVIOUSLY_DELIVERED|BAYES_)/';

	/** Symbool dat hetzelfde zegt als een eigen regel: dan telt alleen de eigen regel. */
	private const ZELFDE = [
		'/^MIME_(DOUBLE_)?BAD_EXT|^MIME_BAD_(EXT|UNICODE|ATTACHMENT)|^MIME_EXE/' => ['bijlage_eng', 'bijlage_dubbel', 'bijlage_html'],
		'/^MIME_(ENCRYPTED|OBFUSCATED)_ARCHIVE/' => ['bijlage_wachtwoord', 'bijlage_dubbel'],
		'/^URL_NUMERIC|^HTTP_TO_IP/' => ['link_ip', 'link_vreemd'],
		'/^URL_(USER|MULTIPLE_AT|BACKSLASH)|^HTTP_TO_HTTPS/' => ['link_vreemd'],
		'/^PHISHING|^URL_HOMOGRAPH|^R_MIXED_CHARSET_URL/' => ['link_anders', 'link_anders_ok', 'link_punycode'],
		'/REDIRECTOR|SHORTENER/' => ['link_verkort'],
		'/^(MISSING_MID|INVALID_MSGID|MID_)/' => ['geen_message_id'],
		'/^(MISSING|INVALID)_DATE/' => ['geen_datum', 'datum_vreemd'],
		'/^DATE_IN_FUTURE/' => ['datum_vreemd'],
		'/^(FROM_NEQ_DISPLAY|SPOOF_DISPLAY)/' => ['naam_met_adres'],
		'/^MULTIPLE_FROM|^INVALID_FROM|^MISSING_FROM/' => ['meer_afzenders', 'geen_afzender'],
		'/REPLYTO|REPLY_TO/' => ['antwoordadres', 'antwoordadres_openbaar'],
		'/^R_MIXED_CHARSET|ZERO_WIDTH|RTL_OVERRIDE|^SUBJ_/' => ['onderwerp_truc', 'onderwerp_gemengd'],
		'/^HFILTER_URL/' => ['onbekend_massa'],
		'/^(MISSING_TO|UNDISC_RCPT|R_UNDISC)/' => ['niet_aan_mij'],
		'/INVISIBLE|ZERO_FONT|HIDDEN/' => ['verborgen_tekst'],
	];

	/** Vaste vertaallijst: alleen deze uitleg komt ooit bij de gebruiker, nooit een naam uit het antwoord. */
	private const UITLEG = [
		'/^(MIME_|PDF_|ARCHIVE|.*ATTACHMENT)/' => 'rspamd_bijlage',
		'/^(URL|HTTP_|PHISH|HFILTER_URL|.*SURBL|.*URIBL|REDIRECTOR|HACKED_WP)/' => 'rspamd_link',
		'/^(FROM_|SPOOF_|REPLYTO|FREEMAIL|MULTIPLE_FROM|FAKE_REPLY)/' => 'rspamd_afzender',
		'/^(SUBJ|HTML|R_MIXED|R_EMPTY|MANY_INVISIBLE|ZERO_FONT|BITCOIN|LEAKED|R_PARTS|MONEY|ADVANCE|REDIRECT)/' => 'rspamd_inhoud',
	];

	/** Uitkomst van het lerende deel: > 0 spam, < 0 goed, 0 = (nog) geen mening. */
	public float $bayes = 0.0;
	/** @var array<string, float> overige symbolen die meetellen */
	public array $symbolen = [];

	public static function lees(string $json): ?self {
		$d = json_decode($json, true, 16);
		if (!is_array($d) || ($d['is_skipped'] ?? null) !== false || !is_array($d['symbols'] ?? null) || count($d['symbols']) > 500) {
			return null;
		}
		$s = $d['score'] ?? null;
		if ((!is_int($s) && !is_float($s)) || !is_finite((float)$s) || abs($s) > 1000) {
			return null;
		}
		$uit = new self();
		foreach ($d['symbols'] as $naam => $rij) {
			$p = is_array($rij) ? ($rij['score'] ?? null) : null;
			if (!is_string($naam) || !preg_match('/^[A-Za-z0-9_]{1,64}$/', $naam) || (!is_int($p) && !is_float($p)) || !is_finite((float)$p) || abs($p) > 1000) {
				return null;
			}
			if ($naam === 'BAYES_SPAM') {
				$uit->bayes = max(0.0, min(5.1, (float)$p));
			} elseif ($naam === 'BAYES_HAM') {
				$uit->bayes = min(0.0, max(-3.0, (float)$p));
			} elseif ($p > 0.2 && !preg_match(self::OVERSLAAN, $naam)) {
				// Pluspunten van algemene symbolen (negatief) tellen niet: die kan een afzender zelf regelen.
				$uit->symbolen[$naam] = min(self::MAX_SYMBOOL, (float)$p);
			}
		}
		return $uit;
	}

	/** Voegt de symbolen toe aan een oordeel, zonder wat de eigen regels al zeiden. */
	public function telMee(Uitslag $u): void {
		$per = [];
		foreach ($this->symbolen as $naam => $p) {
			foreach (self::ZELFDE as $re => $codes) {
				if (preg_match($re, $naam) && $u->heeft(...$codes)) {
					continue 2;
				}
			}
			$code = 'rspamd_overig';
			foreach (self::UITLEG as $re => $c) {
				if (preg_match($re, $naam)) {
					$code = $c;
					break;
				}
			}
			$per[$code] = ($per[$code] ?? 0.0) + $p;
		}
		$rest = self::MAX_SAMEN;
		foreach ($per as $code => $p) {
			$p = min($rest, $p);
			if ($p > 0.0) {
				$u->plus($code, 'rspamd', $p);
				$rest -= $p;
			}
		}
	}
}
