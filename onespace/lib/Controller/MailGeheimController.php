<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Db\GeheimOpslag;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\AnonRateLimit;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataResponse;
use OCP\AppFramework\Http\StandaloneTemplateResponse;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IRequest;
use OCP\IURLGenerator;
use OCP\IUserSession;

class MailGeheimController extends Controller {
	private const PRIVE = [
		'Cache-Control' => 'private, no-store',
		'Referrer-Policy' => 'no-referrer',
		'X-Robots-Tag' => 'noindex, nofollow, noarchive, nosnippet',
	];

	public function __construct(IRequest $request, private IUserSession $sessie, private GeheimOpslag $opslag, private IURLGenerator $urls, private \OCP\App\IAppManager $apps) {
		parent::__construct(Application::ID, $request);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 30, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/geheimen')]
	public function maak(string $hash, string $pakket, int $duur, int $versie = 1): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		if (!MailAccess::mayProcess($this->apps, $this->sessie->getUser())) {
			return new DataResponse([], 403, self::PRIVE);
		}
		// IV en tag, tekst, bij V2 ook twee lengtes, bestandsnaam en bestand.
		$max = 28 + 8192 + ($versie === 2 ? 4 + 1024 + 10 * 1024 * 1024 : 0);
		if (!in_array($duur, [900, 3600, 14400, 86400, 259200, 604800], true)
			|| !in_array($versie, [1, 2], true)
			|| !preg_match('/^[a-f0-9]{64}$/D', $hash)
			|| strlen($pakket) > intdiv($max * 4 + 2, 3) || !preg_match('/^[A-Za-z0-9_-]+$/D', $pakket)) {
			return new DataResponse([], 400, self::PRIVE);
		}
		$bytes = base64_decode(strtr($pakket, '-_', '+/'), true);
		if ($bytes === false || strlen($bytes) < ($versie === 2 ? 33 : 29) || strlen($bytes) > $max) {
			return new DataResponse([], 400, self::PRIVE);
		}
		unset($bytes);
		try {
			$data = $this->opslag->maak($uid, $hash, $pakket, $duur);
		} catch (\OverflowException) {
			return new DataResponse(['fout' => 'opslag'], 413, self::PRIVE);
		} catch (\OCP\Lock\LockedException) {
			return new DataResponse([], 409, self::PRIVE);
		} catch (\OCP\DB\Exception $e) {
			if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				throw $e;
			}
			return new DataResponse([], 409, self::PRIVE);
		}
		return new DataResponse($data, 201, self::PRIVE);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail/geheimen')]
	public function actief(): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		return !MailAccess::mayProcess($this->apps, $this->sessie->getUser()) ? new DataResponse([], 403, self::PRIVE)
			: new DataResponse($this->opslag->actief($uid), 200, self::PRIVE);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/mail/geheimen/{id}')]
	public function intrekken(string $id): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		if ($uid === null || !preg_match('/^[1-9][0-9]{0,17}$/D', $id)) {
			return new DataResponse([], 400, self::PRIVE);
		}
		$this->opslag->wis($uid, $id);
		return new DataResponse([], 200, self::PRIVE);
	}

	// Dezelfde lege pagina voor elk bezoek. Een voorvertoning verbruikt niets.
	#[PublicPage]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail/geheim')]
	public function pagina(): TemplateResponse {
		return new StandaloneTemplateResponse(Application::ID, 'mail-share', [
			'script' => $this->urls->linkTo(Application::ID, 'js/mail-share.js'),
			'stijl' => $this->urls->linkTo(Application::ID, 'css/mail-share.css'),
			'neem' => $this->urls->linkToRoute('onespace.mailgeheim.neem'),
		], TemplateResponse::RENDER_AS_BLANK, 200, self::PRIVE);
	}

	#[PublicPage]
	#[AnonRateLimit(limit: 30, period: 60)]
	#[UserRateLimit(limit: 30, period: 60)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/geheim/open')]
	public function neem(string $bewijs = ''): DataResponse {
		if (!preg_match('/^[A-Za-z0-9_-]{43}$/D', $bewijs)
			|| !str_starts_with(strtolower($this->request->getHeader('Content-Type')), 'application/json')
			|| $this->request->getHeader('X-Geheim-Open') !== '1') {
			return new DataResponse([], 400, self::PRIVE);
		}
		$pakket = $this->opslag->neem($bewijs);
		return $pakket === null ? new DataResponse([], 410, self::PRIVE)
			: new DataResponse(['pakket' => $pakket], 200, self::PRIVE);
	}
}
