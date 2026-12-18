<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\IAppConfig;
use OCP\IGroup;
use OCP\IURLGenerator;
use OCP\IGroupManager;
use OCP\INavigationManager;
use OCP\IUserSession;

final class PanelAccess {
    public function __construct(
        private IAppManager $apps,
        private IGroupManager $groups,
        private IAppConfig $config,
        private IURLGenerator $urls,
        private IUserSession $session,
        private INavigationManager $navigation,
    ) {
    }

    public function admin(): bool {
        $user = $this->session->getUser();
        return $user && $this->groups->isAdmin($user->getUID())
            && $this->apps->isEnabledForUser(Application::ID, $user);
    }

    public function search(string $query): array {
        if (strlen($query) > 256) {
            throw new ExtensionError('groups');
        }
        $results = $this->groups->search(trim($query), 25);
        return array_values(array_map(static fn (IGroup $group) => [
            'id' => $group->getGID(), 'label' => $group->getDisplayName(),
        ], $results));
    }

    public function dependencies(array $entry): string {
        if (!$this->apps->isEnabledForUser('app_api', $this->session->getUser())) {
            return 'app_api';
        }
        foreach ($this->navigation->getAll() as $item) {
            if (($item['app'] ?? null) === 'app_api' && ($item['id'] ?? null) === $entry['navigation']) {
                $root = rtrim($this->urls->getAbsoluteURL('/'), '/');
                foreach ([$root, (string)parse_url($root, PHP_URL_PATH)] as $prefix) {
                    foreach (['/apps/app_api/', '/index.php/apps/app_api/'] as $path) {
                        $target = $prefix . $path . $entry['target'];
                        if (in_array($item['href'] ?? '', [$target, $target . '/'], true)) {
                            return 'listed';
                        }
                    }
                }
            }
        }
        return 'service';
    }

    public function current(string $id): array {
        // Nextcloud reports [] for both global access and a restriction with no remaining groups.
        $raw = $this->config->getValueString($id, 'enabled', 'no');
        $groups = json_decode($raw, true);
        return [
            'enabled' => $raw !== 'no',
            'everyone' => $raw === 'yes',
            'groups' => is_array($groups) && array_is_list($groups) ? $groups : [],
        ];
    }

    /** An unrestricted grant requires an explicit choice, even with no groups left. */
    public function validate(string $audience, array $groups): void {
        if ($audience === 'everyone' && $groups === []) {
            return;
        }
        if ($audience !== 'groups' || !array_is_list($groups) || !$groups || count($groups) > 100) {
            throw new ExtensionError('groups');
        }
        foreach ($groups as $group) {
            if (!is_string($group) || $group === '' || strlen($group) > 255 || !$this->groups->groupExists($group)) {
                throw new ExtensionError('groups');
            }
        }
        if (count(array_unique($groups)) !== count($groups)) {
            throw new ExtensionError('groups');
        }
    }

    public function apply(string $id, bool $enabled, array $groups): void {
        if (!$enabled) {
            $this->apps->disableApp($id);
        } elseif ($groups) {
            $this->validate('groups', $groups);
            $this->apps->enableAppForGroups($id, $groups);
        } else {
            $this->apps->enableApp($id);
        }
        if ($this->current($id) !== ['enabled' => $enabled, 'everyone' => $enabled && !$groups, 'groups' => $enabled ? $groups : []]) {
            throw new ExtensionError('access', 409);
        }
    }

    public function restore(string $id, array $before): void {
        if (!$before['enabled']) {
            $this->apps->disableApp($id);
        } elseif ($before['everyone']) {
            $this->apps->enableApp($id);
        } else {
            // In particular, preserve an empty restriction as no users.
            $this->apps->enableAppForGroups($id, $before['groups']);
        }
    }
}
