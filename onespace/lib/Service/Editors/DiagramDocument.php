<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Editors;

/**
 * Overwriting is limited to OneSpace's uncompressed draw.io output. External
 * diagrams are imported in the browser and must be saved as a new document.
 */
final class DiagramDocument {
    public const MAX_BYTES = 12 * 1024 * 1024;
    private const TREE = ['mxfile', 'diagram', 'mxGraphModel', 'root', 'mxCell', 'mxGeometry'];

    public static function valid(string $xml): bool {
        if (strlen($xml) > self::MAX_BYTES || !str_starts_with($xml, '<mxfile host="OneSpace" compressed="false">')
            || str_contains($xml, '<!') || str_contains($xml, '<?') || str_contains($xml, "\0")) {
            return false;
        }
        $reader = new \XMLReader();
        $old = libxml_use_internal_errors(true);
        try {
            if (!$reader->XML($xml, 'UTF-8', LIBXML_NONET)) {
                return false;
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
