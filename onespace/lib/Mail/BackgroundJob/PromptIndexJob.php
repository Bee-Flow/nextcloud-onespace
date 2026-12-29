<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\BackgroundJob;

use OCA\OneSpace\Mail\Service\Search\Indexer;
use OCA\OneSpace\Mail\Service\Search\Metrics;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\QueuedJob;

final class PromptIndexJob extends QueuedJob {
	public function __construct(ITimeFactory $time, private Indexer $indexer, private Metrics $metrics) {
		parent::__construct($time);
	}

	protected function run($argument): void {
		try {
			$this->indexer->batchMailbox((int)($argument['mailbox'] ?? 0));
		} catch (\Throwable) {
			$this->metrics->record('job_failed');
		}
	}
}
