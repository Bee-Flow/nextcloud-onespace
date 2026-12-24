<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

use XMLReader;

/** Streaming validation of the native subset written by src/diagrams/graphml.js. */
final class GraphmlDocument {
    // Keep in sync with catalog.js and icons.js. Unknown shapes and icons
    // can be imported as copies, but the editor cannot round-trip them.
    private const SHAPES = [
        'process', 'terminator', 'decision', 'data', 'database', 'document', 'subprocess', 'preparation',
        'delay', 'ellipse', 'cloud', 'server', 'screen', 'actor', 'note', 'text', 'system', 'symbol',
        'heading', 'zone', 'lane',
    ];
    // Encoded SVG lengths count towards the same document budget as model.js.
    private const ICON_BYTES = [
        'kubernetes' => 5243, 'docker' => 1559, 'postgresql' => 5111, 'github' => 1451, 'linux' => 5359,
        'aws' => 3231, 'nextcloud' => 4931, 'cloudflare' => 2071, 'gitlab' => 1371, 'digitalocean' => 1135,
        'windows' => 911, 'ubuntu' => 1911, 'debian' => 6723, 'redhat' => 1319, 'android' => 1835, 'apple' => 1271,
        'raspberry' => 5667, 'chrome' => 1255, 'cloud' => 499, 'api' => 463, 'server' => 539, 'gateway' => 475,
        'cluster' => 491, 'container' => 487, 'function' => 483, 'app' => 483, 'worker' => 607, 'cpu' => 515,
        'ai' => 515, 'balance' => 487, 'database' => 527, 'storage' => 491, 'redis' => 499, 'cache' => 451,
        'queue' => 479, 'events' => 563, 'warehouse' => 479, 'table' => 463, 'folder' => 447, 'backup' => 463,
        'search' => 475, 'metrics' => 443, 'internet' => 515, 'firewall' => 495, 'identity' => 475, 'key' => 475,
        'lock' => 475, 'router' => 479, 'wifi' => 479, 'switch' => 483, 'desktop' => 463, 'laptop' => 455,
        'phone' => 499, 'building' => 491, 'person' => 479, 'team' => 515, 'inbox' => 463, 'review' => 471,
        'check' => 483, 'alert' => 451, 'message' => 467, 'email' => 447, 'calendar' => 483, 'kanban' => 503,
        'payment' => 451, 'order' => 495, 'delivery' => 543, 'git' => 1339, 'bitbucket' => 1099, 'jenkins' => 6411,
        'nodejs' => 2151, 'python' => 1603, 'react' => 4391, 'vue' => 863, 'php' => 1723, 'java' => 2123,
        'go' => 2607, 'rust' => 8075, 'npm' => 1047, 'microsoft' => 891, 'google' => 1019, 'slack' => 1779,
        'google-drive' => 879, 'dropbox' => 1031, 'confluence' => 1379, 'notion' => 1811, 'figma' => 1759,
        'salesforce' => 6199, 'stripe' => 2263, 'wordpress' => 1891, 'openai' => 2547,
    ];
    private const FIELDS = [
        'graph' => ['name', 'width', 'height'],
        'node' => ['label', 'stroke', 'strokeWidth', 'dashed', 'icon', 'detail', 'type', 'x', 'y',
            'w', 'h', 'fill', 'color', 'fontSize', 'bold'],
        'edge' => ['label', 'stroke', 'strokeWidth', 'dashed', 'route', 'arrows', 'bendX', 'bendY'],
    ];
    private const RANGE = [
        'width' => [200, 12000], 'height' => [200, 12000], 'x' => [0, 12000], 'y' => [0, 12000],
        'w' => [24, 12000], 'h' => [24, 12000], 'bendX' => [0, 12000], 'bendY' => [0, 12000],
        'fontSize' => [8, 48], 'strokeWidth' => [1, 8],
    ];
    private int $items = 0;
    private int $textBudget = 9000000;

    public function __construct(private XMLReader $xml) {
    }

    private function expect(bool $ok): void {
        if (!$ok) {
            throw new \UnexpectedValueException();
        }
    }

    private function advance(): void {
        $this->expect($this->xml->read());
    }

    private function start(string $name, int $attributes, bool $empty = false): void {
        $this->expect($this->xml->nodeType === XMLReader::ELEMENT && $this->xml->name === $name
            && $this->xml->attributeCount === $attributes && $this->xml->isEmptyElement === $empty);
    }

    private function end(string $name): void {
        $this->expect($this->xml->nodeType === XMLReader::END_ELEMENT && $this->xml->name === $name);
    }

    private function text(string $tag): string {
        $this->advance();
        $value = '';
        if (in_array($this->xml->nodeType, [XMLReader::TEXT, XMLReader::SIGNIFICANT_WHITESPACE], true)) {
            $value = $this->xml->value;
            $this->advance();
        }
        $this->end($tag);
        $this->advance();
        return $value;
    }

    private function id(): string {
        $id = (string)$this->xml->getAttribute('id');
        $this->expect((bool)preg_match('/\A[a-zA-Z0-9._:-]{1,80}\z/D', $id));
        return $id;
    }

    private function scalar(string $field, string $value): bool {
        if (isset(self::RANGE[$field])) {
            [$min, $max] = self::RANGE[$field];
            return (string)(int)$value === $value && (int)$value >= $min && (int)$value <= $max;
        }
        if (in_array($field, ['label', 'name', 'detail'], true)) {
            if (str_contains($value, "\r")) {
                return false;
            }
            // The browser measures strings in UTF-16 code units.
            $length = strlen(mb_convert_encoding($value, 'UTF-16LE', 'UTF-8')) / 2;
            if ($field === 'name') {
                return $length > 0 && $length <= 100;
            }
            $this->textBudget -= 6 * $length;
            return $this->textBudget >= 0 && $length <= ($field === 'detail' ? 120 : 1024);
        }
        return match ($field) {
            'bold', 'dashed' => in_array($value, ['true', 'false'], true),
            'fill', 'stroke', 'color' => ($field !== 'color' && $value === 'none')
                || (bool)preg_match('/\A#[0-9a-f]{6}\z/iD', $value),
            'arrows' => in_array($value, ['none', 'end', 'both'], true),
            'route' => in_array($value, ['straight', 'orthogonal'], true),
            'icon' => $value === '' || isset(self::ICON_BYTES[$value]),
            'type' => in_array($value, self::SHAPES, true),
            default => false,
        };
    }

    private function data(string $scope): array {
        $this->advance();
        $data = [];
        foreach (self::FIELDS[$scope] as $field) {
            if ($field === 'bendX' && $this->xml->nodeType === XMLReader::END_ELEMENT) {
                break;
            }
            $this->start('data', 1);
            $this->expect($this->xml->getAttribute('key') === $scope . '-' . $field);
            $data[$field] = $this->text('data');
            $this->expect($this->scalar($field, $data[$field]));
        }
        return $data;
    }

    private function graph(): void {
        $this->start('graph', 2);
        $direction = $this->xml->getAttribute('edgedefault');
        $this->expect(in_array($direction, ['directed', 'undirected'], true));
        $page = $this->data('graph');
        $ids = [];
        $edges = false;
        $hasArrows = false;
        while ($this->xml->nodeType === XMLReader::ELEMENT) {
            $id = $this->id();
            $this->expect(!isset($ids[$id]) && $id !== '0' && $id !== '1'
                && count($ids) < 1200 && ++$this->items <= 4000);
            $tag = $this->xml->name;
            if ($tag === 'node') {
                $this->start('node', 1);
                $this->expect(!$edges);
                $node = $this->data('node');
                $this->expect($node['icon'] === '' || in_array($node['type'], ['system', 'symbol', 'zone'], true));
                $this->textBudget -= self::ICON_BYTES[$node['icon']] ?? 0;
                $this->expect($this->textBudget >= 0);
                $this->expect($node['detail'] === '' || (in_array($node['type'], ['system', 'heading'], true)
                    && !str_contains($node['detail'], "\n")));
                $this->expect($node['x'] + $node['w'] <= $page['width'] && $node['y'] + $node['h'] <= $page['height']);
            } else {
                $edges = true;
                $directed = $this->xml->getAttribute('directed');
                $this->start('edge', $directed === null ? 3 : 4);
                $from = $this->xml->getAttribute('source');
                $to = $this->xml->getAttribute('target');
                $this->expect($from !== $to && ($ids[$from] ?? '') === 'node' && ($ids[$to] ?? '') === 'node');
                $edge = $this->data('edge');
                $this->expect($edge['stroke'] !== 'none');
                $hasArrows = $hasArrows || $edge['arrows'] !== 'none';
                $this->expect($directed === ($direction === 'directed' && $edge['arrows'] === 'none' ? 'false' : null));
                $this->expect(($edge['bendX'] ?? 0) <= $page['width'] && ($edge['bendY'] ?? 0) <= $page['height']);
            }
            $ids[$id] = $tag;
            $this->end($tag);
            $this->advance();
        }
        $this->expect($hasArrows === ($direction === 'directed'));
        $this->end('graph');
        $this->advance();
    }

    public function valid(): bool {
        try {
            $this->advance();
            $this->start('graphml', 1);
            $this->advance();
            $this->start('desc', 0);
            $this->expect($this->text('desc') === 'OneSpace');
            foreach (self::FIELDS as $scope => $fields) {
                foreach ($fields as $field) {
                    $this->start('key', 4, true);
                    $type = isset(self::RANGE[$field]) ? 'int'
                        : (in_array($field, ['bold', 'dashed'], true) ? 'boolean' : 'string');
                    $this->expect($this->xml->getAttribute('id') === $scope . '-' . $field
                        && $this->xml->getAttribute('for') === $scope
                        && $this->xml->getAttribute('attr.name') === $field
                        && $this->xml->getAttribute('attr.type') === $type);
                    $this->advance();
                }
            }
            $pages = [];
            while ($this->xml->nodeType === XMLReader::ELEMENT) {
                $id = $this->id();
                $this->expect(!isset($pages[$id]) && count($pages) < 24);
                $pages[$id] = true;
                $this->graph();
            }
            $this->end('graphml');
            return $pages !== [] && !$this->xml->read() && libxml_get_last_error() === false;
        } catch (\UnexpectedValueException) {
            return false;
        }
    }
}
