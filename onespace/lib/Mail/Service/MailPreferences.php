<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service;

use OCA\OneSpace\AppInfo\Application;
use OCP\Config\IUserConfig;

/** Keep the previous settings read-only. An explicit empty JSON object is a reset. */
final class MailPreferences {
	public function __construct(private IUserConfig $config) {
	}

	public function read(string $uid, string $key, string $fallback = '{}', bool $lazy = false): string {
		$value = $this->config->getValueString($uid, Application::ID, $key, '', $lazy);
		return $value !== '' ? $value : $this->config->getValueString($uid, 'beeflow_mail', $key, $fallback, $lazy);
	}
}
