<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

use OCP\Http\Client\IClientService;

final class ReleaseFeed {
    private const CDN = ['release-assets.githubusercontent.com', 'objects.githubusercontent.com'];

    public function __construct(private IClientService $clients) {
    }

    /** Bee Flow also ships unrelated software. Never use the repository's Latest release. */
    public function latest(string $id): ?string {
        $app = Catalog::lookup($id);
        $url = 'https://api.github.com/repos/' . $app['repository'] . '/git/matching-refs/tags/' . $app['tag'];
        $refs = json_decode($this->read($url, 1024 * 1024), true, 12);
        if (!is_array($refs) || !array_is_list($refs)) {
            throw new ExtensionError('source', 502);
        }
        $prefix = 'refs/tags/' . $app['tag'];
        $latest = null;
        foreach ($refs as $ref) {
            $name = $ref['ref'] ?? null;
            if (!is_string($name) || !str_starts_with($name, $prefix)) {
                continue;
            }
            $version = substr($name, strlen($prefix));
            if (Catalog::validVersion($version) && version_compare($version, $app['minimum'], '>=')
                && ($latest === null || version_compare($version, $latest, '>'))) {
                $latest = $version;
            }
        }
        return $latest;
    }

    /** Only return bytes that are safe to pass to the ZIP parser. */
    public function verified(string $id, string $version): string {
        $app = Catalog::lookup($id);
        if (!Catalog::validVersion($version) || version_compare($version, $app['minimum'], '<')) {
            throw new ExtensionError('version');
        }
        $url = 'https://github.com/' . $app['repository'] . '/releases/download/'
            . $app['tag'] . $version . '/' . $id . '.zip';
        $signature = base64_decode(trim($this->read($url . '.sig', 128, true)), true);
        $key = base64_decode($app['ed25519'], true);
        if (strlen((string)$signature) !== SODIUM_CRYPTO_SIGN_BYTES
            || strlen((string)$key) !== SODIUM_CRYPTO_SIGN_PUBLICKEYBYTES) {
            throw new ExtensionError('signature', 422);
        }
        $zip = $this->read($url, 4 * 1024 * 1024, true);
        if (!sodium_crypto_sign_verify_detached($signature, "OneSpace extension v1\n$id\n$version\n" . $zip, $key)) {
            throw new ExtensionError('signature', 422);
        }
        return $zip;
    }

    private function read(string $url, int $limit, bool $asset = false): string {
        try {
            $response = $this->clients->newClient()->get($url, [
                'headers' => ['User-Agent' => 'OneSpace-Extensions', 'Accept-Encoding' => 'identity'],
                'allow_redirects' => false, 'http_errors' => false, 'stream' => true,
                'timeout' => 20, 'connect_timeout' => 5, 'read_timeout' => 10,
            ]);
            $body = $response->getBody();
            try {
                $status = $response->getStatusCode();
                if ($status === 429 || ($status === 403 && $response->getHeader('X-RateLimit-Remaining') === '0')) {
                    throw new ExtensionError('rate_limit', 429);
                }
                if ($asset && in_array($status, [301, 302, 303, 307, 308], true)) {
                    $next = $response->getHeader('Location');
                    $parts = parse_url($next);
                    if (!in_array($parts['host'] ?? '', self::CDN, true)
                        || !str_starts_with($next, 'https://' . $parts['host'] . '/')
                        || preg_match('/[\x00-\x20\\\\]/', $next)) {
                        throw new ExtensionError('source', 502);
                    }
                    return $this->read($next, $limit);
                }
                if ($status !== 200 || (int)$response->getHeader('Content-Length') > $limit) {
                    throw new ExtensionError('source', 502);
                }
                $data = is_resource($body) ? stream_get_contents($body, $limit + 1) : $body;
                if (!is_string($data) || $data === '' || strlen($data) > $limit) {
                    throw new ExtensionError('source', 502);
                }
                return $data;
            } finally {
                if (is_resource($body)) {
                    fclose($body);
                }
            }
        } catch (ExtensionError $e) {
            throw $e;
        } catch (\Throwable) {
            // HTTP errors may contain private, short-lived GitHub asset URLs.
            throw new ExtensionError('source', 502);
        }
    }
}
