<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Extensions;

/** Only injected in the disposable test container, never in the installable app. */
final class FixtureClient {
    public function newClient(): self {
        return $this;
    }

    public function get(string $url, array $options): object {
        if ($options['allow_redirects'] !== false || !$options['stream']) {
            throw new \LogicException('Unbounded download');
        }
        file_put_contents('/tmp/fixture-requests', $url . "\n", FILE_APPEND);
        if ($url === 'https://api.github.com/repos/Bee-Flow/Bee-Flow/git/matching-refs/tags/onespace-extension-v') {
            if (is_file('/tmp/fixture-status')) {
                $status = trim(file_get_contents('/tmp/fixture-status'));
                return $this->response('', '', (int)$status, $status === '403-limited');
            }
            $refs = ['v999.0.0', 'onespace-extension-v2.0.0-rc', 'onespace-extension-v1.1.1',
                'onespace-extension-v' . trim(file_get_contents('/tmp/fixture-version'))];
            return $this->response(json_encode(array_map(fn ($ref) => ['ref' => 'refs/tags/' . $ref], $refs)));
        }
        if (preg_match('~^https://github\.com/Bee-Flow/Bee-Flow/releases/download/onespace-extension-v(1\.\d+\.\d+)/onespace_beeflow\.zip(\.sig)?$~D', $url, $parts)) {
            $host = $parts[1] === '1.8.0' ? 'unknown.invalid' : 'release-assets.githubusercontent.com';
            return $this->response('', 'https://' . $host . '/' . $parts[1] . '.zip' . ($parts[2] ?? ''));
        }
        if (preg_match('~^https://release-assets\.githubusercontent\.com/(1\.\d+\.\d+\.zip(?:\.sig)?)$~D', $url, $parts)) {
            return $this->response(file_get_contents('/tmp/' . $parts[1]));
        }
        throw new \LogicException('Unexpected URL');
    }

    private function response(string $data, string $redirect = '', int $status = 200, bool $limited = false): object {
        return new class($data, $redirect, $status, $limited) {
            public function __construct(
                private string $data, private string $redirect, private int $status, private bool $limited,
            ) {}
            public function getBody() {
                $stream = fopen('php://temp', 'w+');
                fwrite($stream, $this->data);
                rewind($stream);
                return $stream;
            }
            public function getStatusCode(): int {
                return $this->redirect ? 302 : $this->status;
            }
            public function getHeader(string $name): string {
                return match ($name) {
                    'Location' => $this->redirect,
                    'Content-Length' => (string)strlen($this->data),
                    'X-RateLimit-Remaining' => $this->limited ? '0' : '',
                    default => '',
                };
            }
        };
    }
}
