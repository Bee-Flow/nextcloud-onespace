<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

/**
 * The trust boundary lives in the signed OneSpace release. A request can pick
 * an entry, but never a repository, upload, download URL, key or destination.
 */
final class Catalog {
    public const ENTRIES = [
        'onespace_beeflow' => [
            'name' => 'Bee Flow Assistant',
            'repository' => 'Bee-Flow/Bee-Flow',
            'tag' => 'onespace-extension-v',
            // Base64 public verification key. The private key never leaves the release signer.
            'ed25519' => 'MYXufoBy9wU8EiFyT7xYnWOVvQfMZOi5ZR6hH3z3Y9k=',
            'minimum' => '1.2.0',
            'namespace' => 'OneSpaceBeeFlow',
            'target' => 'embedded/bee_flow/main',
            'navigation' => 'app_api_bee_flow_main',
            'service' => 'Bee Flow',
        ],
    ];

    public static function lookup(string $id): array {
        return self::ENTRIES[$id] ?? throw new ExtensionError('unknown', 404);
    }

    public static function validVersion(string $version): bool {
        return preg_match('/^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/D', $version) === 1;
    }
}
