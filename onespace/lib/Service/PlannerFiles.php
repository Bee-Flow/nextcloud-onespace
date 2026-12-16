<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCA\OneSpace\Service\PlannerInput as Input;
use OCP\Files\IAppData;
use OCP\Files\NotFoundException;
use OCP\Files\SimpleFS\ISimpleFolder;
use Psr\Log\LoggerInterface;
use Throwable;

/**
 * Attachments are isolated from the owner's personal files. Storage names are
 * random server-side IDs, never filenames or paths supplied by the browser.
 */
final class PlannerFiles {
    private const MAX_SIZE = 20 * 1024 * 1024;

    public function __construct(private IAppData $storage, private LoggerInterface $logger) {
    }

    private function folder(string $boardId): ISimpleFolder {
        return $this->storage->getFolder('/')->getOrCreateFolder('board-' . $boardId);
    }

    public function attach(PlannerBoard $board, string $cardId, ?array $upload): string {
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
            $this->clean($board->data['id'], $id);
            $this->logger->warning('Planner kon de bijlage niet opslaan', ['exception' => $e]);
            throw new PlannerError('Opslaan van de bijlage is mislukt.', 507, 'storage');
        } finally {
            if (is_resource($source)) {
                fclose($source);
            }
        }
        return $id;
    }

    public function detach(PlannerBoard $board, array $data): string {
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
    public function download(PlannerBoard $board, string $id): array {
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

    /** Remove blobs only once no committed metadata authorizes their use. */
    public function clean(string $boardId, ?string $fileId = null): void {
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
        }
    }
}
