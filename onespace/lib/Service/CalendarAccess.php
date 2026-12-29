<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\IConfig;
use OCP\IUser;

/** The built-in calendar uses Nextcloud DAV directly. Honour Calendar group restrictions. */
final class CalendarAccess {
    public function __construct(private IAppManager $apps, private IConfig $config) {
    }

    public function allowed(?IUser $user): bool {
        return $user !== null && $user->isEnabled()
            && $this->apps->isEnabledForUser(Application::ID, $user)
            && $this->apps->isEnabledForUser('dav', $user)
            && !$this->apps->isEnabledForUser('beeflow_mail', $user)
            && $this->config->getSystemValueBool('onespace.calendar.enabled', true)
            && (!$this->apps->isEnabledForAnyone('calendar') || $this->apps->isEnabledForUser('calendar', $user));
    }
}
