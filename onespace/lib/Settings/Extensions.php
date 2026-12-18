<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Settings;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\Extensions\PanelAccess;
use OCA\OneSpace\Service\LanguageCatalog;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\Settings\ISettings;
use OCP\Util;

final class Extensions implements ISettings {
    public function __construct(
        private PanelAccess $access,
        private IInitialState $state,
        private LanguageCatalog $catalog,
    ) {
    }

    public function getSection(): ?string {
        return $this->access->admin() ? Application::ID : null;
    }

    public function getPriority(): int {
        return 10;
    }

    public function getForm(): TemplateResponse {
        if ($this->access->admin()) {
            $this->state->provideInitialState('extensions', $this->catalog->forPage(true, true));
            Util::addScript(Application::ID, 'extensions');
            Util::addStyle(Application::ID, 'extensions');
        }
        return new TemplateResponse(Application::ID, 'extensions', [], '');
    }
}
