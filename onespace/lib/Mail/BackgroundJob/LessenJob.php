<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\BackgroundJob;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\OneSpace\Mail\Service\Filter\Leraar;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;
use Psr\Log\LoggerInterface;

/** Elk kwartier: lessen die Rspamd nog niet bereikten opnieuw proberen. */
class LessenJob extends TimedJob {
	public function __construct(
		ITimeFactory $time,
		private FilterOpslag $opslag,
		private Leraar $leraar,
		private LoggerInterface $log,
	) {
		parent::__construct($time);
		$this->setInterval(15 * 60);
	}

	protected function run($argument): void {
		try {
			foreach ($this->opslag->gebruikersMetLessen() as $uid) {
				$this->leraar->probeerOpnieuw($uid);
			}
		} catch (\Throwable $e) {
			$this->log->warning('Mailfilter: lessen overbrengen mislukt ({soort})', ['app' => 'onespace', 'soort' => get_class($e)]);
		}
	}
}
