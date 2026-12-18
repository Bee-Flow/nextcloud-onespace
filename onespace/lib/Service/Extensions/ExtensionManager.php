<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\AppPathNotFoundException;
use OCP\App\IAppManager;
use OCP\IAppConfig;
use OCP\IConfig;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;

final class ExtensionManager {
    public function __construct(
        private IAppManager $apps,
        private IAppConfig $config,
        private IConfig $system,
        private ILockingProvider $locks,
        private PanelAccess $access,
        private PanelRegistration $registration,
        private ExtensionDirectory $files,
        private PanelPackage $package,
        private ReleaseFeed $feed,
    ) {
    }

    /** Local only. Merely viewing the settings page must not contact GitHub. */
    public function index(): array {
        $result = [];
        foreach (Catalog::ENTRIES as $id => $entry) {
            $result[] = $this->status($id) + [
                'id' => $id,
                'name' => $entry['name'],
                'service' => $entry['service'],
                'repository' => $entry['repository'],
                'dependency' => $this->access->dependencies($entry),
                'suggested' => array_values($this->apps->getAppRestriction(Application::ID)),
            ];
        }
        return $result;
    }

    public function check(string $id): array {
        $this->requireDownloads();
        $catalogue = Catalog::lookup($id);
        $floor = $this->record($id)['version'] ?? '0';
        try {
            $version = $this->feed->latest($id);
        } catch (ExtensionError $error) {
            // Shared networks can exhaust GitHub's anonymous API quota. The reviewed
            // catalogue release still downloads via GitHub's separate asset host.
            if ($error->getMessage() !== 'rate_limit' || $this->status($id)['version'] !== null
                || version_compare($catalogue['minimum'], $floor, '<')) {
                throw $error;
            }
            return ['version' => $catalogue['minimum'], 'limited' => true];
        }
        if ($version !== null && version_compare($version, $floor, '<')) {
            throw new ExtensionError('version', 409);
        }
        return ['version' => $version];
    }

    private function requireDownloads(): void {
        if (!$this->system->getSystemValueBool('onespace.extensions.enabled', true)
            || !$this->system->getSystemValueBool('has_internet_connection', true)) {
            throw new ExtensionError('offline', 403);
        }
        if (!class_exists(\ZipArchive::class) || !function_exists('sodium_crypto_sign_verify_detached')) {
            throw new ExtensionError('requirements', 503);
        }
    }

    private function record(string $id): array {
        $json = $this->config->getValueString(Application::ID, 'extension_' . $id, '{}', true);
        return json_decode($json, true, flags: JSON_THROW_ON_ERROR);
    }

    private function remember(string $id, array $record): void {
        $this->config->setValueString(Application::ID, 'extension_' . $id, json_encode($record, JSON_THROW_ON_ERROR), true);
    }

    private function status(string $id): array {
        Catalog::lookup($id);
        $path = $this->files->destination($id);
        $record = $this->record($id);
        $installed = null;
        $managed = false;
        try {
            $actual = $this->apps->getAppPath($id, true);
            $installed = $this->apps->getAppVersion($id, false);
            if ($path && realpath($actual) === $path && ($record['version'] ?? null) === $installed && isset($record['hash'])) {
                $managed = hash_equals($record['hash'], $this->files->digest($path));
            }
        } catch (AppPathNotFoundException) {
            // A directory without a valid app is never a free destination.
            if ($path && file_exists($path)) {
                $path = null;
            }
        } catch (ExtensionError) {
            $managed = false;
        }
        $access = $this->access->current($id);
        $revision = hash('sha256', json_encode([$id, $installed, $managed, $record, $access], JSON_THROW_ON_ERROR));
        return $access + [
            'version' => $installed, 'managed' => $managed, 'writable' => $path !== null,
            'revision' => $revision, 'previousGroups' => $record['groups'] ?? [],
        ];
    }

    public function change(string $id, string $revision, string $action, string $version, string $audience, array $groups): array {
        Catalog::lookup($id);
        if (!in_array($action, ['install', 'update', 'enable', 'access', 'disable', 'remove'], true)) {
            throw new ExtensionError('unknown', 404);
        }
        if (in_array($action, ['install', 'enable', 'access'], true)) {
            $this->access->validate($audience, $groups);
        }
        $lock = 'onespace/extensions/' . $id;
        try {
            $this->locks->acquireLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
        } catch (LockedException) {
            throw new ExtensionError('busy', 409);
        }
        try {
            $before = $this->status($id);
            if (!hash_equals($before['revision'], $revision)) {
                throw new ExtensionError('stale', 409);
            }
            if ($action === 'install' ? $before['version'] !== null : $before['version'] === null) {
                throw new ExtensionError('stale', 409);
            }
            if (in_array($action, ['enable', 'access', 'disable'], true)) {
                if ($before['enabled'] === ($action === 'enable')) {
                    throw new ExtensionError('stale', 409);
                }
                if (!$before['managed'] && $action !== 'disable') {
                    throw new ExtensionError('unmanaged', 409);
                }
                $this->changeAccess($id, $before, $action !== 'disable', $groups);
            } else {
                $this->deploy($id, $before, $action, $version, $groups);
            }
            return $this->index();
        } finally {
            $this->locks->releaseLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
        }
    }

    private function changeAccess(string $id, array $before, bool $enabled, array $groups): void {
        try {
            $this->access->apply($id, $enabled, $groups);
            $state = $this->record($id);
            $state['groups'] = $enabled ? $groups : $before['groups'];
            $this->remember($id, $state);
        } catch (\Throwable $error) {
            $this->access->restore($id, $before);
            throw $error;
        }
    }

    private function deploy(string $id, array $before, string $action, string $version, array $groups): void {
        $path = $this->files->destination($id);
        if (!$path || ($action !== 'install' && !$before['managed'])) {
            throw new ExtensionError('unmanaged', 409);
        }
        $record = $this->record($id);
        $prepare = null;
        if ($action !== 'remove') {
            $this->requireDownloads();
            if (!Catalog::validVersion($version) || version_compare($version, $record['version'] ?? '0', '<')
                || ($action === 'update' && version_compare($version, $before['version'], '<='))) {
                throw new ExtensionError('version', 409);
            }
            $verified = $this->feed->verified($id, $version);
            $prepare = fn (string $stage) => $this->package->unpack($verified, $id, $version, $stage);
        }
        $prior = $action === 'install' ? $this->registration->snapshot($id) : [];
        $commit = function (?string $hash) use ($id, $version, $record, $action, $groups): void {
            if ($hash === null) {
                $this->access->apply($id, false, []);
                $this->registration->restore($id);
                // Retain a rollback floor, even across removal and reinstall.
                $this->remember($id, ['version' => $record['version']]);
                return;
            }
            $this->registration->register($id, $version);
            if ($action === 'install') {
                $this->access->apply($id, true, $groups);
            }
            // An update must not reapply stale access if another admin changed it during download.
            $this->remember($id, [
                'version' => $version, 'hash' => $hash,
                'groups' => $action === 'install' ? $groups : ($record['groups'] ?? []),
            ]);
        };
        $restore = function () use ($id, $record, $before, $action, $prior): void {
            if ($action === 'install') {
                $this->registration->restore($id, $prior);
            } else {
                $this->registration->register($id, $before['version']);
                if ($action === 'remove') {
                    $this->access->restore($id, $before);
                }
            }
            $this->remember($id, $record);
        };
        $previous = $before['managed'] ? $record['hash'] : null;
        $this->files->replace($path, $previous, $prepare, $commit, $restore);
    }
}
