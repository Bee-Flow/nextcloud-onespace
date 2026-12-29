<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** Uitleg per kenmerk, in gewone taal. {w} is een stukje uit het bericht: altijd als tekst tonen, nooit als html. */
class Redenen {
	public const TEKST = [
		'keuze_spam' => 'Je hebt deze afzender als ongewenst ingesteld',
		'dmarc_fout' => 'De afzender {w} is niet te bevestigen (DMARC klopt niet)',
		'spf_fout' => 'Verzonden vanaf een server die niet voor {w} mag mailen',
		'geen_controle' => 'De afzender {w} is niet te controleren',
		'auth_doorgestuurd' => 'Doorgestuurd bericht: de afzender is niet te controleren',
		'antwoordadres' => 'Antwoorden gaan naar een ander adres: {w}',
		'antwoordadres_openbaar' => 'Antwoorden gaan naar een privéadres: {w}',
		'naam_van_bekende' => 'De naam {w} ken je, maar het adres niet',
		'naam_met_adres' => 'In de naam staat een ander adres: {w}',
		'doet_zich_voor_als' => 'Doet zich voor als {w}, maar dat is niet te bevestigen',
		'eigen_domein_vervalst' => 'Lijkt van je eigen organisatie te komen ({w}), maar dat klopt niet',
		'merk' => 'Doet zich voor als een bekend merk: {w}',
		'lijkt_op_eigen' => 'Het domein lijkt sterk op dat van jou: {w}',
		'lijkt_op_bekend' => 'Het domein lijkt sterk op dat van een bekende: {w}',
		'meer_afzenders' => 'Het bericht heeft meer dan één afzender',
		'geen_afzender' => 'Het bericht heeft geen geldige afzender',
		'link_anders' => 'Een link wijst ergens anders heen dan er staat: {w}',
		'link_anders_bulk' => 'Een link loopt via een omleiding: {w}',
		'link_ip' => 'Een link wijst naar een kaal IP-adres: {w}',
		'link_verkort' => 'Een verkorte link verbergt waar hij heen gaat: {w}',
		'link_vreemd' => 'Een link is misleidend opgebouwd',
		'link_punycode' => 'Een link gebruikt een domein met vreemde letters: {w}',
		'bijlage_eng' => 'Gevaarlijk soort bijlage: {w}',
		'bijlage_dubbel' => 'De bijlage verbergt wat voor bestand het is: {w}',
		'bijlage_html' => 'Ongebruikelijk soort bijlage: {w}',
		'bijlage_wachtwoord' => 'Archief met een wachtwoord in de tekst: {w}',
		'onderwerp_truc' => 'Verborgen of vreemde tekens in het onderwerp',
		'onderwerp_gemengd' => 'Letters uit verschillende alfabetten door elkaar',
		'verborgen_tekst' => 'Er zit verborgen tekst in het bericht',
		'woorden' => 'Woorden die vaak in spam voorkomen',
		'geen_message_id' => 'Het bericht heeft geen kenmerk (Message-ID)',
		'geen_datum' => 'Het bericht heeft geen datum',
		'datum_vreemd' => 'De datum van het bericht klopt niet',
		'onbekend_massa' => 'Onbekende afzender met kenmerken van een massamail',
		'niet_aan_mij' => 'Je staat niet bij de ontvangers',
		'leren_spam' => 'Lijkt sterk op berichten die je ongewenst vond',
		'leren_waarschijnlijk' => 'Lijkt op berichten die je ongewenst vond',
		'rspamd_bijlage' => 'De bijlagen zijn ongewoon opgebouwd',
		'rspamd_link' => 'De links in het bericht zijn verdacht',
		'rspamd_afzender' => 'De gegevens van de afzender zijn verdacht',
		'rspamd_inhoud' => 'De opmaak of tekst is kenmerkend voor spam',
		'rspamd_overig' => 'Het bericht heeft technische kenmerken van spam',
		'door_jou_spam' => 'Door jou als ongewenst gemarkeerd',
		'door_jou_goed' => 'Door jou als niet ongewenst gemarkeerd',
	];

	/** @return list<array{code: string, waarde: string, tekst: string}> */
	public static function lees(?string $json): array {
		$uit = [];
		foreach (json_decode($json ?? '[]', true) ?: [] as $r) {
			$code = (string)($r['c'] ?? '');
			if (isset(self::TEKST[$code])) {
				$w = (string)($r['w'] ?? '');
				$uit[] = ['code' => $code, 'waarde' => $w, 'tekst' => str_replace('{w}', $w, self::TEKST[$code])];
			}
		}
		return $uit;
	}

	public static function schrijf(Uitslag $u): string {
		$r = array_values(array_filter($u->redenen, static fn (array $x): bool => isset(self::TEKST[$x['code']])));
		usort($r, static fn (array $a, array $b): int => $b['punten'] <=> $a['punten']);
		$r = array_map(static fn (array $x): array => ['c' => $x['code'], 'w' => $x['waarde']], array_slice($r, 0, 12));
		return (string)json_encode($r, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
	}
}
