<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Event;

use OCP\EventDispatcher\Event;
use OCP\IUser;

/**
 * An enabled Nextcloud app may supply the workspace's single assistant slot.
 * Only metadata is accepted. OneSpace resolves the installed app's own assets.
 */
final class RegisterPanelEvent extends Event {
    public const API_VERSION = 1;
    private ?array $panel = null;

    public function __construct(public readonly IUser $user) {
        parent::__construct();
    }

    /** @param array<string,string> $actions Localised labels, keyed by context. */
    public function register(string $provider, string $id, string $alias, string $name, string $icon, array $actions): void {
        if ($this->panel !== null || !preg_match('/^[a-z][a-z0-9_]{0,63}$/D', $provider)
            || !preg_match('/^[a-zA-Z0-9_-]{1,128}$/D', $id)
            || !preg_match('/^[a-z][a-z0-9_-]{0,63}$/D', $alias)
            || trim($name) === '' || $icon === '') {
            return;
        }
        $actions = array_filter($actions, 'is_string');
        $this->panel = compact('provider', 'id', 'alias', 'name', 'icon', 'actions');
        $this->stopPropagation();
    }

    public function getPanel(): ?array {
        return $this->panel;
    }
}
