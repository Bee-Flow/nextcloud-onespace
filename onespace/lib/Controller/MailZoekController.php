<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Service\Filter\MailBrug;
use OCA\OneSpace\Mail\Service\MailCompatibility;
use OCP\App\IAppManager;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataResponse;
use OCP\IRequest;
use OCP\IUserSession;

/**
 * Eén filter, één eigen account, een begrensd aantal mappen. De sessie bepaalt
 * de gebruiker. Dezelfde CSRF-controle als voor andere POST-verzoeken.
 */
class MailZoekController extends Controller {
	public function __construct(
		IRequest $request,
		private IUserSession $sessie,
		private IAppManager $apps,
		private MailBrug $brug,
	) {
		parent::__construct(Application::ID, $request);
	}

	/** Alleen de eerste pagina van de eigen postvakken, zonder IMAP-verkeer. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 60)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/postvak')]
	public function postvak(bool $prioriteit, bool $gesprekken, bool $overige = false, ?int $mapId = null, ?int $limiet = null, bool $tellers = false): DataResponse {
		$gebruiker = $this->sessie->getUser();
		if (!MailAccess::mayProcess($this->apps, $gebruiker)) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		if (($prioriteit && $overige) || ($mapId !== null && $mapId < 1)
			|| ($limiet !== null && !in_array($limiet, [30, 60, 100], true))) {
			return new DataResponse([], Http::STATUS_BAD_REQUEST);
		}
		$antwoord = [];
		if (MailCompatibility::supports($this->apps->getAppVersion('mail'))) {
			try {
				$antwoord = $this->brug->postvak($gebruiker->getUID(), $prioriteit, $gesprekken, $overige, $mapId, $limiet, $tellers);
			} catch (\Throwable) {
				// De browser gebruikt dan de gewone Mail-route.
			}
		}
		return new DataResponse($antwoord, Http::STATUS_OK, ['Cache-Control' => 'private, no-store']);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 240, period: 60)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/zoeken')]
	public function bundel(int $accountId, array $mappen, string $filter, int $limiet, ?int $cursor = null, ?int $grensId = null): DataResponse {
		$gebruiker = $this->sessie->getUser();
		if (!MailAccess::mayProcess($this->apps, $gebruiker)) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		if (!$this->geldig($accountId, $mappen, $filter, $limiet, $cursor, $grensId)) {
			return new DataResponse([], Http::STATUS_BAD_REQUEST);
		}
		if (!MailCompatibility::bundles($this->apps->getAppVersion('mail'))) {
			return new DataResponse([], Http::STATUS_NOT_IMPLEMENTED);
		}
		try {
			$antwoord = $this->brug->zoek($gebruiker->getUID(), $accountId, $mappen, $filter, $limiet, $cursor, $grensId);
		} catch (\Throwable) {
			// Bij een veranderde interne Mail-API blijft de gewone route beschikbaar.
			return new DataResponse([], Http::STATUS_SERVICE_UNAVAILABLE);
		}
		if ($antwoord === null) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		return new DataResponse($antwoord, Http::STATUS_OK, ['Cache-Control' => 'private, no-store']);
	}

	private function geldig(int $accountId, array $mappen, string $filter, int $limiet, ?int $cursor, ?int $grensId): bool {
		if ($accountId < 1 || !array_is_list($mappen) || !$mappen || count($mappen) > 8
			|| $limiet < 1 || count($mappen) * $limiet > 400
			|| ($cursor !== null && (count($mappen) !== 1 || $cursor < 1 || $cursor > 253402300799))
			|| ($grensId !== null && ($cursor === null || $grensId < 1))
			|| $filter === '' || strlen($filter) > 4096) {
			return false;
		}
		$gezien = [];
		foreach ($mappen as $id) {
			if (!is_int($id) || $id < 1 || isset($gezien[$id])) {
				return false;
			}
			$gezien[$id] = true;
		}
		// Alleen de door zoek.js gebruikte velden. Geen vrije IMAP- of SQL-opdrachten.
		$delen = explode(' ', $filter);
		if (count($delen) > 24) {
			return false;
		}
		$tekst = false;
		foreach ($delen as $deel) {
			if (!preg_match('/^(?:(?:subject|from|to|body):[^:\s]+|match:(?:anyof|allof)|is:(?:starred|unread)|flags:attachments|tags:[0-9]+|(?:start|end):-?[0-9]{1,12})$/D', $deel)
				|| preg_match('/[\x00-\x1f\x7f]/', rawurldecode($deel))) {
				return false;
			}
			$tekst = $tekst || str_starts_with($deel, 'body:');
		}
		// Alleen verder bladeren in de kopregels van één map mag meer dan
		// 100 kandidaten tegelijk opleveren. Het totaal blijft maximaal 400.
		return (!$tekst || count($mappen) <= 4) && ($limiet <= 100 || ($cursor !== null && !$tekst));
	}
}
