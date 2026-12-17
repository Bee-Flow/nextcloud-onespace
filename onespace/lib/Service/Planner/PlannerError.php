<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use RuntimeException;

final class PlannerError extends RuntimeException {
    public function __construct(
        string $message,
        public readonly int $status = 400,
        public readonly string $reason = 'invalid',
        public readonly ?int $revision = null,
        public readonly array $parameters = [],
    ) {
        parent::__construct($message);
    }

    public static function denied(): self {
        return new self('Je hebt geen rechten voor deze actie.', 403, 'forbidden');
    }

    public static function missing(): self {
        return new self('Niet gevonden of niet meer voor jou beschikbaar.', 404, 'missing');
    }

    public static function stale(?int $version = null): self {
        return new self('Het bord is intussen gewijzigd. Vernieuw het bord en probeer het opnieuw.', 409, 'changed', $version);
    }

    public static function size(string $message): self {
        return new self($message, 413, 'limit');
    }
}
