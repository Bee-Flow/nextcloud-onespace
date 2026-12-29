<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Listener;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Event\RegisterPanelEvent;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCA\OneSpace\Service\CalendarAccess;
use OCP\App\IAppManager;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\Config\IUserConfig;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventDispatcher;
use OCP\EventDispatcher\IEventListener;
use OCP\INavigationManager;
use OCP\IRequest;
use OCP\IURLGenerator;
use OCP\IUser;
use OCP\IUserSession;
use Psr\Log\LoggerInterface;
use OCP\Util;

/** @implements IEventListener<BeforeTemplateRenderedEvent> */
final class LayoutListener implements IEventListener {
    public function __construct(
        private IInitialState $state,
        private IAppManager $apps,
        private INavigationManager $navigation,
        private IUserSession $session,
        private IUserConfig $preferences,
        private IRequest $request,
        private IURLGenerator $urls,
        private LanguageCatalog $catalog,
        private CalendarAccess $calendar,
        private IEventDispatcher $events,
        private LoggerInterface $logger,
    ) {
    }

    public function handle(Event $event): void {
        if (!$event instanceof BeforeTemplateRenderedEvent || !$event->isLoggedIn()
            || $event->getResponse()->getRenderAs() !== TemplateResponse::RENDER_AS_USER) {
            return;
        }
        $user = $this->session->getUser();
        // A global event listener can run while rendering another app, even for
        // users outside the group that has this app enabled.
        if (!$user || !$this->apps->isEnabledForUser(Application::ID, $user)) {
            return;
        }
        $current = $event->getResponse()->getApp();
        $enabled = $this->preferences->getValueBool($user->getUID(), Application::ID, 'layout', true);
        if (!$enabled && $current !== Application::ID) {
            return;
        }

        if ($current === Application::ID) {
            $current = match (rtrim($this->request->getPathInfo(), '/')) {
                '/apps/onespace/mail' => 'onespace_mail',
                '/apps/onespace/calendar' => 'onespace_calendar',
                default => $current,
            };
        }

        // On WebKit 27 a background update of Files' dynamic preview worker
        // can replace the active session with guest cookies. Apply an extra
        // page-level restriction on that browser only. Static worker bundles
        // remain available. No existing workers or site settings are changed.
        if ($current === 'files' && $this->request->isUserAgent(['~AppleWebKit/[^ ]+ .*Version/27(?:\.| ).*Safari/~'])) {
            $paths = array_map(fn (string $path) => $this->urls->getAbsoluteURL($path),
                ['/dist/', '/apps/', '/custom_apps/', '/core/']);
            Util::addHeader('meta', [
                'http-equiv' => 'Content-Security-Policy',
                'content' => 'worker-src ' . implode(' ', $paths) . ' blob:',
            ]);
        }

        $this->state->provideLazyInitialState('i18n', fn () => $this->catalog->forPage($current === Application::ID));
        // Use the logged-in user's actual navigation, including app group restrictions.
        $panel = $enabled ? $this->resolvePanel($user) : null;
        $this->state->provideLazyInitialState('navigation', function () use ($current, $enabled, $user, $panel) {
            $links = [];
            $apps = [];
            // A global AppAPI listener can also run outside its enabled groups.
            $externalApps = $this->apps->isEnabledForUser('app_api', $user);
            foreach ($this->navigation->getAll() as $item) {
                if (empty($item['id']) || empty($item['href'])
                    || (!$externalApps && ($item['app'] ?? '') === 'app_api')) {
                    continue;
                }
                $links[$item['id']] = $item['href'];
                $apps[] = [
                    'id' => $item['id'],
                    'name' => (string)($item['name'] ?? $item['id']),
                    'icon' => $item['icon'] ?? '',
                    'href' => $item['href'],
                    'app' => $item['app'] ?? $item['id'],
                    'newtab' => !empty($item['target']) || !empty($item['blank']),
                ];
            }
            $links['onespace_calendar'] = $this->calendar->allowed($user)
                ? $this->urls->linkToRoute('onespace.mailpage.calendar') : '';
            if (MailAccess::mayProcess($this->apps, $user)) {
                $links['onespace_mail'] = $this->urls->linkToRoute('onespace.mailpage.index');
            }
            return [
                'user' => $user->getUID(),
                'displayName' => $user->getDisplayName(),
                'mark' => $this->urls->imagePath(Application::ID, 'mark.svg'),
                'links' => $links,
                'panel' => $panel && isset($links[$panel['id']]) ? $panel : null,
                'apps' => $apps,
                'current' => $current,
                'enabled' => $enabled,
                'theme' => $this->preferences->getValueString($user->getUID(), Application::ID, 'theme', 'ocean'),
                'preload' => $this->preferences->getValueBool($user->getUID(), Application::ID, 'preload', true),
            ];
        });
        Util::addStyle(Application::ID, 'layout');
        Util::addStyle(Application::ID, 'shell');
        Util::addStyle(Application::ID, 'apps');
        if ($current === 'files') {
            Util::addStyle(Application::ID, 'files');
        }
        Util::addStyle(Application::ID, 'topbar');
        if ($panel) {
            Util::addStyle($panel['provider'], 'integrations');
        }
        Util::addScript(Application::ID, 'layout');
        if ($current === 'files') {
            Util::addScript(Application::ID, 'file-actions');
        }
    }

    private function resolvePanel(IUser $user): ?array {
        try {
            $event = new RegisterPanelEvent($user);
            $this->events->dispatchTyped($event);
            $panel = $event->getPanel();
            if ($panel === null || !$this->apps->isEnabledForUser($panel['provider'], $user)) {
                return null;
            }
            $provider = $panel['provider'];
            $path = $this->apps->getAppPath($provider);
            if (!is_file($path . '/js/assistant.js') || !is_file($path . '/css/integrations.css')) {
                return null;
            }
            $panel['script'] = $this->urls->linkTo($provider, 'js/assistant.js', [
                'v' => $this->apps->getAppVersion($provider),
            ]);
            return $panel;
        } catch (\Throwable $e) {
            // A disabled or incomplete extension must not break the workspace.
            $this->logger->warning('OneSpace could not load an optional panel', ['exception' => $e]);
            return null;
        }
    }
}
