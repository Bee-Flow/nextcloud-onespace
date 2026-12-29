<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\BackgroundJob;

use OCA\OneSpace\Mail\Service\Filter\Verwerker;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\QueuedJob;
use Psr\Log\LoggerInterface;

/** Eén portie nieuwe berichten van één map. Alles wordt opnieuw opgezocht en op eigenaar gecontroleerd. */
class VerwerkJob extends QueuedJob {
	public function __construct(
		ITimeFactory $time,
		private Verwerker $verwerker,
		private LoggerInterface $log,
	) {
		parent::__construct($time);
	}

	protected function run($argument): void {
		try {
			$items = array_values(array_filter((array)($argument['items'] ?? []), static fn ($i): bool => is_array($i) && count($i) === 3));
			$this->verwerker->verwerk(
				(string)($argument['uid'] ?? ''),
				(int)($argument['account'] ?? 0),
				(int)($argument['map'] ?? 0),
				array_slice($items, 0, 100),
				(int)($argument['tijd'] ?? 0),
			);
		} catch (\Throwable $e) {
			// Geen foutmelding van buiten in het log: die kan een adres bevatten.
			$this->log->warning('Mailfilter: portie overgeslagen ({soort}, {bestand}:{regel})', [
				'app' => 'onespace', 'soort' => get_class($e), 'bestand' => basename($e->getFile()), 'regel' => $e->getLine(),
			]);
		}
	}
}
