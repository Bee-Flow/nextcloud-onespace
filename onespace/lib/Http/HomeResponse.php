<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Http;

use OCA\OneSpace\AppInfo\Application;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IURLGenerator;

final class HomeResponse extends TemplateResponse {
    public function __construct(private IURLGenerator $urls) {
        parent::__construct(Application::ID, 'index');
    }

    public function render(): string {
        $page = parent::render();
        // WebKit can fetch the dynamic app manifest without credentials. For a
        // group-only app this produces a throttled 404 and sometimes a new session.
        // On this page use Nextcloud's own static, session-free manifest.
        $original = $this->urls->imagePath(Application::ID, 'manifest.json');
        if (!str_contains($original, '/apps/theming/manifest/')) {
            return $page;
        }
        $static = htmlspecialchars($this->urls->getWebroot() . '/core/img/manifest.json', ENT_QUOTES, 'UTF-8');
        return str_replace(
            '<link rel="manifest" href="' . $original . '"',
            '<link rel="manifest" href="' . $static . '"',
            $page,
        );
    }
}
