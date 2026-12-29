<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\BackgroundJob;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\IJob;
use OCP\BackgroundJob\TimedJob;
use Psr\Log\LoggerInterface;

/** Dagelijks: oude oordelen, beslissingen en lessen opruimen. */
class OpschoonJob extends TimedJob {
	public function __construct(
		ITimeFactory $time,
		private FilterOpslag $opslag,
		private LoggerInterface $log,
	) {
		parent::__construct($time);
		$this->setInterval(24 * 3600);
		$this->setTimeSensitivity(IJob::TIME_INSENSITIVE);
	}

	protected function run($argument): void {
		try {
			foreach ($this->opslag->gebruikers() as $uid) {
				$this->opslag->ruimOp($uid);
			}
		} catch (\Throwable $e) {
			$this->log->warning('Mailfilter: opruimen mislukt ({soort})', ['app' => 'onespace', 'soort' => get_class($e)]);
		}
	}
}
