<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\Editors\BoardChanges;
use OCA\OneSpace\Service\Editors\BoardClock;
use OCA\OneSpace\Service\Editors\BoardDocument;
use OCA\OneSpace\Service\Editors\BoardRoom;
use OCA\OneSpace\Service\Editors\DiagramDocument;
use OCA\OneSpace\Service\Editors\DocumentSharing;
use OCA\OneSpace\Service\Editors\DocumentStorage;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\Files\File;
use OCP\Files\IRootFolder;
use OCP\Files\NotFoundException;
use OCP\Files\NotPermittedException;
use OCP\IRequest;
use OCP\IUser;
use OCP\IUserSession;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;

final class EditorController extends Controller {
    private const NO_STORE = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];

    public function __construct(
        IRequest $request,
        private IUserSession $session,
        private IRootFolder $root,
        private ILockingProvider $locks,
        private BoardRoom $room,
        private BoardClock $clock,
        private DocumentStorage $documents,
        private DocumentSharing $sharing,
    ) {
        parent::__construct(Application::ID, $request);
    }

    private function reply(array $data = [], int $status = 200): DataResponse {
        return new DataResponse($data, $status, self::NO_STORE);
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/editors/session')]
    public function account(): DataResponse {
        $user = $this->session->getUser();
        return $user ? $this->reply(['account' => $this->room->actor($user)]) : $this->reply([], 401);
    }

    // Require the account that opened the editor, even after a token refresh
    // or a switch between two users with access to the same shared document.
    private function editorUser(): ?IUser {
        $user = $this->session->getUser();
        return $user && hash_equals($this->room->actor($user), (string)$this->request->getHeader('X-OneSpace-Actor'))
            ? $user : null;
    }

    /** Resolve the recipient's mount each time, never an owner path supplied by another user. */
    private function resolve(IUser $user, int $id, bool $board): array {
        $folder = $this->root->getUserFolder($user->getUID());
        $best = null;
        foreach ($folder->getById($id) as $file) {
            if (!$file instanceof File || !$file->isReadable() || !$folder->isSubNode($file)
                || !preg_match('/\.(?:osboard|drawio|drawio\.svg|vsdx|graphml|xml|png|jpe?g|webp)\z/iD', $file->getName())
                || ($board && !str_ends_with(strtolower($file->getName()), '.osboard'))) {
                continue;
            }
            $path = $folder->getRelativePath($file->getPath());
            if (!is_string($path) || $path === '') {
                continue;
            }
            $best = [$file, '/' . ltrim($path, '/')];
            if ($file->isUpdateable()) {
                break;
            }
        }
        if ($best === null) {
            throw new NotFoundException();
        }
        return $best;
    }

    private function metadata(File $file, string $path, IUser $user): array {
        return [
            'id' => (string)$file->getId(),
            'path' => $path,
            'name' => $file->getName(),
            'bytes' => $file->getSize(),
            'modified' => $file->getMTime(),
            'etag' => trim($file->getEtag(), '"'),
            'editable' => $file->isUpdateable(),
            'shareable' => $this->sharing->allowed($file, $user),
            'account' => $this->room->actor($user),
        ];
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/editors/{id}/open')]
    public function open(
        int $id,
        bool $join = false,
        array $point = [],
        bool $leave = false,
        array $present = [],
        bool $snapshot = false,
        string $since = '',
        bool $changes = false,
    ): DataResponse {
        $user = $this->editorUser();
        if (!$user) {
            return $this->reply([], 401);
        }
        if ($id <= 0) {
            return $this->reply([], 404);
        }
        try {
            [$file, $path] = $this->resolve($user, $id, $join || $leave);
            $result = $this->metadata($file, $path, $user);
            if (!$leave && preg_match('/\.(?:osboard|drawio)\z/iD', $file->getName())) {
                $result = $this->documents->snapshot($file, $result, $since, $snapshot, $changes);
            }
            if ($join || $leave) {
                $result['peers'] = $this->room->presence($id, $user, $point, $leave, $result['editable'], $present);
                $result['timer'] = $this->clock->read($id);
                $result['live'] = $this->room->available();
            }
            return $this->reply($result);
        } catch (\DomainException) {
            return $this->reply([], 409);
        } catch (\LengthException) {
            return $this->reply([], 413);
        } catch (\InvalidArgumentException) {
            return $this->reply([], 422);
        } catch (NotFoundException|NotPermittedException) {
            return $this->reply([], 404);
        } catch (LockedException) {
            return $this->reply([], 423);
        }
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/editors/{id}/invite')]
    public function invite(int $id, string $path, string $etag, string $recipient, bool $edit = false): DataResponse {
        $user = $this->editorUser();
        if (!$user) {
            return $this->reply([], 401);
        }
        if ($id <= 0) {
            return $this->reply([], 404);
        }
        try {
            [$file, $current] = $this->resolve($user, $id, false);
            if ($current !== $path || trim($file->getEtag(), '"') !== $etag) {
                return $this->reply([], 409);
            }
            $this->sharing->invite($file, $user, $recipient, $edit);
            return $this->reply(['id' => (string)$id], 201);
        } catch (NotFoundException) {
            return $this->reply([], 404);
        } catch (LockedException) {
            return $this->reply([], 423);
        } catch (\Exception) {
            // Do not disclose account membership or details of sharing policies.
            return $this->reply([], 403);
        }
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/editors/{id}/timer')]
    public function timer(int $id, string $action, int $seconds = 0, string $revision = ''): DataResponse {
        $user = $this->editorUser();
        if (!$user) {
            return $this->reply([], 401);
        }
        if ($id <= 0) {
            return $this->reply([], 404);
        }
        try {
            [$file] = $this->resolve($user, $id, true);
            if (!$file->isUpdateable()) {
                return $this->reply([], 403);
            }
            return $this->reply($this->clock->update($id, $user, $action, $seconds, $revision));
        } catch (NotFoundException|NotPermittedException) {
            return $this->reply([], 404);
        } catch (LockedException) {
            return $this->reply([], 423);
        } catch (\InvalidArgumentException) {
            return $this->reply([], 422);
        } catch (\DomainException) {
            return $this->reply([], 409);
        } catch (\RuntimeException) {
            return $this->reply([], 503);
        }
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'PUT', url: '/editors/{id}/board')]
    public function board(int $id, string $revision, string $content = '', string $changes = ''): DataResponse {
        return $this->write($id, $revision, $content, true, changes: $changes);
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'PUT', url: '/editors/{id}/diagram')]
    public function diagram(int $id, string $revision, string $path, string $content): DataResponse {
        return $this->write($id, $revision, $content, false, $path);
    }

    // One writer per file across PHP workers. Acquire before resolving so the
    // file cache for this request cannot retain a revision from before the lock.
    private function write(
        int $id,
        string $revision,
        string $content,
        bool $board,
        ?string $expectedPath = null,
        string $changes = '',
    ): DataResponse {
        $user = $this->editorUser();
        if (!$user) {
            return $this->reply([], 401);
        }
        if ($id <= 0) {
            return $this->reply([], 404);
        }
        if (strlen($content) > ($board ? BoardDocument::MAX_BYTES : DiagramDocument::MAX_BYTES)) {
            return $this->reply([], 413);
        }
        if (!preg_match('/\A[a-f0-9]{64}\z/D', $revision)
            || ($changes !== '' && (!$board || $content !== ''))
            || ($changes === '' && !($board ? BoardDocument::valid($content) : DiagramDocument::valid($content)))) {
            return $this->reply([], 422);
        }
        $lock = 'onespace/document-' . $id;
        $owned = false;
        try {
            $patch = $changes !== '' ? BoardChanges::decode($changes) : null;
            $this->locks->acquireLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
            $owned = true;
            [$file, $path] = $this->resolve($user, $id, $board);
            if (!$board && (!str_ends_with(strtolower($file->getName()), '.drawio') || $expectedPath !== $path)) {
                return $this->reply([], 409);
            }
            if (!$file->isUpdateable()) {
                return $this->reply([], 403);
            }
            $written = $this->documents->save($file, $revision, $content, $patch);
            return $this->reply($written + $this->metadata($file, $path, $user));
        } catch (\DomainException) {
            return $this->reply([], 409);
        } catch (\LengthException) {
            return $this->reply([], 413);
        } catch (\InvalidArgumentException) {
            return $this->reply([], 422);
        } catch (NotFoundException|NotPermittedException) {
            return $this->reply([], 404);
        } catch (LockedException) {
            return $this->reply([], 423);
        } finally {
            if ($owned) {
                $this->locks->releaseLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
            }
        }
    }
}
