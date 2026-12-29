<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\IUser;

final class MailAccess {
	public static function mayProcess(IAppManager $apps, ?IUser $user): bool {
		return $user !== null && $user->isEnabled()
			&& $apps->isEnabledForUser(Application::ID, $user)
			&& $apps->isEnabledForUser('mail', $user)
			&& !$apps->isEnabledForUser('beeflow_mail', $user);
	}
}
