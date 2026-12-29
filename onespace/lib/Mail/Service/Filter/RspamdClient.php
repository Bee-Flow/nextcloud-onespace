<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\AppInfo\Application;
use OCP\Http\Client\IClientService;
use OCP\IAppConfig;
use Psr\Log\LoggerInterface;

/**
 * Verbinding met de eigen Rspamd. Adres en wachtwoord komen alleen uit de app-configuratie (occ, beheerder); er is
 * geen weg waarlangs een gebruiker ze kan zetten. Alleen voor deze verzoeken mag een lokaal adres.
 */
class RspamdClient {
	public const MAX_BERICHT = 2 * 1024 * 1024;
	private const MAX_ANTWOORD = 512 * 1024;

	public const GELEERD = 'geleerd';
	public const MISLUKT = 'mislukt';
	public const NIET_INGESTELD = 'niet_ingesteld';

	public function __construct(
		private IAppConfig $config,
		private IClientService $clients,
		private LoggerInterface $log,
	) {
	}

	private function instelling(string $naam): string {
		try {
			return trim($this->config->getValueString(Application::ID, $naam, '', true));
		} catch (\Throwable) {
			return '';
		}
	}

	/** Alleen http(s)://host[:poort]: geen pad, inloggegevens of parameters. */
	private function adres(string $naam): ?string {
		$u = rtrim($this->instelling($naam), '/');
		return preg_match('~^https?://(\[[0-9a-f:]+\]|[a-z0-9.-]{1,253})(:\d{1,5})?$~i', $u) ? $u : null;
	}

	public function kanScannen(): bool {
		return $this->adres('rspamd_url') !== null;
	}

	public function kanLeren(): bool {
		return $this->adres('rspamd_learn_url') !== null && $this->instelling('rspamd_wachtwoord') !== '';
	}

	/** @return ?RspamdAntwoord null = geen (bruikbaar) antwoord */
	public function scan(string $ruw, string $kenmerk): ?RspamdAntwoord {
		$adres = $this->adres('rspamd_url');
		if ($adres === null || $ruw === '' || strlen($ruw) > self::MAX_BERICHT) {
			return null;
		}
		$r = $this->stuur($adres . '/checkv2', $ruw, $kenmerk, []);
		$uit = $r !== null && $r[0] === 200 ? RspamdAntwoord::lees($r[1]) : null;
		if ($uit === null) {
			$this->log->warning('Mailfilter: geen bruikbaar antwoord van Rspamd (status {status})', ['app' => Application::ID, 'status' => $r[0] ?? 0]);
		}
		return $uit;
	}

	public function leer(string $ruw, string $kenmerk, bool $spam): string {
		$adres = $this->adres('rspamd_learn_url');
		$ww = $this->instelling('rspamd_wachtwoord');
		if ($adres === null || $ww === '') {
			return self::NIET_INGESTELD;
		}
		if ($ruw === '' || strlen($ruw) > self::MAX_BERICHT) {
			return self::MISLUKT;
		}
		$r = $this->stuur($adres . ($spam ? '/learnspam' : '/learnham'), $ruw, $kenmerk, ['Password' => $ww]);
		// 204/208: Rspamd wist dit al en leerde niets nieuws
		if ($r !== null && in_array($r[0], [200, 204, 208], true)) {
			return self::GELEERD;
		}
		$this->log->warning('Mailfilter: Rspamd nam een les niet aan (status {status})', ['app' => Application::ID, 'status' => $r[0] ?? 0]);
		return self::MISLUKT;
	}

	/** @return ?array{0: int, 1: string} */
	private function stuur(string $url, string $ruw, string $kenmerk, array $kop): ?array {
		$deel = null;
		try {
			$r = $this->clients->newClient()->post($url, [
				'body' => $ruw,
				// Geen Rcpt: een kenmerk zonder @ maakt daar BROKEN_HEADERS (+8) van. Bayes per gebruiker gaat op Deliver-To.
				'headers' => $kop + ['User' => $kenmerk, 'Deliver-To' => $kenmerk, 'Content-Type' => 'application/octet-stream', 'User-Agent' => 'onespace', 'Accept-Encoding' => 'identity', 'Expect' => ''],
				'timeout' => 5,
				'connect_timeout' => 2,
				'read_timeout' => 5,
				'allow_redirects' => false,
				'http_errors' => false,
				'stream' => true,
				// Nooit via een ingestelde webproxy: de hele mail zit in dit verzoek
				'proxy' => '',
				'nextcloud' => ['allow_local_address' => true],
			]);
			$deel = $r->getBody();
			$inhoud = is_resource($deel) ? (string)stream_get_contents($deel, self::MAX_ANTWOORD + 1) : (string)$deel;
			return strlen($inhoud) > self::MAX_ANTWOORD ? [0, ''] : [$r->getStatusCode(), $inhoud];
		} catch (\Throwable $e) {
			// De melding van de http-client kan het adres of de kopregels bevatten: niet loggen.
			$this->log->debug('Mailfilter: Rspamd niet bereikt ({soort})', ['app' => Application::ID, 'soort' => get_class($e)]);
			return null;
		} finally {
			if (is_resource($deel)) {
				fclose($deel);
			}
		}
	}
}
