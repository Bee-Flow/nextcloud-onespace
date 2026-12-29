<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\Mail\Db\Mailbox;
use OCA\Mail\Db\Message;
use OCP\AppFramework\Utility\ITimeFactory;
use Psr\Log\LoggerInterface;

/**
 * Het werk achter het haakje: nieuwe berichten van één map. Draait alleen in een achtergrondtaak. Elk bericht staat
 * op zichzelf: gaat er iets mis, dan blijft dat bericht waar het is. Er wordt nooit inhoud, adres of onderwerp gelogd.
 */
class Verwerker {
	use VerwerkVerzonden;
	use VerwerkPrioriteit;

	public const MAX_PER_UUR = 50;
	private const MAX_LEEFTIJD = 3 * 86400;

	public const GEWOON = 0;
	public const ONGEWENST = 1;
	public const DOOR_ONS = 2;
	public const ONZEKER = 3;

	public function __construct(
		private MailBrug $brug,
		private FilterOpslag $opslag,
		private ContextBouwer $bouwer,
		private Adresboek $adresboek,
		private RspamdClient $rspamd,
		private Leraar $leraar,
		private Voorkeuren $voorkeuren,
		private ITimeFactory $tijd,
		private LoggerInterface $log,
	) {
	}

	/**
	 * @param list<array{0: int, 1: int, 2: int}> $items per bericht: [id, label na de classificatie van Mail, label zoals het binnenkwam]
	 * @param int $tijd moment waarop de synchronisatie dit meldde
	 */
	public function verwerk(string $uid, int $accountId, int $mailboxId, array $items, int $tijd): void {
		if (!$this->brug->beschikbaar() || !$this->voorkeuren->actief($uid) || $this->voorkeuren->vanaf() <= 0) {
			return;
		}
		$account = $this->brug->account($uid, $accountId);
		$map = $account === null ? null : $this->brug->map($uid, $accountId, $mailboxId);
		if ($account === null || $map === null) {
			return;
		}
		$rol = $this->brug->rol($account, $map);
		if ($rol === 'overslaan') {
			return;
		}
		$label = [];
		foreach ($items as $i) {
			$label[(int)$i[0]] = [(bool)$i[1], (bool)$i[2]];
		}
		$berichten = $this->brug->berichten($uid, $map, array_keys($label));
		if ($berichten === []) {
			return;
		}
		$r = new Ronde($uid, $account, $map, $rol, $tijd, new Sleutels($this->voorkeuren->sleutel($uid)));
		try {
			if ($rol === 'inbox') {
				$this->leerOmzettingen($r);
			}
			foreach ($berichten as $m) {
				try {
					$this->bericht($r, $m, $label[(int)$m->getId()] ?? [false, false]);
				} catch (\Throwable $e) {
					$this->meld($e);
				}
			}
		} finally {
			try {
				$r->client?->logout();
			} catch (\Throwable) {
			}
		}
	}

	/** Alleen soort en plaats van de fout: de tekst van een fout kan een adres of Message-ID bevatten. */
	private function meld(\Throwable $e): void {
		$v = $e->getPrevious();
		$this->log->warning('Mailfilter: bericht overgeslagen ({soort}, {bestand}:{regel}, oorzaak {oorzaak})', [
			'app' => 'onespace',
			'soort' => get_class($e),
			'bestand' => basename($e->getFile()),
			'regel' => $e->getLine(),
			'oorzaak' => $v === null ? '-' : get_class($v),
		]);
	}

	private function bericht(Ronde $r, Message $m, array $label): void {
		if ($r->rol === 'verzonden') {
			$this->verzonden($r, $m);
			return;
		}
		$volgbaar = Sleutels::volgbaar($m->getMessageId());
		$sleutel = $r->sleutels->bericht($r->accountId(), (string)$m->getMessageId(), (int)$m->getSentAt());
		$oud = $this->voorkeuren->lees($r->uid, 'spamStand') === 'uit' ? null : $this->opslag->oordeel($r->uid, $sleutel);
		if ($oud !== null) {
			$this->volg($r, $m, $oud);
			return;
		}
		$vers = (int)$m->getSentAt() >= max($this->voorkeuren->vanaf(), $this->tijd->getTime() - self::MAX_LEEFTIJD);
		if (!$vers || $r->rol === 'archief') {
			return;
		}
		if ($r->rol === 'ongewenst') {
			if ($volgbaar && $this->voorkeuren->lees($r->uid, 'spamStand') !== 'uit') {
				$this->inOngewenst($r, $m, $sleutel);
			}
			return;
		}
		$this->nieuw($r, $m, $sleutel, $volgbaar, $label);
	}

	private function context(Ronde $r): Context {
		return $r->context ??= $this->bouwer->maak($r->uid, $r->sleutels);
	}

	/** @return ?array{bericht: Bericht, vlaggen: list<string>} */
	private function lees(Ronde $r, Message $m): ?array {
		$r->client ??= $this->brug->client($r->account);
		return $this->brug->lees($r->client, $r->map, $m);
	}

	// ---------------------------------------------------------------- ontvangen

	private function nieuw(Ronde $r, Message $m, string $sleutel, bool $volgbaar, array $label): void {
		$stand = $this->voorkeuren->lees($r->uid, 'spamStand');
		$prio = $r->rol === 'inbox' && $volgbaar && $this->voorkeuren->lees($r->uid, 'prioriteitFilter') === 'aan';
		if ($stand === 'uit' && !$prio) {
			return;
		}
		$gelezen = $this->lees($r, $m);
		if ($gelezen === null) {
			return;
		}
		$b = $gelezen['bericht'];
		$c = $this->context($r);
		$a = Afzender::bepaal($b, $c);
		$uitkomst = Uitslag::GOED;
		if ($stand !== 'uit') {
			$u = SpamRegels::beoordeel($b, $a, $c, $this->scan($r, $m, $gelezen['omvang']), $this->tijd->getTime());
			$uitkomst = $u->uitkomst;
			$doel = $uitkomst === Uitslag::SPAM && $stand === 'verplaatsen' && $volgbaar && $r->rol === 'inbox'
				&& $this->magWeg($r, $b, $gelezen['vlaggen']) ? $this->brug->ongewenst($r->uid, $r->account) : null;
			if (!$this->opslag->nieuwOordeel($r->uid, $this->rij($r, $m, $b, $sleutel, $u, $doel !== null))) {
				return;
			}
			if ($doel !== null) {
				$this->verplaats($r, $m, $sleutel, $doel);
				return;
			}
		}
		if ($prio) {
			$this->prioriteit($r, $m, $sleutel, $label, $b, $a, $c, $uitkomst);
		}
	}

	private function rij(Ronde $r, Message $m, Bericht $b, string $sleutel, Uitslag $u, bool $weg): array {
		$antw = $b->antwoordAan[0]['email'] ?? '';
		return [
			'account_id' => $r->accountId(),
			'mailbox_id' => (int)$r->map->getId(),
			'bericht_id' => (int)$m->getId(),
			'sleutel' => $sleutel,
			'msgid_hash' => $r->sleutels->msgid((string)$m->getMessageId()),
			'afz_hash' => $r->sleutels->adres($b->vanEmail()),
			'antw_hash' => $antw === '' ? null : $r->sleutels->adres($antw),
			'uitkomst' => $u->uitkomst,
			'punten' => (int)round($u->punten * 10),
			'redenen' => Redenen::schrijf($u),
			'plaats' => $weg ? self::DOOR_ONS : self::GEWOON,
			'verplaatst' => $weg ? $this->tijd->getTime() : 0,
			'afzender' => $weg ? mb_substr($b->vanEmail(), 0, 250) : null,
			'onderwerp' => $weg ? mb_substr($b->onderwerp, 0, 250) : null,
		];
	}

	/** Na een mislukte scan vragen we het deze ronde niet nog eens: de taak mag niet per bericht op een time-out wachten. */
	private function scan(Ronde $r, Message $m, int $omvang): ?RspamdAntwoord {
		if ($r->rspamdUit || $omvang <= 0 || $omvang > RspamdClient::MAX_BERICHT || !$this->rspamd->kanScannen()) {
			return null;
		}
		$ruw = $this->ruw($r, $m);
		$uit = $ruw === null ? null : $this->rspamd->scan($ruw, $r->sleutels->gebruiker());
		$r->rspamdUit = $uit === null;
		return $uit;
	}

	private function ruw(Ronde $r, Message $m): ?string {
		$r->client ??= $this->brug->client($r->account);
		return $this->brug->ruw($r->client, $r->account, $r->map, $m);
	}

	/** De ruwe mail voor een les, alleen als het nog precies dit bericht is en niet te groot. */
	private function ruwVoorLes(Ronde $r, Message $m): callable {
		return function () use ($r, $m): ?string {
			$gelezen = $this->lees($r, $m);
			return $gelezen === null || $gelezen['omvang'] > RspamdClient::MAX_BERICHT ? null : $this->ruw($r, $m);
		};
	}

	private function magWeg(Ronde $r, Bericht $b, array $vlaggen): bool {
		$nu = $this->tijd->getTime();
		if ($b->datum !== null && $b->datum < $nu - self::MAX_LEEFTIJD) {
			return false;
		}
		// Wat de gebruiker al zag, markeerde of beantwoordde, verdwijnt niet onder zijn handen.
		if (array_intersect($vlaggen, ['\\seen', '\\flagged', '\\answered', '\\draft', '\\deleted', '$notjunk', 'nonjunk']) !== []) {
			return false;
		}
		return $this->opslag->aantalVerplaatst($r->uid, $r->accountId(), $nu - 3600) < self::MAX_PER_UUR;
	}

	private function verplaats(Ronde $r, Message $m, string $sleutel, Mailbox $doel): void {
		try {
			$this->brug->verplaats($r->account, $r->map, $m, $doel);
		} catch (\Throwable $e) {
			// Niet duidelijk of het verplaatst is: alleen nog waarschuwen en er nooit van leren.
			$oud = $this->opslag->oordeel($r->uid, $sleutel);
			if ($oud !== null) {
				$this->opslag->wijzigOordeel($r->uid, (int)$oud['id'], ['plaats' => self::ONZEKER]);
			}
			throw $e;
		}
	}

	/** Een bericht dat we al kennen staat in een andere map: bijhouden, en leren als de gebruiker het verplaatste. */
	private function volg(Ronde $r, Message $m, array $oud): void {
		$wijzig = ['bericht_id' => (int)$m->getId(), 'mailbox_id' => (int)$r->map->getId()];
		$plaats = (int)$oud['plaats'];
		$les = $this->opslag->les($r->uid, (string)$oud['sleutel']);
		// Een melding van voor de laatste keuze van de gebruiker zegt niets meer.
		$achterhaald = $les !== null && $les['bron'] !== 'antwoord' && $r->tijd < (int)$les['tijd'];
		$ruw = $this->ruwVoorLes($r, $m);
		if ($r->rol === 'ongewenst') {
			if ($plaats === self::GEWOON && !$achterhaald) {
				// Niet door ons verplaatst, dus door de gebruiker.
				$this->leraar->les($r->uid, (string)$oud['sleutel'], true, 'map', $ruw);
				$wijzig['plaats'] = self::ONGEWENST;
				$wijzig['redenen'] = '[{"c":"door_jou_spam","w":""}]';
			}
		} elseif ($plaats !== self::GEWOON) {
			$sinds = max((int)$oud['verplaatst'], (int)$oud['tijd']);
			// Dezelfde mail twee keer in één synchronisatie is geen teruggezet bericht.
			if ($r->tijd <= $sinds) {
				return;
			}
			$wijzig['plaats'] = self::GEWOON;
			if ($plaats !== self::ONZEKER && !$achterhaald) {
				$this->teruggezet($r->uid, $oud, $ruw, 'map');
				$wijzig['uitkomst'] = Uitslag::GOED;
				$wijzig['redenen'] = '[{"c":"door_jou_goed","w":""}]';
			}
		}
		$this->opslag->wijzigOordeel($r->uid, (int)$oud['id'], $wijzig);
	}

	/** De gebruiker vond het bericht goed. Verplaatsten wij het, dan vertrouwen we die afzender voortaan. */
	private function teruggezet(string $uid, array $oordeel, callable $ruw, string $bron): bool {
		$email = (string)($oordeel['afzender'] ?? '');
		if ((int)$oordeel['verplaatst'] > 0 && Adres::geldig($email)) {
			$alVast = array_filter($this->opslag->afzenders($uid), static fn (array $a): bool => $a['email'] === $email && $a['spam'] !== null);
			if ($alVast === []) {
				$this->opslag->zetAfzender($uid, $email, ['spam' => 'vertrouwd']);
			}
		}
		return $this->leraar->les($uid, (string)$oordeel['sleutel'], false, $bron, $ruw);
	}

	/** Door de mailserver in Ongewenst gezet: niet van leren, wel onthouden om "Niet ongewenst" te herkennen. */
	private function inOngewenst(Ronde $r, Message $m, string $sleutel): void {
		$gelezen = $this->lees($r, $m);
		if ($gelezen === null) {
			return;
		}
		$b = $gelezen['bericht'];
		$rij = $this->rij($r, $m, $b, $sleutel, new Uitslag(), false);
		$rij['plaats'] = self::ONGEWENST;
		$this->opslag->nieuwOordeel($r->uid, $rij);
	}

	// ---------------------------------------------------------------- vanuit de browser

	/**
	 * Ongewenst (true) of Niet ongewenst (false). Verplaatst zelf niets. Roept de browser dit aan voor het verplaatsen,
	 * dan is de mail nog op te halen; lukt het leren nu niet, dan later opnieuw.
	 *
	 * @return ?bool of dit een andere keuze is dan de vorige; null als het bericht niet van de gebruiker is
	 */
	public function markeer(string $uid, int $berichtId, bool $spam): ?bool {
		if (!$this->voorkeuren->actief($uid) || !$this->brug->beschikbaar()) {
			return null;
		}
		$m = $this->brug->bericht($uid, $berichtId);
		$plek = null;
		foreach ($m === null ? [] : $this->brug->accounts($uid) as $account) {
			$map = $this->brug->map($uid, (int)$account->getId(), (int)$m->getMailboxId());
			if ($map !== null) {
				$plek = [$account, $map];
				break;
			}
		}
		if ($plek === null) {
			return null;
		}
		[$account, $map] = $plek;
		$rol = $this->brug->rol($account, $map);
		if (!Sleutels::volgbaar($m->getMessageId()) || $rol === 'verzonden' || $rol === 'overslaan') {
			return false;
		}
		$sleutels = new Sleutels($this->voorkeuren->sleutel($uid));
		$sleutel = $sleutels->bericht((int)$account->getId(), (string)$m->getMessageId(), (int)$m->getSentAt());
		$r = new Ronde($uid, $account, $map, $rol, $this->tijd->getTime(), $sleutels);
		try {
			$oordeel = $this->opslag->oordeel($uid, $sleutel);
			if ($oordeel === null) {
				// Meteen een rij erbij, zodat het verplaatsen dat volgt niet als nieuw bericht telt.
				$gelezen = $this->lees($r, $m);
				if ($gelezen === null) {
					return false;
				}
				$this->opslag->nieuwOordeel($uid, $this->rij($r, $m, $gelezen['bericht'], $sleutel, new Uitslag(), false));
				$oordeel = $this->opslag->oordeel($uid, $sleutel);
				if ($oordeel === null) {
					return false;
				}
			}
			$wijzig = ['bericht_id' => (int)$m->getId(), 'mailbox_id' => (int)$map->getId()];
			$wijzig['redenen'] = $spam ? '[{"c":"door_jou_spam","w":""}]' : '[{"c":"door_jou_goed","w":""}]';
			if (!$spam) {
				$wijzig += ['plaats' => self::GEWOON, 'uitkomst' => Uitslag::GOED];
			}
			$this->opslag->wijzigOordeel($uid, (int)$oordeel['id'], $wijzig);
			$ruw = $this->ruwVoorLes($r, $m);
			return $spam ? $this->leraar->les($uid, $sleutel, true, 'knop', $ruw) : $this->teruggezet($uid, $oordeel, $ruw, 'knop');
		} finally {
			try {
				$r->client?->logout();
			} catch (\Throwable) {
			}
		}
	}
}
