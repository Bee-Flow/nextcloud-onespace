<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataResponse;
use OCP\Config\IUserConfig;
use OCA\OneSpace\Mail\Service\MailPreferences;
use OCP\IRequest;
use OCP\IUserSession;

/**
 * Meerdere handtekeningen per account (sinds 1.5.0). Eén JSON-waarde per gebruiker, "lazy" bewaard: met
 * logo's kan die groot zijn en hoeft dan niet bij elk verzoek van de gebruiker mee geladen te worden.
 * De standaardhandtekening schrijft de browser zelf ook naar het account in Nextcloud Mail.
 */
class MailHandtekeningController extends Controller {
	public const SLEUTEL = 'handtekeningen';
	/** Ruim boven wat de browser toelaat (zie src/handtekeningen.js, MAX_TOTAAL). */
	private const MAX = 1500000;

	public function __construct(
		IRequest $request,
		private MailPreferences $mailPreferences,
		private IUserSession $sessie,
		private IUserConfig $config,
		private \OCP\App\IAppManager $apps,
	) {
		parent::__construct(Application::ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail/handtekeningen')]
	public function lees(): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		if (!MailAccess::mayProcess($this->apps, $this->sessie->getUser())) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		return new DataResponse(['handtekeningen' => $this->mailPreferences->read($uid, self::SLEUTEL, '{}', true)]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 60)]
	#[FrontpageRoute(verb: 'PUT', url: '/mail/handtekeningen')]
	public function bewaar(string $handtekeningen = ''): DataResponse {
		$uid = $this->sessie->getUser()?->getUID();
		if (!MailAccess::mayProcess($this->apps, $this->sessie->getUser())) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		if (strlen($handtekeningen) > self::MAX) {
			return new DataResponse(['fout' => 'te groot'], Http::STATUS_REQUEST_ENTITY_TOO_LARGE);
		}
		$data = json_decode($handtekeningen, true);
		// Alleen een object met een object "accounts"
		if (!is_array($data) || array_is_list($data) || !isset($data['accounts']) || !is_array($data['accounts'])
			|| ($data['accounts'] !== [] && array_is_list($data['accounts']))) {
			return new DataResponse(['fout' => 'ongeldig'], Http::STATUS_BAD_REQUEST);
		}
		$this->config->setValueString($uid, Application::ID, self::SLEUTEL, $handtekeningen, true);
		return new DataResponse([]);
	}
}
