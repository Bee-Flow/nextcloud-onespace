<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\BackgroundJob\CleanupAttachments;
use OCP\BackgroundJob\IJobList;
use OCP\Files\IAppData;
use OCP\Files\NotFoundException;
use OCP\Files\SimpleFS\ISimpleFolder;
use Psr\Log\LoggerInterface;
use Throwable;

/**
 * Attachments are isolated from the owner's personal files. Storage names are
 * random server-side IDs, never filenames or paths supplied by the browser.
 */
final class Attachments {
    public const UPLOAD_LOCK = 'onespace/uploads/';
    private const MAX_SIZE = 20 * 1024 * 1024;

    public function __construct(
        private IAppData $storage, private LoggerInterface $logger, private IJobList $jobs,
    ) {
    }

    private function folder(string $boardId): ISimpleFolder {
        return $this->storage->getFolder('/')->getOrCreateFolder('board-' . $boardId);
    }

    public function attach(Board $board, string $cardId, ?array $upload): string {
        $cards = &$board->data['cards'];
        $card = &$cards[Input::find($cards, $cardId)];
        if ($card['deleted']) {
            throw new PlannerError('Herstel de kaart voordat je een bestand toevoegt.');
        }
        if (count($card['attachments']) >= 100) {
            throw PlannerError::size('Deze kaart heeft al 100 bijlagen.');
        }
        if (in_array($upload['error'] ?? null, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            throw PlannerError::size('Dit bestand is groter dan de uploadlimiet van de server.');
        }
        if (!$upload || ($upload['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'])) {
            throw new PlannerError('Kies een geldig bestand.');
        }
        $size = filesize($upload['tmp_name']);
        if ($size === false || $size > self::MAX_SIZE) {
            throw PlannerError::size('Kies een bestand van maximaal 20 MiB.');
        }
        $name = Input::text($upload['name'], 255);
        if (preg_match('~[/\\\\\x{202A}-\x{202E}\x{2066}-\x{2069}]~u', $name) || in_array($name, ['.', '..'], true)) {
            throw new PlannerError('Gebruik een geldige bestandsnaam.');
        }
        $id = Input::id();
        $card['attachments'][] = [
            'id' => $id, 'name' => $name, 'user' => $board->uid, 'size' => $size, 'created' => $board->now,
        ];
        $card['updated'] = $board->now;
        $board->log('heeft de bijlage ‘{name}’ toegevoegd', $cardId, ['name' => $name]);
        $source = fopen($upload['tmp_name'], 'rb');
        if (!$source) {
            throw new PlannerError('Het bestand kan niet worden geopend.');
        }
        try {
            $file = $this->folder($board->data['id'])->newFile($id, $source);
            if ((int)$file->getSize() !== $size) {
                throw new \RuntimeException('Onvolledige bijlage.');
            }
        } catch (Throwable $e) {
            $this->discardUpload($board->data['id'], $id);
            $this->logger->warning('Planner kon de bijlage niet opslaan', ['exception' => $e]);
            throw new PlannerError('Opslaan van de bijlage is mislukt.', 507, 'storage');
        } finally {
            if (is_resource($source)) {
                fclose($source);
            }
        }
        return $id;
    }

    public function detach(Board $board, array $data): string {
        $board->checkWrite('file.delete', $data);
        $cards = &$board->data['cards'];
        $card = &$cards[Input::find($cards, $data['cardId'] ?? '')];
        $index = Input::find($card['attachments'], $data['id'] ?? '');
        $item = $card['attachments'][$index];
        array_splice($card['attachments'], $index, 1);
        $card['updated'] = $board->now;
        $board->log('heeft de bijlage ‘{name}’ verwijderd', $card['id'], ['name' => $item['name']]);
        return $item['id'];
    }

    /** @return array{string,string} */
    public function download(Board $board, string $id): array {
        foreach ($board->data['cards'] as $card) {
            foreach ($card['attachments'] as $item) {
                if ($item['id'] === $id) {
                    try {
                        $folder = $this->storage->getFolder('board-' . $board->data['id']);
                        return [$folder->getFile($id)->getContent(), $item['name']];
                    } catch (NotFoundException) {
                        throw PlannerError::missing();
                    }
                }
            }
        }
        throw PlannerError::missing();
    }

    /**
     * Schedule on the same connection as the board transaction. Keep batches
     * below Nextcloud's job argument limit even for a large list purge.
     * An empty list means no work. Only a board purge passes null.
     *
     * @param list<string>|null $fileIds
     * @return list<array{board:string, files:list<string>}|array{board:string, purge:true}>
     */
    public function queueCleanup(string $boardId, ?array $fileIds): array {
        $tasks = [];
        foreach ($fileIds === null ? [null] : array_chunk($fileIds, 100) as $batch) {
            $task = $batch === null ? ['board' => $boardId, 'purge' => true] : ['board' => $boardId, 'files' => $batch];
            $this->jobs->add(CleanupAttachments::class, $task);
            $tasks[] = $task;
        }
        return $tasks;
    }

    /** A failed upload has no board transaction in which to queue its cleanup. */
    public function discardUpload(string $boardId, string $fileId): void {
        if (!$this->remove($boardId, $fileId)) {
            try {
                $this->queueCleanup($boardId, [$fileId]);
            } catch (Throwable $e) {
                $this->logger->error('Could not schedule cleanup of a failed Planner upload', [
                    'board' => $boardId, 'file' => $fileId, 'exception' => $e,
                ]);
            }
        }
    }

    /**
     * Run after commit. A failed deletion or acknowledgement leaves the job for cron.
     * Retries also check for references restored since the task was scheduled.
     *
     * @param array<string,true>|null $retained Current attachments, or null for a purged board or an immediate cleanup.
     */
    public function finishCleanup(array $tasks, ?array $retained = null): void {
        foreach ($tasks as $task) {
            $boardId = $task['board'];
            try {
                if (($task['purge'] ?? false) === true) {
                    $done = $retained !== null || $this->remove($boardId, null);
                } else {
                    $done = true;
                    foreach ($task['files'] as $fileId) {
                        if (!isset($retained[$fileId]) && !$this->remove($boardId, Input::key($fileId))) {
                            $done = false;
                        }
                    }
                }
                if ($done) {
                    $this->jobs->remove(CleanupAttachments::class, $task);
                }
            } catch (Throwable $e) {
                $this->logger->warning('Could not finish Planner attachment cleanup', ['board' => $boardId, 'exception' => $e]);
            }
        }
    }

    private function remove(string $boardId, ?string $fileId): bool {
        try {
            $folder = $this->storage->getFolder('board-' . $boardId);
            if ($fileId === null) {
                $folder->delete();
            } else {
                $folder->getFile($fileId)->delete();
            }
        } catch (NotFoundException) {
            // Already gone, or the board never had attachments.
        } catch (Throwable $e) {
            $this->logger->warning('Planner kon ongebruikte opslag niet opruimen', [
                'board' => $boardId, 'file' => $fileId, 'exception' => $e,
            ]);
            return false;
        }
        return true;
    }
}
