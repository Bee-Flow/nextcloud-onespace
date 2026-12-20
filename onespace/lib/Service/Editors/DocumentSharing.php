<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use OCP\App\IAppManager;
use OCP\Constants;
use OCP\Files\File;
use OCP\Files\NotPermittedException;
use OCP\IUser;
use OCP\IUserManager;
use OCP\Lock\ILockingProvider;
use OCP\Share\IManager;
use OCP\Share\IShare;

/** Invite a local account to the exact file reviewed by its owner. */
final class DocumentSharing {
    public function __construct(
        private IAppManager $apps,
        private IManager $shares,
        private IUserManager $users,
    ) {
    }

    public function allowed(File $file, IUser $owner): bool {
        // Leave re-shares and inherited restrictions to the Files sharing panel.
        return $file->isShareable() && $file->getOwner()?->getUID() === $owner->getUID()
            && $this->apps->isEnabledForUser('files_sharing', $owner) && $this->shares->shareApiEnabled()
            && !$this->shares->sharingDisabledForUser($owner->getUID());
    }

    public function invite(File $file, IUser $owner, string $recipient, bool $edit): void {
        if (!$this->allowed($file, $owner) || ($edit && !$file->isUpdateable())
            || $recipient === '' || strlen($recipient) > 256 || $recipient === $owner->getUID()
            || !$this->users->get($recipient)?->isEnabled()) {
            throw new NotPermittedException();
        }
        $file->lock(ILockingProvider::LOCK_SHARED);
        try {
            $share = $this->shares->newShare();
            $share->setNode($file);
            $share->setShareType(IShare::TYPE_USER);
            $share->setSharedBy($owner->getUID());
            $share->setSharedWith($recipient);
            $share->setPermissions(Constants::PERMISSION_READ | ($edit ? Constants::PERMISSION_UPDATE : 0));
            $share->setMailSend(false);
            $this->shares->createShare($share);
        } finally {
            $file->unlock(ILockingProvider::LOCK_SHARED);
        }
    }
}
