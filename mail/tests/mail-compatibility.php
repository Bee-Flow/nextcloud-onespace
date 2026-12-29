<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\Mail\Service\MailCompatibility;

require __DIR__ . '/../../onespace/lib/Mail/Service/MailCompatibility.php';

foreach ([
	'5.12.2' => false,
	'5.13.2' => true,
	'5.13.5' => true,
	'5.13.5-beta.1' => false,
	'5.14.0' => false,
	'6.0.0-beta.1' => false,
	'6.0.0' => true,
	'6.0.1' => false,
	'6.1.0' => false,
	'' => false,
] as $versie => $ondersteund) {
	if (MailCompatibility::supports($versie) !== $ondersteund
		|| MailCompatibility::bundles($versie) !== $ondersteund) {
		throw new RuntimeException("Onverwachte Mail-compatibiliteit voor '$versie'");
	}
}

echo "Mail-versiegrenzen geslaagd.\n";
