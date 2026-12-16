<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\IRequest;
use OCP\Util;

/**
 * Leave Calendar in charge of the public page, its permissions and its mail.
 * Only add presentation assets to links explicitly opened via OneSpace.
 *
 * @implements IEventListener<BeforeTemplateRenderedEvent>
 */
final class BookingStyleListener implements IEventListener {
    public function __construct(private IRequest $request) {
    }

    public function handle(Event $event): void {
        if (!$event instanceof BeforeTemplateRenderedEvent) {
            return;
        }
        $page = $event->getResponse();
        if ($page->getApp() === 'calendar'
            && $page->getTemplateName() === 'appointments/booking'
            && $this->request->getParam('weergave') === 'onespace') {
            Util::addStyle(Application::ID, 'bookings-public');
            Util::addScript(Application::ID, 'bookings-public');
        }
    }
}
