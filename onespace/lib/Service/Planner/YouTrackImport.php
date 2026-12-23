<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\Service\LanguageCatalog;
use OCP\Http\Client\IClientService;

final class YouTrackImport {
    private const PAGE = 42;
    private const MAX_PAGES = 12;
    private const MAX_ISSUES = 5000;
    private const MAX_BYTES = 8 * 1024 * 1024;
    private const ISSUE_FIELDS = 'id,idReadable,summary,description,resolved,tags(id,name),'
        . 'customFields(name,projectCustomField(field(id,name)),value(id,name,login,fullName,email))';

    public function __construct(
        private IClientService $clients, private YouTrackAddresses $addresses, private LanguageCatalog $catalog,
        private BoardAccess $access,
    ) {
    }

    public function read(
        string $operation, mixed $url, #[\SensitiveParameter] mixed $token, mixed $boardId, mixed $sprintId,
    ): array {
        $operation = Input::choice($operation, ['boards', 'sprints', 'preview']);
        $base = $this->addresses->forImport($url);
        if (!is_string($token) || !preg_match('/\A[\x21-\x7e]{1,2048}\z/', trim($token, ' '))) {
            throw new PlannerError('Vul een geldig permanent YouTrack-token in.');
        }
        $token = trim($token, ' ');
        if ($operation === 'boards') {
            $rows = $this->collection($base, $token, '/agiles', 'id,name,currentSprint(id)');
            return ['boards' => array_map(static fn ($row) => [
                'id' => Input::key($row['id']),
                'title' => YouTrackSnapshot::name($row['name']),
                'currentSprint' => Input::key($row['currentSprint']['id'] ?? '', true),
            ], $rows)];
        }

        $path = '/agiles/' . Input::key($boardId);
        if ($operation === 'sprints') {
            $rows = $this->collection($base, $token, $path . '/sprints', 'id,name,archived');
            return ['sprints' => array_map(static fn ($row) => [
                'id' => Input::key($row['id']),
                'title' => YouTrackSnapshot::name($row['name']),
                'archived' => ($row['archived'] ?? false) === true,
            ], $rows)];
        }

        $sprint = Input::key($sprintId, true);
        $board = $this->fetch($base, $token, $path, [
            'fields' => 'name,columnSettings(field(id,name),columns(ordinal,presentation,isResolved,fieldValues(id,name)))',
        ]);
        $issues = [];
        if ($sprint !== '') {
            // The sprint resource supplies membership, including boards with sprints disabled.
            $data = $this->fetch($base, $token, $path . '/sprints/' . $sprint, [
                'fields' => 'issues(' . self::ISSUE_FIELDS . ')',
                '$top' => self::MAX_ISSUES + 1,
            ]);
            $issues = $data['issues'] ?? null;
            if (!is_array($issues) || !array_is_list($issues)) {
                throw $this->unavailable();
            }
            if (count($issues) > self::MAX_ISSUES) {
                throw PlannerError::size('Dit YouTrack-bord bevat meer dan 5.000 kaarten. Kies een kleinere sprint.');
            }
        } elseif ($this->fetch($base, $token, $path . '/sprints', ['fields' => 'id', '$top' => 1]) !== []) {
            throw new PlannerError('Kies een YouTrack-sprint om de kaarten op te halen.');
        }
        $assignees = new YouTrackAssignees($this->access, $this->access->current());
        return (new YouTrackSnapshot($base, $this->catalog, $assignees))->convert($board, $issues);
    }

    private function collection(
        string $base, #[\SensitiveParameter] string $token, string $path, string $fields,
    ): array {
        $rows = [];
        for ($page = 0; $page <= self::MAX_PAGES; ++$page) {
            $size = $page === self::MAX_PAGES ? 1 : self::PAGE;
            $batch = $this->fetch($base, $token, $path, [
                'fields' => $fields, '$skip' => $page * self::PAGE, '$top' => $size,
            ]);
            if (!array_is_list($batch) || count($batch) > $size) {
                throw $this->unavailable();
            }
            if ($page === self::MAX_PAGES && $batch !== []) {
                throw PlannerError::size('YouTrack heeft te veel borden of sprints om de keuzelijst te laden.');
            }
            foreach ($batch as $row) {
                if (!is_array($row) || !isset($row['id'], $row['name'])) {
                    throw $this->unavailable();
                }
                $rows[] = $row;
            }
            if (count($batch) < $size) {
                return $rows;
            }
        }
        return $rows;
    }

    private function fetch(
        string $base, #[\SensitiveParameter] string $token, string $path, array $query,
    ): array {
        try {
            $response = $this->clients->newClient()->get($base . '/api' . $path, [
                'query' => $query,
                'headers' => ['Authorization' => 'Bearer ' . $token, 'Accept' => 'application/json',
                    'Accept-Encoding' => 'identity', 'User-Agent' => 'OneSpace-YouTrack'],
                'allow_redirects' => false, 'http_errors' => false, 'stream' => true, 'decode_content' => false,
                // Nextcloud's cURL client can buffer the body before returning it.
                'progress' => static function ($expected, $received): void {
                    if ($expected > self::MAX_BYTES || $received > self::MAX_BYTES) {
                        throw self::tooLarge();
                    }
                },
                'timeout' => 10, 'connect_timeout' => 4, 'read_timeout' => 5,
            ]);
            $body = $response->getBody();
            try {
                $status = $response->getStatusCode();
                if ($status === 401 || $status === 403) {
                    throw new PlannerError('YouTrack weigert toegang. Controleer het token en je rechten op het bord.', 403);
                }
                if ($status === 404) {
                    throw new PlannerError('YouTrack kon dit bord of deze sprint niet vinden. Controleer het adres en je keuze.', 404);
                }
                if ($status === 429) {
                    throw new PlannerError('YouTrack ontvangt te veel verzoeken. Probeer het over een paar minuten opnieuw.', 429);
                }
                if ($status !== 200) {
                    throw $this->unavailable();
                }
                if ((int)$response->getHeader('Content-Length') > self::MAX_BYTES) {
                    throw self::tooLarge();
                }
                $bytes = is_resource($body) ? stream_get_contents($body, self::MAX_BYTES + 1) : $body;
                if (!is_string($bytes)) {
                    throw $this->unavailable();
                }
                if (strlen($bytes) > self::MAX_BYTES) {
                    throw self::tooLarge();
                }
                $data = json_decode($bytes, true, 32, JSON_THROW_ON_ERROR);
                if (!is_array($data)) {
                    throw $this->unavailable();
                }
                return $data;
            } finally {
                if (is_resource($body)) {
                    fclose($body);
                }
            }
        } catch (PlannerError $error) {
            throw $error;
        } catch (\Exception) {
            // The remote error can include the request headers or private issue data.
            throw $this->unavailable();
        }
    }

    private function unavailable(): PlannerError {
        return new PlannerError('YouTrack kon niet worden gelezen. Controleer het adres en probeer het opnieuw.', 422, 'youtrack_source');
    }

    private static function tooLarge(): PlannerError {
        return PlannerError::size('Het YouTrack-bord is te groot om te importeren. Kies een kleinere sprint.');
    }
}
