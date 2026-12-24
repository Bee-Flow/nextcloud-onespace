<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

/**
 * Overwriting is limited to native OneSpace files of the same format. External
 * diagrams are imported in the browser and must be saved as a new document.
 */
final class DiagramDocument {
    public const MAX_BYTES = 12 * 1024 * 1024;
    private const TREE = ['mxfile', 'diagram', 'mxGraphModel', 'root', 'mxCell', 'mxGeometry'];

    private const NS = 'http://graphml.graphdrawing.org/xmlns';

    public static function valid(string $path, string $xml): bool {
        $graphml = str_ends_with(strtolower($path), '.graphml');
        $prefix = $graphml ? '<graphml xmlns="' . self::NS . '"><desc>OneSpace</desc>'
            : '<mxfile host="OneSpace" compressed="false">';
        if ((!$graphml && !str_ends_with(strtolower($path), '.drawio'))
            || strlen($xml) > self::MAX_BYTES || !str_starts_with($xml, $prefix)
            || str_contains($xml, '<!') || str_contains($xml, '<?') || str_contains($xml, "\0")) {
            return false;
        }
        $reader = new \XMLReader();
        $old = libxml_use_internal_errors(true);
        try {
            if (!$reader->XML($xml, 'UTF-8', LIBXML_NONET)) {
                return false;
            }
            if ($graphml) {
                return (new GraphmlDocument($reader))->valid();
            }
            $count = 0;
            $closed = false;
            while ($reader->read()) {
                if ($reader->nodeType === \XMLReader::END_ELEMENT) {
                    $closed = $reader->depth === 0;
                    continue;
                }
                if ($reader->nodeType !== \XMLReader::ELEMENT || $reader->name !== (self::TREE[$reader->depth] ?? null)
                    || $reader->attributeCount > 32 || ++$count > 100000) {
                    return false;
                }
            }
            return $closed && $count >= 6 && libxml_get_last_error() === false;
        } finally {
            $reader->close();
            libxml_clear_errors();
            libxml_use_internal_errors($old);
        }
    }
}
