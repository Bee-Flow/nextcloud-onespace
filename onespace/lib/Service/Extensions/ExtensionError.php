<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

final class ExtensionError extends \RuntimeException {
    public function __construct(string $reason, public readonly int $status = 400) {
        parent::__construct($reason);
    }
}
