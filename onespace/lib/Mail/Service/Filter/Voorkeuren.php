<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\App\IAppManager;
use OCP\IConfig;
use OCP\IUserManager;

/** Voorkeuren en instellingen van de filters. */
class Voorkeuren {
	/** Voorkeur => toegestane waarden; de eerste is de standaard. Zie ook VoorkeurListener. */
	public const WAARDEN = [
		'contactenBewaren' => ['uit', 'aan'],
		// Spam staat in 1.4.0 uit (besluit Tom, 01-12): met één toegestane waarde kan niemand het aanzetten.
		'spamStand' => ['uit'],
		'prioriteitFilter' => ['aan', 'uit'],
	];

	public function __construct(
		private IConfig $config,
		private IAppManager $apps,
		private IUserManager $gebruikers,
	) {
	}

	public function lees(string $uid, string $naam): string {
		$v = $this->config->getUserValue($uid, Application::ID, $naam, '');
		if ($v === '') {
			$v = $this->config->getUserValue($uid, 'beeflow_mail', $naam, '');
		}
		return in_array($v, self::WAARDEN[$naam], true) ? $v : self::WAARDEN[$naam][0];
	}

	/** Alleen voor gebruikers voor wie zowel OneSpace Mail als Mail aanstaat. */
	public function actief(string $uid): bool {
		return MailAccess::mayProcess($this->apps, $this->gebruikers->get($uid));
	}

	public function ietsAan(string $uid): bool {
		foreach (array_keys(self::WAARDEN) as $n) {
			if ($this->lees($uid, $n) !== 'uit') {
				return true;
			}
		}
		return false;
	}

	/** Berichten van voor dit tijdstip worden met rust gelaten; 0 = niet geactiveerd. */
	public function vanaf(): int {
		return (int)$this->config->getAppValue(Application::ID, 'filter_vanaf', '0');
	}

	/** @return list<string> */
	public function authserv(): array {
		$v = $this->config->getAppValue(Application::ID, 'filter_authserv', '*.mailbox.org');
		return array_values(array_filter(array_map('trim', explode(',', $v)), static fn (string $s): bool => $s !== ''));
	}

	public function authMaxReceived(): int {
		return (int)$this->config->getAppValue(Application::ID, 'filter_auth_max_received', '-1');
	}

	/**
	 * HMAC-sleutel van één gebruiker: een willekeurig deel bij de gebruiker en het geheim uit config.php. Zo is de
	 * database alleen niet genoeg om woorden terug te raden, en maakt het wissen van de gebruiker alles waardeloos.
	 */
	public function sleutel(string $uid): string {
		$zout = $this->config->getUserValue($uid, Application::ID, 'filterZout', '');
		if (strlen($zout) !== 64) {
			try {
				// Twee taken tegelijk: alleen de eerste mag schrijven
				$this->config->setUserValue($uid, Application::ID, 'filterZout', bin2hex(random_bytes(32)), $zout);
			} catch (\OCP\PreConditionNotMetException) {
			}
			$zout = $this->config->getUserValue($uid, Application::ID, 'filterZout', '');
		}
		$geheim = $this->config->getSystemValueString('secret', '');
		if (strlen($zout) !== 64 || $geheim === '') {
			throw new \RuntimeException('geen sleutel');
		}
		return hash_hmac('sha256', 'onespace|mail|' . $uid . '|' . $zout, $geheim, true);
	}
}
