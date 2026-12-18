<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCP\App\IAppManager;
use OCP\IAppConfig;
use Psr\Log\LoggerInterface;

/** Only the lifecycle keys written by Nextcloud for a stateless panel. */
final class PanelRegistration {
    private const KEYS = ['installed_version', 'types', 'enabled'];

    public function __construct(
        private IAppManager $apps,
        private IAppConfig $config,
        private LoggerInterface $logger,
    ) {
    }

    public function snapshot(string $id): array {
        $state = [];
        foreach (self::KEYS as $key) {
            $state[$key] = $this->config->hasKey($id, $key) ? $this->config->getValueString($id, $key) : null;
        }
        return $state;
    }

    /** PanelPackage excludes migrations, install hooks and protected types. */
    public function register(string $id, string $version): void {
        try {
            // isUpgradeRequired() uses a request-wide cache populated before this update.
            if ($this->apps->upgradeApp($id) && $this->apps->getAppVersion($id, false) === $version
                && $this->config->getValueString($id, 'installed_version') === $version) {
                return;
            }
        } catch (\Throwable $e) {
            $this->logger->warning('Nextcloud rejected a panel extension', ['exception' => $e]);
        }
        throw new ExtensionError('registration', 409);
    }

    /** Use only after removing the new files, when there is no previous app to register. */
    public function restore(string $id, array $state = []): void {
        foreach (self::KEYS as $key) {
            if (isset($state[$key])) {
                $this->config->setValueString($id, $key, $state[$key]);
            } elseif ($this->config->hasKey($id, $key)) {
                $this->config->deleteKey($id, $key);
            }
        }
        $this->apps->clearAppsCache();
    }
}
