<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Service;

use OCP\L10N\IFactory;

final class LanguageCatalog {
    private ?array $messages = null;
    private const DIRECTORY = __DIR__ . '/../../translations/';

    public function __construct(private IFactory $languages) {
    }

    public function t(string $source, array $parameters = []): string {
        $this->messages ??= $this->forPage(true)['messages'];
        $text = $this->messages[$source] ?? $source;
        return self::format(is_string($text) ? $text : $source, $parameters);
    }

    /** Substitute each value once. A user-supplied title can contain braces. */
    public static function format(string $template, array $parameters): string {
        $values = [];
        foreach ($parameters as $key => $value) {
            $values['{' . $key . '}'] = (string)$value;
        }
        return $values === [] ? $template : strtr($template, $values);
    }

    /**
     * Resolve language separately from the account's number/date locale.
     * Merge base tags first so regional catalogs may override a handful of keys.
     * Third-party app pages only need the labels for shared navigation.
     *
     * @return array{language:string, messages:array}
     */
    public function forPage(bool $workspace, bool $settings = false): array {
        $language = 'nl';
        $messages = [];
        $tag = strtolower(str_replace('_', '-', $this->languages->findLanguage()));
        // The extension manager defaults to English. Keep the existing workspace fallback unchanged.
        if ($settings && explode('-', $tag, 2)[0] !== 'nl') {
            $tag = 'en';
        }
        if (preg_match('/\A[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,4}\z/D', $tag) === 1) {
            $candidate = '';
            foreach (explode('-', $tag) as $part) {
                $candidate = ltrim($candidate . '-' . $part, '-');
                $file = self::DIRECTORY . $candidate . '.json';
                if (!is_file($file) || !is_readable($file)) {
                    continue;
                }
                $catalog = json_decode((string)file_get_contents($file), true);
                if (!is_array($catalog)) {
                    continue;
                }
                foreach ($catalog as $group => $entries) {
                    if ($group === 'unused' || ($group === 'extensions' && !$settings)
                        || !is_array($entries) || (!$workspace && $group !== 'navigation')) {
                        continue;
                    }
                    foreach ($entries as $key => $value) {
                        if (is_string($value) && trim($value) !== '') {
                            $messages[$key] = $value;
                        } elseif (is_array($value) && is_string($value['other'] ?? null) && trim($value['other']) !== '') {
                            $messages[$key] = $value;
                        }
                    }
                }
                $language = $candidate;
            }
        }
        return ['language' => $language, 'messages' => $messages];
    }
}
