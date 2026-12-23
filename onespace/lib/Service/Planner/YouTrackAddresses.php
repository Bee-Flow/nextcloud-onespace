<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service\Planner;

use OCA\OneSpace\AppInfo\Application;
use OCP\IAppConfig;
use OCP\IConfig;

final class YouTrackAddresses {
    private const PREFIX = 'youtrack_address_';
    private const LABEL = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';

    public function __construct(private IConfig $system, private IAppConfig $config) {
    }

    public function check(mixed $url): array {
        $base = $this->normalize($url);
        $approved = $this->cloud($base) || in_array($base, $this->systemAddresses(), true)
            || $this->config->getValueString(Application::ID, self::key($base)) === $base;
        return ['url' => $base, 'approved' => $approved];
    }

    public function forImport(mixed $url): string {
        $address = $this->check($url);
        if (!$address['approved']) {
            throw new PlannerError(
                'Dit YouTrack-adres is niet beschikbaar voor import. Vraag je Nextcloud-beheerder om het toe te voegen.',
                reason: 'youtrack_unapproved',
            );
        }
        return $address['url'];
    }

    public function list(): array {
        $addresses = [];
        foreach ($this->config->searchKeys(Application::ID, self::PREFIX) as $key) {
            $base = $this->config->getValueString(Application::ID, $key);
            if ($base !== '' && $key === self::key($base)) {
                $addresses[$base] = ['url' => $base, 'managed' => true];
            }
        }
        foreach ($this->systemAddresses() as $base) {
            if (isset($addresses[$base])) {
                $addresses[$base]['configured'] = true;
            } else {
                $addresses[$base] = ['url' => $base, 'managed' => false];
            }
        }
        ksort($addresses, SORT_STRING);
        return array_values($addresses);
    }

    public function change(mixed $url, mixed $allow): array {
        $allow = Input::flag($allow);
        $base = $this->normalize($url);
        $configured = $this->cloud($base) || in_array($base, $this->systemAddresses(), true);
        if (!$allow) {
            if ($configured && $this->config->getValueString(Application::ID, self::key($base)) !== $base) {
                throw PlannerError::denied();
            }
            $this->config->deleteKey(Application::ID, self::key($base));
        } elseif (!$configured) {
            // Separate config keys keep simultaneous approvals of different addresses independent.
            $this->config->setValueString(Application::ID, self::key($base), $base);
        }
        return $this->check($base) + ['addresses' => $this->list()];
    }

    private static function key(string $base): string {
        return self::PREFIX . rtrim(strtr(base64_encode(hash('sha256', $base, true)), '+/', '-_'), '=');
    }

    private function systemAddresses(): array {
        $allowed = $this->system->getSystemValue('onespace_youtrack_urls', []);
        return is_array($allowed) ? array_filter($allowed, 'is_string') : [];
    }

    private function normalize(mixed $url): string {
        $label = self::LABEL;
        if (!is_string($url) || strlen($url) > 400
            || !preg_match('~\Ahttps://(' . $label . '(?:\.' . $label . ')+)((?:/[a-z0-9_-][a-z0-9._-]*)*)/?\z~i', trim($url), $parts)) {
            throw new PlannerError('Vul de HTTPS-basis-URL van YouTrack in.', reason: 'youtrack_invalid_address');
        }
        $host = strtolower($parts[1]);
        $path = $parts[2];
        if ($path === '' && preg_match('~\A' . $label . '\.myjetbrains\.com\z~', $host)) {
            $path = '/youtrack';
        }
        return 'https://' . $host . $path;
    }

    private function cloud(string $base): bool {
        return preg_match('~\Ahttps://' . self::LABEL . '(?:\.youtrack\.cloud|\.myjetbrains\.com/youtrack)\z~', $base) === 1;
    }
}
