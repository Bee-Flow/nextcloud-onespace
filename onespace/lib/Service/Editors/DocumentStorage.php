<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use OCP\EventDispatcher\IEventDispatcher;
use OCP\Files\Events\Node\BeforeNodeWrittenEvent;
use OCP\Files\File;
use OCP\ICacheFactory;
use OCP\Lock\ILockingProvider;

/**
 * Nextcloud can reuse a storage ETag across two writes in the same second.
 * Use the bytes we actually read as the concurrency precondition. Only the
 * digest may be cached for idle participants, never the document or a write check.
 */
final class DocumentStorage {
    public function __construct(private ICacheFactory $factory, private IEventDispatcher $events) {
    }

    private function key(File $file, string $etag): string {
        return $file->getId() . '-' . hash('sha256', $etag);
    }

    private function read(File $file): string {
        $board = str_ends_with(strtolower($file->getName()), '.osboard');
        $limit = $board ? BoardDocument::MAX_BYTES : DiagramDocument::MAX_BYTES;
        if ($file->getSize() > $limit) {
            throw new \LengthException();
        }
        $stream = $file->fopen('r');
        if (!is_resource($stream)) {
            throw new \RuntimeException('Cannot open this document.');
        }
        try {
            $value = stream_get_contents($stream, $limit + 1);
            if ($value === false || strlen($value) !== $file->getSize()) {
                throw new \DomainException();
            }
            if ($value !== '' && ($board ? !BoardDocument::valid($value) : !mb_check_encoding($value, 'UTF-8'))) {
                throw new \InvalidArgumentException();
            }
            return $value;
        } finally {
            fclose($stream);
        }
    }

    public function snapshot(File $file, array $meta, string $since, bool $include, bool $changes = false): array {
        $cache = $this->factory->createDistributed('onespace-document-revisions');
        $key = $this->key($file, $meta['etag']);
        $known = $cache->get($key);
        if (is_string($known) && (!$include || $since === $known)) {
            return $meta + ['revision' => $known];
        }
        $content = $this->read($file);
        $revision = hash('sha256', $content);
        $cache->set($key, $revision, 6);
        if ($include && $revision !== $since) {
            $patch = $changes && str_ends_with(strtolower($file->getName()), '.osboard')
                ? BoardChanges::since($cache, $file->getId(), $since, $revision, $content) : null;
            if ($patch === null) {
                $meta['content'] = $content;
            } else {
                $meta['changes'] = $patch;
            }
        }
        return $meta + ['revision' => $revision];
    }

    private function checkIdentity(File $file, int $id): void {
        if ($file->getId() !== $id || $file->getStorage()->getCache()->getId($file->getInternalPath()) !== $id) {
            throw new \DomainException();
        }
    }

    /**
     * The caller serializes OneSpace writers. Also protect the revision check
     * against DAV writers on stores with Nextcloud transactional file locking.
     * In Nextcloud 35 putContent dispatches BeforeNodeWrittenEvent under its
     * own shared node lock. Release our extra reader only then so the writer
     * can upgrade to exclusive, preserving versions and other Files hooks.
     */
    public function save(File $file, string $revision, string $content, ?BoardChanges $changes = null): array {
        $id = $file->getId();
        $path = $file->getPath();
        $file->lock(ILockingProvider::LOCK_SHARED);
        $held = true;
        try {
            $this->checkIdentity($file, $id);
            $previous = $this->read($file);
            if (hash('sha256', $previous) !== $revision
                || (!str_ends_with(strtolower($file->getName()), '.osboard')
                    && !DiagramDocument::valid($file->getName(), $previous))) {
                throw new \DomainException();
            }
            $oldTag = trim($file->getEtag(), '"');
            if ($changes !== null) {
                $content = $changes->apply($previous);
            }
            $etag = $oldTag;
            if ($previous !== $content) {
                unset($previous);
                $handoff = static function (BeforeNodeWrittenEvent $event) use ($file, $id, $path, &$held): void {
                    $target = $event->getNode();
                    if ($held && $target->getPath() === $path && $target->getId() === $id) {
                        $file->unlock(ILockingProvider::LOCK_SHARED);
                        $held = false;
                    }
                };
                $this->events->addListener(BeforeNodeWrittenEvent::class, $handoff);
                try {
                    $file->putContent($content);
                } finally {
                    $this->events->removeListener(BeforeNodeWrittenEvent::class, $handoff);
                }
                if (!$held) {
                    $file->lock(ILockingProvider::LOCK_SHARED);
                    $held = true;
                }
                $this->checkIdentity($file, $id);
                if ($this->read($file) !== $content) {
                    throw new \DomainException();
                }
                $etag = trim($file->getEtag(), '"');
                // Notify Files and desktop clients even on coarse timestamp storage.
                if ($oldTag === $etag) {
                    $etag = bin2hex(random_bytes(16));
                    $file->getStorage()->getCache()->update($id, ['etag' => $etag]);
                }
            }
            $next = hash('sha256', $content);
            $cache = $this->factory->createDistributed('onespace-document-revisions');
            $cache->set($this->key($file, $etag), $next, 6);
            $changes?->remember($cache, $id, $revision, $next);
            return ['revision' => $next, 'etag' => $etag, 'bytes' => strlen($content)];
        } finally {
            if ($held) {
                $file->unlock(ILockingProvider::LOCK_SHARED);
            }
        }
    }
}
