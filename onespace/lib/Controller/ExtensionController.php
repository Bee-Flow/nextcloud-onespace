<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\Extensions\ExtensionError;
use OCA\OneSpace\Service\Extensions\ExtensionManager;
use OCA\OneSpace\Service\Extensions\PanelAccess;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\PasswordConfirmationRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\IRequest;
use Psr\Log\LoggerInterface;

/** Native admin and CSRF middleware apply to every route, including the read-only ones. */
final class ExtensionController extends Controller {
    private const HEADERS = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];

    public function __construct(
        IRequest $request,
        private PanelAccess $access,
        private ExtensionManager $extensions,
        private LoggerInterface $logger,
    ) {
        parent::__construct(Application::ID, $request);
    }

    private function respond(callable $run): DataResponse {
        if (!$this->access->admin()) {
            return new DataResponse(['code' => 'admin'], 403, self::HEADERS);
        }
        try {
            return new DataResponse($run(), 200, self::HEADERS);
        } catch (ExtensionError $error) {
            return new DataResponse(['code' => $error->getMessage()], $error->status, self::HEADERS);
        } catch (\Throwable $error) {
            $this->logger->error('OneSpace could not manage an extension', ['exception' => $error]);
            return new DataResponse(['code' => 'failed'], 500, self::HEADERS);
        }
    }

    #[FrontpageRoute(verb: 'GET', url: '/extensions')]
    public function index(): DataResponse {
        return $this->respond(fn () => $this->extensions->index());
    }

    #[FrontpageRoute(verb: 'GET', url: '/extensions/groups')]
    public function groups(string $search = ''): DataResponse {
        return $this->respond(fn () => $this->access->search($search));
    }

    #[FrontpageRoute(verb: 'POST', url: '/extensions/{id}/check')]
    public function check(string $id): DataResponse {
        return $this->respond(fn () => $this->extensions->check($id));
    }

    #[PasswordConfirmationRequired(strict: true)]
    #[FrontpageRoute(verb: 'POST', url: '/extensions/{id}/change')]
    public function change(
        string $id, string $revision, string $action, string $version = '', string $audience = '', array $groups = [],
    ): DataResponse {
        return $this->respond(fn () => $this->extensions->change($id, $revision, $action, $version, $audience, $groups));
    }
}
