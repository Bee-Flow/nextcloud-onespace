<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCP\App\IAppManager;
use OCP\ITempManager;
use OCP\ServerVersion;
use ZipArchive;

/** Only stateless panel providers are supported, never general-purpose app archives. */
final class PanelPackage {
    public const MAX_FILES = 128;
    public const MAX_EXPANDED = 8388608;
    private const REQUIRED = [
        'appinfo/info.xml', 'lib/AppInfo/Application.php', 'lib/Listener/RegisterPanelListener.php',
        'js/assistant.js', 'css/integrations.css', 'LICENSE',
    ];

    public function __construct(
        private ITempManager $temp,
        private IAppManager $apps,
        private ServerVersion $server,
    ) {
    }

    /** The caller has already checked the detached signature over the exact bytes, ID and version. */
    public function unpack(string $bytes, string $id, string $version, string $directory): void {
        $file = $this->temp->getTemporaryFile('.zip');
        if (!$file || file_put_contents($file, $bytes) !== strlen($bytes)) {
            throw new ExtensionError('storage', 503);
        }
        $zip = new ZipArchive();
        try {
            if ($zip->open($file, ZipArchive::RDONLY | ZipArchive::CHECKCONS) !== true) {
                throw new ExtensionError('package', 422);
            }
            try {
                $this->extract($zip, $id, $directory);
            } finally {
                $zip->close();
            }
        } finally {
            unlink($file);
        }
        $this->checkMetadata($directory . '/appinfo/info.xml', $id, $version);
    }

    private function extract(ZipArchive $zip, string $id, string $directory): void {
        if ($zip->numFiles > self::MAX_FILES) {
            throw new ExtensionError('package', 422);
        }
        $seen = [];
        $remaining = self::MAX_EXPANDED;
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $entry = $zip->statIndex($i);
            $name = $entry['name'] ?? '';
            $relative = substr($name, strlen($id) + 1);
            if (!str_starts_with($name, $id . '/') || !self::allowed($relative) || isset($seen[strtolower($relative)])
                || !$zip->getExternalAttributesIndex($i, $system, $attributes)
                || $system !== ZipArchive::OPSYS_UNIX || (($attributes >> 16) & 0170000) !== 0100000
                || $entry['size'] < 1 || $entry['size'] > min(2097152, $remaining)
                || ($entry['encryption_method'] ?? 0) !== ZipArchive::EM_NONE) {
                throw new ExtensionError('package', 422);
            }
            $seen[strtolower($relative)] = true;
            $remaining -= $entry['size'];
            $contents = $zip->getFromIndex($i, $entry['size'] + 1);
            if (!is_string($contents) || strlen($contents) !== $entry['size']) {
                throw new ExtensionError('package', 422);
            }
            $path = $directory . '/' . $relative;
            if ((!is_dir(dirname($path)) && !mkdir(dirname($path), 0755, true))
                || file_put_contents($path, $contents) !== $entry['size']) {
                throw new ExtensionError('storage', 503);
            }
        }
        foreach (self::REQUIRED as $name) {
            if (!is_file($directory . '/' . $name)) {
                throw new ExtensionError('package', 422);
            }
        }
    }

    private static function allowed(string $name): bool {
        return in_array($name, [...self::REQUIRED, 'README.md', 'img/app.svg'], true)
            || preg_match('~^lib/(?:Controller|Service|Listener|Middleware)/[A-Z][A-Za-z0-9]{0,80}\.php$~D', $name)
            || preg_match('~^(?:translations/[a-z][a-z0-9-]{1,30}\.json|licenses/[a-zA-Z0-9-]{1,80}\.txt)$~D', $name);
    }

    private function checkMetadata(string $path, string $id, string $version): void {
        $raw = file_get_contents($path);
        if (!$raw || strlen($raw) > 32768 || stripos($raw, '<!') !== false || str_contains($raw, "\0")) {
            throw new ExtensionError('package', 422);
        }
        $xml = simplexml_load_string($raw, options: LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
        if ($xml === false || $xml->getName() !== 'info' || count($xml->id) !== 1 || count($xml->version) !== 1
            || (string)$xml->id !== $id || (string)$xml->version !== $version
            || (string)$xml->namespace !== Catalog::lookup($id)['namespace']
            || (string)$xml->licence !== 'AGPL-3.0-or-later' || !isset($xml->dependencies->nextcloud)) {
            throw new ExtensionError('package', 422);
        }
        foreach ($xml->children() as $key => $value) {
            if (!in_array($key, ['id', 'name', 'summary', 'description', 'version', 'licence', 'author',
                'namespace', 'category', 'website', 'bugs', 'repository', 'dependencies'], true)) {
                throw new ExtensionError('package', 422);
            }
        }
        $info = $this->apps->getAppInfoByPath($path);
        if (!$info || ($info['id'] ?? '') !== $id || ($info['version'] ?? '') !== $version
            || !$this->apps->isAppCompatible($this->server->getVersionString(), $info)) {
            throw new ExtensionError('incompatible', 422);
        }
    }
}
