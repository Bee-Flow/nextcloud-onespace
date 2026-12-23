<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\Extensions\PanelAccess;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Service\Planner\PlannerError;
use OCA\OneSpace\Service\Planner\YouTrackAddresses;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\PasswordConfirmationRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataResponse;
use OCP\IRequest;
use OCP\IURLGenerator;

final class YouTrackAddressController extends Controller {
    private const HEADERS = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];

    public function __construct(
        IRequest $request, private YouTrackAddresses $addresses, private PanelAccess $access,
        private IURLGenerator $urls, private LanguageCatalog $catalog,
    ) {
        parent::__construct(Application::ID, $request);
    }

    #[NoAdminRequired]
    #[UserRateLimit(limit: 90, period: 60)]
    #[FrontpageRoute(verb: 'POST', url: '/planner/youtrack/check-address')]
    public function check(mixed $url = ''): DataResponse {
        return $this->respond(fn () => $this->addresses->check($url) + [
            'settingsUrl' => $this->access->admin()
                ? $this->urls->linkToRoute('settings.AdminSettings.index', ['section' => Application::ID]) . '#onespace-youtrack-addresses'
                : null,
        ]);
    }

    #[FrontpageRoute(verb: 'GET', url: '/planner/youtrack/addresses')]
    public function index(): DataResponse {
        return $this->admin(fn () => ['addresses' => $this->addresses->list()]);
    }

    #[PasswordConfirmationRequired(strict: true)]
    #[UserRateLimit(limit: 30, period: 60)]
    #[FrontpageRoute(verb: 'POST', url: '/planner/youtrack/addresses')]
    public function change(mixed $url = '', mixed $allow = null): DataResponse {
        return $this->admin(fn () => $this->addresses->change($url, $allow));
    }

    private function admin(callable $run): DataResponse {
        return $this->respond(function () use ($run) {
            if (!$this->access->admin()) {
                throw PlannerError::denied();
            }
            return $run();
        });
    }

    private function respond(callable $run): DataResponse {
        try {
            return new DataResponse($run(), 200, self::HEADERS);
        } catch (PlannerError $error) {
            return new DataResponse([
                'error' => $this->catalog->t($error->getMessage(), $error->parameters), 'code' => $error->reason,
            ], $error->status, self::HEADERS);
        }
    }
}
