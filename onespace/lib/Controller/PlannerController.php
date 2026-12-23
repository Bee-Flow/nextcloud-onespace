<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Service\Planner\PlannerError;
use OCA\OneSpace\Service\Planner\Input;
use OCA\OneSpace\Service\Planner\YouTrackImport;
use OCA\OneSpace\Service\PlannerService;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\DataDownloadResponse;
use OCP\AppFramework\Http\DataResponse;
use OCP\AppFramework\Http\Response;
use OCP\IRequest;

/** All routes use Nextcloud's session and request-token protection. */
final class PlannerController extends Controller {
    private const NO_STORE = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];

    public function __construct(
        IRequest $request, private PlannerService $planner, private LanguageCatalog $catalog,
        private YouTrackImport $youTrack,
    ) {
        parent::__construct(Application::ID, $request);
    }

    private function respond(callable $run): Response {
        try {
            $result = $run();
            return $result instanceof Response ? $result : new DataResponse($result, 200, self::NO_STORE);
        } catch (PlannerError $error) {
            return new DataResponse([
                'error' => $this->catalog->t($error->getMessage(), $error->parameters),
                'code' => $error->reason, 'version' => $error->revision,
            ], $error->status, self::NO_STORE);
        }
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/planner/boards')]
    public function boards(int $details = 0, int $assigned = 0, string $limit = '', string $after = ''): Response {
        return $this->respond(function () use ($details, $assigned, $limit, $after) {
            if ($limit !== '' && !preg_match('/^(?:[1-9][0-9]?|100)$/D', $limit)) {
                throw new PlannerError('Ongeldige invoer.');
            }
            if ($after !== '' && ($limit === '' || !preg_match('/^[a-f0-9]{24}$/D', $after))) {
                throw new PlannerError('Ongeldige verwijzing.');
            }
            return $this->planner->boards($details === 1, $assigned === 1, (int)$limit, $after);
        });
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/planner/boards/{boardId}')]
    public function board(string $boardId, int $since = 0): Response {
        return $this->respond(fn () => $this->planner->board($boardId, $since));
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/planner/people')]
    public function people(string $q = ''): Response {
        return $this->respond(fn () => $this->planner->people($q));
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/planner/boards')]
    public function create(
        string $title = '', string $color = '#1866C9', string $description = '', string $template = 'kanban',
        ?array $seed = null, string $copyFrom = '', bool $withCards = false,
    ): Response {
        return $this->respond(fn () => $this->planner->create(
            $title, $color, $description, $template, $seed, $copyFrom, $withCards,
        ));
    }

    #[NoAdminRequired]
    #[UserRateLimit(limit: 30, period: 60)]
    #[FrontpageRoute(verb: 'POST', url: '/planner/import/youtrack/{operation}')]
    public function youTrack(
        string $operation, mixed $url = '', #[\SensitiveParameter] mixed $token = '',
        mixed $boardId = '', mixed $sprintId = '',
    ): Response {
        return $this->respond(fn () => $this->youTrack->read($operation, $url, $token, $boardId, $sprintId));
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/planner/boards/{boardId}')]
    public function command(string $boardId, mixed $version = 0, mixed $action = '', mixed $data = []): Response {
        return $this->respond(fn () => $this->planner->command(
            $boardId, Input::version($version), Input::text($action, 50), Input::record($data),
        ));
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/planner/boards/{boardId}/files')]
    public function upload(string $boardId, mixed $version = 0, string $cardId = ''): Response {
        return $this->respond(fn () => $this->planner->upload(
            $boardId, Input::version($version), $cardId, $this->request->getUploadedFile('file'),
        ));
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/planner/boards/{boardId}/files/{fileId}')]
    public function download(string $boardId, string $fileId): Response {
        return $this->respond(function () use ($boardId, $fileId) {
            [$bytes, $name] = $this->planner->download($boardId, $fileId);
            return new DataDownloadResponse($bytes, $name, 'application/octet-stream', 200, self::NO_STORE);
        });
    }
}
