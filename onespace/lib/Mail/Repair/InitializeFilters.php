<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Repair;

use OCA\OneSpace\AppInfo\Application;
use OCP\IConfig;
use OCP\Migration\IOutput;
use OCP\Migration\IRepairStep;

/** Fresh installs run schema-only migrations and skip the original 1.4 postSchemaChange. */
final class InitializeFilters implements IRepairStep {
	public function __construct(private IConfig $config) {
	}

	public function getName(): string {
		return 'Set the start time for OneSpace Mail filters when missing';
	}

	public function run(IOutput $output): void {
		if ($this->config->getAppValue(Application::ID, 'filter_vanaf', '') === '') {
			$this->config->setAppValue(Application::ID, 'filter_vanaf', (string)time());
		}
	}
}
