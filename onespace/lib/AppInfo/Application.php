<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\AppInfo;

use OCA\OneSpace\Listener\LayoutListener;
use OCA\OneSpace\Listener\PlannerIdentityListener;
use OCA\OneSpace\Listener\BookingStyleListener;
use OCA\OneSpace\Mail\Listener\GebruikerWegListener;
use OCA\OneSpace\Mail\Listener\NieuweBerichtenListener;
use OCA\OneSpace\Mail\Listener\SearchInvalidation;
use OCA\OneSpace\Mail\Listener\VoorkeurListener;
use OCA\OneSpace\Mail\Middleware\PostvakSync;
use OCA\OneSpace\Mail\Service\Search\Provider as MailSearchProvider;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\Config\BeforePreferenceSetEvent;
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
        $context->registerSearchProvider(MailSearchProvider::class);
        $context->registerMiddleware(PostvakSync::class, true);
        $context->registerEventListener(BeforePreferenceSetEvent::class, VoorkeurListener::class);
        $context->registerEventListener(UserDeletedEvent::class, GebruikerWegListener::class);
        $context->registerEventListener(\OCA\Mail\Events\NewMessagesSynchronized::class, NieuweBerichtenListener::class);
        foreach ([
            UserDeletedEvent::class,
            \OCA\Mail\Events\NewMessagesSynchronized::class,
            \OCA\Mail\Events\MailboxCacheClearedEvent::class,
            \OCA\Mail\Events\MessageDeletedEvent::class,
        ] as $event) {
            $context->registerEventListener($event, SearchInvalidation::class);
        }
    }

    public function boot(IBootContext $context): void {
    }
}
