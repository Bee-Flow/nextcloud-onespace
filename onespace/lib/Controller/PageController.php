<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Http\HomeResponse;
use OCA\OneSpace\Service\Editors\BoardRoom;
use OCP\App\IAppManager;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\Config\IUserConfig;
use OCP\Files\Template\ITemplateManager;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\IURLGenerator;
use OCP\Util;

final class PageController extends Controller {
    public function __construct(IRequest $request, private IUserSession $session, private IUserConfig $preferences) {
        parent::__construct(Application::ID, $request);
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    #[FrontpageRoute(verb: 'GET', url: '/')]
    public function index(IInitialState $state, ITemplateManager $templates, IURLGenerator $urls, IGroupManager $groups, BoardRoom $room, IAppManager $apps): TemplateResponse|DataResponse {
        $user = $this->session->getUser();
        if ($user === null) {
            return new DataResponse([], 401);
        }
        $types = [];
        foreach ($templates->listCreators() as $creator) {
            $entry = $creator->jsonSerialize();
            $types[] = ['label' => $entry['label'], 'extension' => $entry['extension']];
        }
        $state->provideInitialState('home', [
            'name' => $user->getDisplayName(),
            'hasEmail' => (bool)$user->getEMailAddress(),
            'user' => $user->getUID(),
            'creators' => $types,
            'editors' => [
                'actor' => $room->actor($user),
                'versions' => $apps->isEnabledForUser('files_versions', $user),
                'script' => $urls->linkTo(Application::ID, 'js/editors.js', ['v' => $apps->getAppVersion(Application::ID)]),
                'style' => $urls->linkTo(Application::ID, 'css/editors.css', ['v' => $apps->getAppVersion(Application::ID)]),
            ],
            'extensionsUrl' => $groups->isAdmin($user->getUID())
                ? $urls->linkToRoute('settings.AdminSettings.index', ['section' => Application::ID]) : null,
            'templates' => trim($templates->getTemplatePath(), '/'),
            'compact' => $this->preferences->getValueBool($user->getUID(), Application::ID, 'compact'),
            'resume' => $this->preferences->getValueBool($user->getUID(), Application::ID, 'resume', true),
            'start' => $this->preferences->getValueString($user->getUID(), 'core', 'defaultapp') === Application::ID,
        ]);
        foreach (['home', 'planner', 'bookings', 'tasks'] as $style) {
            if (is_file(__DIR__ . '/../../css/' . $style . '.css')) {
                Util::addStyle(Application::ID, $style);
            }
        }
        if ($groups->isAdmin($user->getUID())) {
            Util::addStyle(Application::ID, 'home-admin');
        }
        Util::addScript(Application::ID, 'home');
        if ($this->request->isUserAgent(['~AppleWebKit/[^ ]+ .*Version/[0-9.]+ .*Safari/~'])) {
            return new HomeResponse($urls);
        }
        return new TemplateResponse(Application::ID, 'index');
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'PUT', url: '/layout')]
    public function layout(bool $enabled, bool $resume, bool $compact, ?bool $start = null, ?bool $preload = null, ?string $theme = null): DataResponse {
        $uid = $this->session->getUser()?->getUID();
        if ($uid === null) {
            return new DataResponse([], 401);
        }
        if ($theme !== null) {
            if (!in_array($theme, ['ocean', 'lagoon', 'forest', 'slate', 'ember', 'midnight'], true)) {
                return new DataResponse([], 400);
            }
            $this->preferences->setValueString($uid, Application::ID, 'theme', $theme);
        }
        $this->preferences->setValueBool($uid, Application::ID, 'layout', $enabled);
        $this->preferences->setValueBool($uid, Application::ID, 'resume', $resume);
        $this->preferences->setValueBool($uid, Application::ID, 'compact', $compact);
        if ($preload !== null) {
            $this->preferences->setValueBool($uid, Application::ID, 'preload', $preload);
        }
        // Only change the personal start app on explicit request. Preserve the previous
        // value and never undo a newer selection made in Nextcloud itself.
        if ($start !== null) {
            $current = $this->preferences->getValueString($uid, 'core', 'defaultapp');
            if ($start && $current !== Application::ID) {
                $this->preferences->setValueString($uid, Application::ID, 'previous', $current);
                $this->preferences->setValueString($uid, 'core', 'defaultapp', Application::ID);
            } elseif (!$start && $current === Application::ID) {
                $previous = $this->preferences->getValueString($uid, Application::ID, 'previous');
                if ($previous === '') {
                    $this->preferences->deleteUserConfig($uid, 'core', 'defaultapp');
                } else {
                    $this->preferences->setValueString($uid, 'core', 'defaultapp', $previous);
                }
                $this->preferences->deleteUserConfig($uid, Application::ID, 'previous');
            }
        }
        return new DataResponse(['enabled' => $enabled]);
    }
}
