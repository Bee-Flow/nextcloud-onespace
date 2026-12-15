<?php
declare(strict_types=1);
// SPDX-FileCopyrightText: 2026 Bee Flow B.V.
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IRequest;
use OCP\IURLGenerator;

final class PageController extends Controller {
    public function __construct(
        IRequest $request,
        private IAppManager $apps,
        private IURLGenerator $urls,
    ) {
        parent::__construct(Application::APP_ID, $request);
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function index(): TemplateResponse {
        $links = [];
        foreach (['files' => 'files.view.index', 'dashboard' => 'dashboard.dashboard.index'] as $id => $route) {
            if ($this->apps->isEnabledForUser($id)) {
                $links[$id] = $this->urls->linkToRoute($route);
            }
        }
        return new TemplateResponse(Application::APP_ID, 'index', ['links' => $links]);
    }
}
