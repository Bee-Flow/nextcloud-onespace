<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\AppInfo;

use OCA\OneSpace\Listener\LayoutListener;
use OCA\OneSpace\Listener\PlannerIdentityListener;
use OCA\OneSpace\Controller\BookingStyleListener;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\Group\Events\GroupDeletedEvent;
use OCP\User\Events\UserDeletedEvent;
use OCP\User\Events\UserIdUnassignedEvent;

final class Application extends App implements IBootstrap {
    public const ID = 'onespace';

    public function __construct(array $urlParams = []) {
        parent::__construct(self::ID, $urlParams);
    }

    public function register(IRegistrationContext $context): void {
        $context->registerEventListener(BeforeTemplateRenderedEvent::class, LayoutListener::class);
        $context->registerEventListener(BeforeTemplateRenderedEvent::class, BookingStyleListener::class);
        $context->registerEventListener(UserDeletedEvent::class, PlannerIdentityListener::class);
        $context->registerEventListener(UserIdUnassignedEvent::class, PlannerIdentityListener::class);
        $context->registerEventListener(GroupDeletedEvent::class, PlannerIdentityListener::class);
    }

    public function boot(IBootContext $context): void {
    }
}
