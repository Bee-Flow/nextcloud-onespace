<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\Collaboration\Collaborators\ISearch;
use OCP\IGroupManager;
use OCP\IUser;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Share\IManager;
use OCP\Share\IShare;

final class BoardAccess {
    private const LEVEL = ['' => 0, 'viewer' => 1, 'editor' => 2, 'manager' => 3, 'owner' => 4];

    public function __construct(
        private IUserSession $session,
        private IAppManager $apps,
        private IUserManager $users,
        private IGroupManager $groups,
        private ISearch $search,
        private IManager $sharing,
    ) {
    }

    public function current(): IUser {
        $user = $this->session->getUser();
        if (!$user || !$user->isEnabled()) {
            throw new PlannerError('Meld je opnieuw aan.', 401, 'login');
        }
        if (!$this->apps->isEnabledForUser(Application::ID, $user)) {
            throw PlannerError::denied();
        }
        return $user;
    }

    public function groups(IUser $user): array {
        return $this->groups->getUserGroupIds($user);
    }

    /** Highest effective permission wins. Group membership is read on each request. */
    public function role(array $board, IUser $user, ?array $groups = null): string {
        $uid = $user->getUID();
        if ($board['owner'] === $uid) {
            return 'owner';
        }
        $role = '';
        foreach ($board['members'] as $member) {
            $matches = $member['kind'] === 'user'
                ? $member['id'] === $uid
                : in_array($member['id'], $groups ??= $this->groups($user), true);
            if ($matches && self::LEVEL[$member['role']] > self::LEVEL[$role]) {
                $role = $member['role'];
            }
        }
        if ($board['deleted'] && !self::manages($role)) {
            return '';
        }
        return $role;
    }

    public static function manages(string $role): bool {
        return self::LEVEL[$role] >= self::LEVEL['manager'];
    }

    public static function editable(string $role): bool {
        return self::LEVEL[$role] >= self::LEVEL['editor'];
    }

    /** Use Nextcloud's filtered collaborator search for discovery and grants. */
    public function search(IUser $user, string $query, bool $grant = false): array {
        $query = trim($query);
        if (mb_strlen($query) < ($grant ? 1 : 2) || mb_strlen($query) > 255) {
            return [];
        }
        if (!$this->sharing->shareApiEnabled() || $this->sharing->sharingDisabledForUser($user->getUID())) {
            return [];
        }
        $types = [IShare::TYPE_USER];
        if ($this->sharing->allowGroupSharing()) {
            $types[] = IShare::TYPE_GROUP;
        }
        [$results] = $this->search->filteredSearch($query, $types, false, Application::ID, null, 25, 0);
        $people = [];
        foreach (['users' => 'user', 'groups' => 'group'] as $source => $kind) {
            $matches = array_merge($results['exact'][$source] ?? [], $results[$source] ?? []);
            foreach ($matches as $match) {
                $id = (string)($match['value']['shareWith'] ?? '');
                if ($id === '' || ($kind === 'user' && $id === $user->getUID())) {
                    continue;
                }
                if ($kind === 'user') {
                    $target = $this->users->get($id);
                    if (!$this->available($target)) {
                        continue;
                    }
                    $name = $target->getDisplayName();
                } else {
                    $group = $this->groups->get($id);
                    if (!$group || $group->hideFromCollaboration()
                        || ($this->sharing->shareWithGroupMembersOnly() && !$group->inGroup($user))) {
                        continue;
                    }
                    $name = $group->getDisplayName();
                }
                $people[$kind . ':' . $id] = ['id' => $id, 'kind' => $kind, 'name' => $name];
            }
        }
        return array_values($people);
    }

    public function recipient(IUser $user, string $kind, string $id): array {
        foreach ($this->search($user, $id, true) as $person) {
            if ($person['kind'] === $kind && $person['id'] === $id) {
                return $person;
            }
        }
        throw new PlannerError('Kies een persoon of groep met wie je in Nextcloud mag delen.', 403, 'recipient');
    }

    public function assignable(array $board, string $uid): bool {
        $target = $this->users->get($uid);
        return $this->available($target) && $this->role($board, $target) !== '';
    }

    public function canVote(array $board, string $uid): bool {
        $target = $this->users->get($uid);
        return $this->available($target) && self::editable($this->role($board, $target));
    }

    /** Return direct members and, when permitted, individual group members. */
    public function roster(array $board, IUser $me): array {
        $people = [];
        foreach ($board['members'] as $member) {
            if ($member['kind'] === 'user') {
                $user = $this->users->get($member['id']);
                if ($user && !isset($people[$user->getUID()]) && $this->available($user)) {
                    $people[$user->getUID()] = ['id' => $user->getUID(), 'name' => $user->getDisplayName(), 'role' => $this->role($board, $user)];
                }
                continue;
            }

            $group = $this->groups->get($member['id']);
            if (!$group || $group->hideFromCollaboration() || !$this->sharing->allowEnumeration()) {
                continue;
            }
            // Don't turn a group grant into a directory of hidden accounts.
            if ($this->sharing->limitEnumerationToPhone() || $this->sharing->limitEnumerationToGroups()) {
                continue;
            }
            foreach ($group->searchUsers('', 250) as $user) {
                if ($user && !isset($people[$user->getUID()]) && $this->available($user)) {
                    $people[$user->getUID()] = ['id' => $user->getUID(), 'name' => $user->getDisplayName(), 'role' => $this->role($board, $user)];
                }
            }
        }
        $people[$me->getUID()] = ['id' => $me->getUID(), 'name' => $me->getDisplayName(), 'role' => $this->role($board, $me)];
        return array_values($people);
    }

    private function available(?IUser $user): bool {
        return $user && $user->isEnabled() && $this->apps->isEnabledForUser(Application::ID, $user);
    }
}
