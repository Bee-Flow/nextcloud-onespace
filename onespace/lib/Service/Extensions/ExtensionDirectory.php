<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCA\OneSpace\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\ICacheFactory;
use OCP\IConfig;
use Psr\Log\LoggerInterface;

final class ExtensionDirectory {
    public function __construct(
        private IConfig $config,
        private IAppManager $apps,
        private ICacheFactory $cache,
        private LoggerInterface $logger,
    ) {
    }

    /** Use only configured writable app roots. Never follow a provider symlink or patch the host. */
    public function destination(string $id): ?string {
        Catalog::lookup($id);
        $host = dirname($this->apps->getAppPath(Application::ID));
        $paths = $this->config->getSystemValue('apps_paths', null);
        if ($paths === null && basename($host) === 'apps') {
            $paths = [['path' => $host, 'writable' => true]];
        }
        $preferred = null;
        $found = null;
        foreach (is_array($paths) ? $paths : [] as $root) {
            $base = realpath($root['path'] ?? '');
            if (empty($root['path']) || !$base) {
                continue;
            }
            $target = $base . '/' . $id;
            $writable = ($root['writable'] ?? false) === true && is_writable($base);
            if (is_link($target)) {
                return null;
            }
            if (file_exists($target)) {
                if ($found || !$writable || !is_dir($target)) {
                    return null;
                }
                $found = $target;
            }
            if ($writable && ($preferred === null || $base === realpath($host))) {
                $preferred = $target;
            }
        }
        return $found ?? $preferred;
    }

    /** Preserve any local modifications, including unrelated files and links. */
    public function digest(string $dir): string {
        if (!is_dir($dir) || is_link($dir)) {
            throw new ExtensionError('unmanaged', 409);
        }
        $files = [];
        $size = 0;
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::SELF_FIRST,
        );
        foreach ($iterator as $item) {
            $path = $item->getPathname();
            $name = substr($path, strlen($dir) + 1);
            if ($item->isLink() || count($files) > PanelPackage::MAX_FILES * 2) {
                throw new ExtensionError('unmanaged', 409);
            }
            if ($item->isDir()) {
                $files[$name] = 'dir';
                continue;
            }
            if (!$item->isFile() || ($size += $item->getSize()) > PanelPackage::MAX_EXPANDED
                || !($hash = hash_file('sha256', $path))) {
                throw new ExtensionError('unmanaged', 409);
            }
            $files[$name] = $hash;
        }
        ksort($files);
        return hash('sha256', json_encode($files, JSON_THROW_ON_ERROR));
    }

    /** Prepare on the same filesystem. Keep the old tree until Nextcloud accepts the change. */
    public function replace(string $path, ?string $previous, ?callable $prepare, callable $commit, callable $restore): void {
        $work = dirname($path) . '/.onespace-' . bin2hex(random_bytes(16));
        $old = $work . '/old';
        $new = $work . '/new';
        if (!mkdir($work, 0700)) {
            throw new ExtensionError('storage', 503);
        }
        $keep = false;
        try {
            $next = null;
            if ($prepare) {
                if (!mkdir($new, 0755)) {
                    throw new ExtensionError('storage', 503);
                }
                $prepare($new);
                // Nextcloud 35 keys cached XML by path and whole-second mtime.
                // Keep consecutive installations distinct even on a shared filesystem.
                $oldInfo = $path . '/appinfo/info.xml';
                if ($previous !== null && is_file($oldInfo)
                    && !touch($new . '/appinfo/info.xml', max(time(), filemtime($oldInfo) + 1))) {
                    throw new ExtensionError('storage', 503);
                }
                $next = $this->digest($new);
            }
            clearstatcache();
            if ($previous === null) {
                if (file_exists($path) || is_link($path)) {
                    throw new ExtensionError('unmanaged', 409);
                }
            } elseif (!hash_equals($previous, $this->digest($path)) || !rename($path, $old)) {
                throw new ExtensionError('unmanaged', 409);
            }
            $swapped = false;
            try {
                if ($prepare) {
                    if (!rename($new, $path)) {
                        throw new ExtensionError('storage', 503);
                    }
                    $swapped = true;
                }
                $this->invalidate($path, $old);
                $commit($next);
            } catch (\Throwable $error) {
                // In a failed rollback the backup must never be destroyed by cleanup.
                $keep = true;
                try {
                    if (($swapped && !rename($path, $new)) || ($previous !== null && !rename($old, $path))) {
                        throw new \RuntimeException('Restore failed');
                    }
                    $this->invalidate($path, $new);
                    $restore();
                    $keep = false;
                } catch (\Throwable $exception) {
                    $this->logger->critical('Extension restore needs attention in {path}', ['path' => $work, 'exception' => $exception]);
                    throw new ExtensionError('recovery', 500);
                }
                throw $error;
            }
        } finally {
            if (!$keep) {
                $this->cleanup($work);
            }
        }
    }

    private function invalidate(string $path, string $prior): void {
        clearstatcache();
        // A failed attempt can have populated the same path and mtime as a subsequent update.
        $info = $path . '/appinfo/info.xml';
        $cache = $this->cache->createLocal('core.appinfo');
        foreach ([$info, $prior . '/appinfo/info.xml'] as $candidate) {
            if (is_file($candidate)) {
                $cache->remove($info . filemtime($candidate));
            }
        }
        if (function_exists('opcache_invalidate')) {
            foreach ([$prior, $path] as $base) {
                foreach (glob($base . '/lib/*/*.php') ?: [] as $file) {
                    opcache_invalidate($path . substr($file, strlen($base)), true);
                }
            }
        }
        $this->apps->clearAppsCache();
    }

    private function cleanup(string $work): void {
        try {
            $items = new \RecursiveIteratorIterator(
                new \RecursiveDirectoryIterator($work, \FilesystemIterator::SKIP_DOTS),
                \RecursiveIteratorIterator::CHILD_FIRST,
            );
            foreach ($items as $item) {
                $path = $item->getPathname();
                if ($item->isDir() && !$item->isLink()) {
                    rmdir($path);
                } else {
                    unlink($path);
                }
            }
            rmdir($work);
        } catch (\Throwable $e) {
            $this->logger->warning('Clean up the extension staging folder {path}', ['path' => $work, 'exception' => $e]);
        }
    }
}
