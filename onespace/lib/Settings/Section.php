<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Settings;

use OCA\OneSpace\AppInfo\Application;
use OCP\IURLGenerator;
use OCP\Settings\IIconSection;

final class Section implements IIconSection {
    public function __construct(private IURLGenerator $urls) {
    }

    public function getID(): string {
        return Application::ID;
    }

    public function getName(): string {
        return 'OneSpace';
    }

    public function getPriority(): int {
        return 80;
    }

    public function getIcon(): string {
        return $this->urls->imagePath(Application::ID, 'app.svg');
    }
}
