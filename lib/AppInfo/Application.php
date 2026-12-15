<?php
declare(strict_types=1);
// SPDX-FileCopyrightText: 2026 Bee Flow B.V.
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\AppInfo;

use OCP\AppFramework\App;

final class Application extends App {
    public const APP_ID = 'onespace';

    public function __construct() {
        parent::__construct(self::APP_ID);
    }
}
