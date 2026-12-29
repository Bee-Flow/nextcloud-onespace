<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\BackgroundJob;

use OCA\OneSpace\Mail\Db\GeheimOpslag;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;

class GeheimJob extends TimedJob {
	public function __construct(ITimeFactory $time, private GeheimOpslag $opslag) {
		parent::__construct($time);
		$this->setInterval(300);
	}

	protected function run($argument): void {
		$this->opslag->ruimOp();
	}
}
