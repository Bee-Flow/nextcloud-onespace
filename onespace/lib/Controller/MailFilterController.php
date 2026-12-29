<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\OneSpace\Mail\Service\Filter\Adres;
use OCA\OneSpace\Mail\Service\Filter\MailBrug;
use OCA\OneSpace\Mail\Service\Filter\Redenen;
use OCA\OneSpace\Mail\Service\Filter\RspamdClient;
use OCA\OneSpace\Mail\Service\Filter\Verwerker;
use OCA\OneSpace\Mail\Service\Filter\Voorkeuren;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataResponse;
use OCP\IRequest;
use OCP\IUserSession;
use Psr\Log\LoggerInterface;

/**
 * Filters (spam, prioriteit, contacten) voor de ingelogde gebruiker. CSRF-controle staat aan; alles wordt tegen de
 * eigen accounts gecontroleerd. Verplaatsen doet de browser via de API van Mail.
 */
class MailFilterController extends Controller {
	/** min_learns in de Rspamd-configuratie: daaronder doet het lerende deel niet mee. */
	private const NODIG = 20;
	private const UITKOMST = ['goed', 'twijfel', 'spam'];

	public function __construct(
		IRequest $request,
		private IUserSession $sessie,
		private FilterOpslag $opslag,
		private MailBrug $brug,
		private Verwerker $verwerker,
		private Voorkeuren $voorkeuren,
		private RspamdClient $rspamd,
		private LoggerInterface $log,
	) {
		parent::__construct(Application::ID, $request);
	}

	/** @param callable(string): DataResponse $werk */
	private function voor(callable $werk): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		if ($uid === null) {
			return new DataResponse([], Http::STATUS_UNAUTHORIZED);
		}
		try {
			if (!$this->brug->beschikbaar() || !$this->voorkeuren->actief($uid)) {
				return new DataResponse(['fout' => 'niet_beschikbaar'], Http::STATUS_SERVICE_UNAVAILABLE);
			}
			return $werk($uid);
		} catch (\Throwable $e) {
			$this->log->warning('Mailfilter: verzoek mislukt ({soort}, {bestand}:{regel})', [
				'app' => Application::ID, 'soort' => get_class($e), 'bestand' => basename($e->getFile()), 'regel' => $e->getLine(),
			]);
			return new DataResponse(['fout' => 'mislukt'], Http::STATUS_INTERNAL_SERVER_ERROR);
		}
	}

	#[NoAdminRequired]
	public function oordeel(string $ids = ''): DataResponse {
		return $this->voor(function (string $uid) use ($ids): DataResponse {
			$lijst = array_values(array_unique(array_filter(array_map('intval', explode(',', substr($ids, 0, 4000))), static fn (int $i): bool => $i > 0)));
			$lijst = array_slice($lijst, 0, 100);
			// Alleen id's die nu echt van deze gebruiker zijn
			$eigen = $this->brug->labelStand($uid, $lijst);
			$uit = [];
			foreach ($eigen === [] ? [] : $this->opslag->oordelenVan($uid, array_keys($eigen)) as $o) {
				$uit[(string)$o['bericht_id']] = [
					'uitkomst' => self::UITKOMST[(int)$o['uitkomst']] ?? 'goed',
					'redenen' => Redenen::lees($o['redenen']),
					'verplaatst' => (int)$o['verplaatst'] > 0,
				];
			}
			return new DataResponse(['oordelen' => (object)$uit]);
		});
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 60)]
	public function spam(int $id, ?bool $spam = null): DataResponse {
		return $this->voor(function (string $uid) use ($id, $spam): DataResponse {
			if ($spam === null) {
				return new DataResponse(['fout' => 'invoer'], Http::STATUS_BAD_REQUEST);
			}
			$r = $this->verwerker->markeer($uid, $id, $spam);
			if ($r === null) {
				return new DataResponse(['fout' => 'onbekend_bericht'], Http::STATUS_NOT_FOUND);
			}
			return new DataResponse(['veranderd' => $r] + $this->leerstand($uid));
		});
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 60)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/filter/afzender')]
	public function afzender(string $email, ?string $spam = null, ?string $prioriteit = null): DataResponse {
		return $this->voor(function (string $uid) use ($email, $spam, $prioriteit): DataResponse {
			$email = Adres::normaal($email);
			$domein = str_starts_with($email, '@');
			$adres = $domein ? 'x' . $email : $email;
			if (strlen($email) > 190 || !Adres::geldig($adres)
				|| $spam !== null
				|| !in_array($prioriteit, [null, 'prioriteit', 'overige'], true)) {
				return new DataResponse(['fout' => 'invoer'], Http::STATUS_BAD_REQUEST);
			}
			$d = Adres::domein($adres);
			$eigen = $this->brug->eigenAdressen($uid);
			$eigenDomein = in_array(Adres::org($d), array_map(static fn (string $e): string => Adres::org(Adres::domein($e)), $eigen), true);
			// Heel gmail.com of de eigen organisatie wegzetten of blind vertrouwen is nooit de bedoeling.
			if (($domein && Adres::isOpenbaar($d)) || ($spam === 'spam' && (in_array($email, $eigen, true) || ($domein && $eigenDomein)))) {
				return new DataResponse(['fout' => 'niet_toegestaan'], Http::STATUS_BAD_REQUEST);
			}
			$mee = $this->request->getParams();
			$wijzig = [];
			foreach (['prioriteit' => $prioriteit] as $k => $v) {
				if (array_key_exists($k, $mee)) {
					$wijzig[$k] = $v;
				}
			}
			if ($wijzig === []) {
				return new DataResponse(['fout' => 'invoer'], Http::STATUS_BAD_REQUEST);
			}
			$email = $domein ? '@' . $d : $email;
			$bestaand = array_column($this->opslag->afzenders($uid), 'prioriteit', 'email');
			if (count($bestaand) >= 2000 && !array_key_exists($email, $bestaand)) {
				return new DataResponse(['fout' => 'vol'], Http::STATUS_BAD_REQUEST);
			}
			$this->opslag->zetAfzender($uid, $email, $wijzig);
			return new DataResponse([
				'afzenders' => $this->afzenders($uid),
				'vorigePrioriteit' => $bestaand[$email] ?? null,
			]);
		});
	}

	#[NoAdminRequired]
	public function lijst(): DataResponse {
		return $this->voor(function (string $uid): DataResponse {
			$rijen = $this->opslag->verplaatst($uid);
			$bestaat = [];
			foreach (array_chunk(array_map(static fn (array $o): int => (int)$o['bericht_id'], $rijen), 500) as $deel) {
				$bestaat += $this->brug->labelStand($uid, $deel);
			}
			return new DataResponse([
				'verplaatst' => array_map(static fn (array $o): array => [
					// null: de map Ongewenst is nog niet gesynchroniseerd, of het bericht is weg
					'id' => isset($bestaat[(int)$o['bericht_id']]) ? (int)$o['bericht_id'] : null,
					'accountId' => (int)$o['account_id'],
					'mailboxId' => (int)$o['mailbox_id'],
					'afzender' => (string)$o['afzender'],
					'onderwerp' => (string)$o['onderwerp'],
					'tijd' => (int)$o['verplaatst'],
					'staat' => match ((int)$o['plaats']) {
						Verwerker::GEWOON => 'teruggezet',
						Verwerker::ONZEKER => 'onzeker',
						default => 'verplaatst',
					},
					'redenen' => Redenen::lees($o['redenen']),
				], $rijen),
				'afzenders' => $this->afzenders($uid),
			]);
		});
	}

	private function afzenders(string $uid): array {
		return array_map(static fn (array $a): array => [
			'email' => (string)$a['email'], 'spam' => $a['spam'], 'prioriteit' => $a['prioriteit'],
		], $this->opslag->afzenders($uid));
	}

	private function leerstand(string $uid): array {
		[$spam, $goed] = $this->opslag->geleerd($uid);
		[$wacht, $opgegeven] = $this->opslag->openstaand($uid);
		return [
			'geleerd' => ['spam' => $spam, 'goed' => $goed, 'wacht' => $wacht, 'mislukt' => $opgegeven],
			'nodig' => self::NODIG,
			'teltMee' => $spam >= self::NODIG && $goed >= self::NODIG,
		];
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail/filter/stand')]
	public function stand(): DataResponse {
		return $this->voor(function (string $uid): DataResponse {
			$voorkeuren = [];
			foreach (array_keys(Voorkeuren::WAARDEN) as $naam) {
				$voorkeuren[$naam] = $this->voorkeuren->lees($uid, $naam);
			}
			return new DataResponse([
				'voorkeuren' => $voorkeuren,
				'vanaf' => $this->voorkeuren->vanaf(),
			]);
		});
	}
}
