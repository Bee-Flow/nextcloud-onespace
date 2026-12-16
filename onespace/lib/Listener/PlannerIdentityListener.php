<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Listener;

use OCA\OneSpace\Service\PlannerIdentities;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Group\Events\GroupDeletedEvent;
use OCP\User\Events\UserDeletedEvent;
use OCP\User\Events\UserIdUnassignedEvent;

/** @implements IEventListener<UserDeletedEvent|UserIdUnassignedEvent|GroupDeletedEvent> */
final class PlannerIdentityListener implements IEventListener {
    public function __construct(private PlannerIdentities $identities) {
    }

    public function handle(Event $event): void {
        if ($event instanceof UserDeletedEvent) {
            $this->identities->retire('user', $event->getUid());
        } elseif ($event instanceof UserIdUnassignedEvent) {
            $this->identities->retire('user', $event->getUserId());
        } elseif ($event instanceof GroupDeletedEvent) {
            $this->identities->retire('group', $event->getGroup()->getGID());
        }
    }
}
