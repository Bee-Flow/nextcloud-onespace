<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\BackgroundJob;

use OCA\OneSpace\Service\Planner\Attachments;
use OCA\OneSpace\Service\Planner\BoardStore;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;

/** Keep the job until deletion succeeds, including if a worker stops mid-batch. */
final class CleanupAttachments extends TimedJob {
    public function __construct(ITimeFactory $time, private Attachments $files, private BoardStore $boards) {
        parent::__construct($time);
        $this->setInterval(300);
    }

    protected function run($argument): void {
        $this->files->finishCleanup([$argument], $this->boards->attachmentIds($argument['board']));
    }
}
