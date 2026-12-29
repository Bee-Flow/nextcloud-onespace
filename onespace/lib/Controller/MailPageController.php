<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Service\MailCompatibility;
use OCA\OneSpace\Mail\Service\Search\Scope;
use OCP\App\IAppManager;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCA\OneSpace\Service\CalendarAccess;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\ContentSecurityPolicy;
use OCP\AppFramework\Http\DataResponse;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCA\OneSpace\Mail\Service\MailPreferences;
use OCP\IConfig;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\Util;

/**
 * Levert de pagina en de begininstellingen voor de Vue-app. De browser
 * gebruikt de Mail-API en de aparte zoekroute met de huidige sessie.
 * Deze controller haalt geen berichten of wachtwoorden op.
 */
class MailPageController extends Controller {
	public function __construct(
		IRequest $request,
		private MailPreferences $mailPreferences,
		private IInitialState $initialState,
		private IUserSession $userSession,
		private IConfig $config,
		private IAppManager $appManager,
		private Scope $scope,
		private CalendarAccess $calendar,
	) {
		parent::__construct(Application::ID, $request);
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail')]
	public function index(): TemplateResponse|DataResponse {
		return $this->renderWorkspace(false);
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/calendar')]
	public function calendar(): TemplateResponse|DataResponse {
		return $this->renderWorkspace(true);
	}

	private function renderWorkspace(bool $calendarOnly): TemplateResponse|DataResponse {
		$user = $this->userSession->getUser();
		$hasCalendar = $this->calendar->allowed($user);
		if ($calendarOnly ? !$hasCalendar : !MailAccess::mayProcess($this->appManager, $user)) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		$uid = $user->getUID();
		$actief = fn (string $app): bool => $user !== null && $this->appManager->isEnabledForUser($app, $user);

		$this->initialState->provideInitialState('gebruiker', [
			'uid' => $uid,
			'naam' => $user?->getDisplayName() ?? $uid,
			'email' => $user?->getEMailAddress() ?? '',
		]);
		$version = !$calendarOnly ? $this->appManager->getAppVersion('mail') : null;
		$this->initialState->provideInitialState('apps', [
			'mail' => $version,
			'fastMail' => MailCompatibility::supports($version ?? ''),
			'bundles' => MailCompatibility::bundles($version ?? ''),
			'localSearch' => $version !== null && $this->scope->configured(),
			'calendar' => $hasCalendar,
			'calendarOnly' => $calendarOnly,
			'contacts' => $actief('contacts'),
			'spreed' => $actief('spreed'),
			'localWriting' => $this->config->getSystemValueBool('onespace.mail.local_writing', false),
		]);
		if (!$calendarOnly) {
			$this->initialState->provideInitialState('voorkeuren', $this->mailPreferences->read($uid, 'voorkeuren'));
			$this->initialState->provideInitialState('handtekeningen',
				$this->mailPreferences->read($uid, MailHandtekeningController::SLEUTEL, '{}', true));
		}
		if ($hasCalendar) {
			$this->provideCalendar($uid, $actief('calendar'), $actief('spreed'));
		}

		Util::addScript(Application::ID, 'mail');
		Util::addStyle(Application::ID, 'mail');
		$response = new TemplateResponse(Application::ID, 'mail');
		if (!$calendarOnly) {
			// Mail's sanitized reading pane and local PDF preview.
			$csp = new ContentSecurityPolicy();
			$csp->addAllowedFrameDomain("'self'");
			$csp->addAllowedFrameDomain('blob:');
			$response->setContentSecurityPolicy($csp);
		}
		return $response;
	}

	private function provideCalendar(string $uid, bool $publicCalendar, bool $talk): void {
		// Agenda: eigen voorkeuren; bij de eerste start alleen-lezen overnemen van de vorige agenda
		$agenda = $this->mailPreferences->read($uid, 'agendaVoorkeuren', '');
		if ($agenda === '') {
			$agenda = $this->config->getUserValue($uid, 'beeflow_agenda', 'voorkeuren', '{}');
		}
		$this->initialState->provideInitialState('agendaVoorkeuren', $agenda);
		$this->initialState->provideInitialState('talk', $talk);
		// Openbare agendalink: de leesbare weergave van de Agenda-app (/apps/calendar/p/<token>)
		$this->initialState->provideInitialState('calendar', $publicCalendar);
		$zone = $this->config->getUserValue($uid, 'core', 'timezone', '');
		if ($zone === '') {
			$zone = $this->config->getAppValue(Application::ID, 'tijdzone', $this->config->getSystemValueString('default_timezone', ''));
		}
		if (in_array($zone, \DateTimeZone::listIdentifiers(\DateTimeZone::ALL_WITH_BC), true)) {
			$this->initialState->provideInitialState('tijdzone', $zone);
		}
	}

	/**
	 * De eigen voorkeuren van de ingelogde gebruiker, als JSON-tekst (alleen lezen; schrijven gaat via de
	 * provisioning-API). Zo kan de browser vlak voor het opslaan samenvoegen met wat een ander tabblad of
	 * apparaat intussen bewaarde.
	 */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/mail/voorkeuren')]
	public function voorkeuren(): DataResponse {
		$user = $this->userSession->getUser();
		$uid = $user?->getUID();
		if (!MailAccess::mayProcess($this->appManager, $user)) {
			return new DataResponse([], Http::STATUS_FORBIDDEN);
		}
		return new DataResponse([
			'voorkeuren' => $this->mailPreferences->read($uid, 'voorkeuren'),
		]);
	}
}
