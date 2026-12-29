<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** Kenmerken waarmee een bericht, Message-ID of adres wordt teruggevonden zonder het zelf te bewaren. */
class Sleutels {
	public function __construct(
		public string $geheim,
	) {
	}

	/**
	 * Identiteit van een bericht: Message-ID plus ontvangsttijd op de server (INTERNALDATE). Die blijft gelijk bij
	 * verplaatsen, maar is anders als dezelfde mail nog eens wordt bezorgd.
	 */
	public function bericht(int $accountId, string $messageId, int $ontvangen): string {
		return $this->hash('b|' . $accountId . '|' . trim($messageId, '<> ') . '|' . $ontvangen);
	}

	public function msgid(string $messageId): string {
		return $this->hash('m|' . trim($messageId, '<> '));
	}

	public function adres(string $email): string {
		return $this->hash('a|' . Adres::normaal($email));
	}

	/** Kenmerk van de gebruiker voor Rspamd: geen naam of adres, en zonder onze sleutel niet te herleiden. */
	public function gebruiker(): string {
		return substr($this->hash('g|rspamd'), 0, 40);
	}

	private function hash(string $s): string {
		return hash_hmac('sha256', $s, $this->geheim);
	}

	/** Mail verzint zelf een Message-ID als die ontbreekt, en bij verplaatsen weer een andere: niet te volgen. */
	public static function volgbaar(?string $messageId): bool {
		return $messageId !== null && trim($messageId, '<> ') !== '' && !str_contains($messageId, 'nextcloud-mail-generated');
	}
}
