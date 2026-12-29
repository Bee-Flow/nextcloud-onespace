<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service;

final class MailCompatibility {
	public static function supports(string $version): bool {
		return self::isMail6($version) || preg_match('/^5\.13\.[0-9]+$/D', $version) === 1;
	}

	public static function bundles(string $version): bool {
		return self::supports($version);
	}

	public static function isMail6(string $version): bool {
		return $version === '6.0.0';
	}
}
