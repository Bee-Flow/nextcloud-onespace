<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Migration;

use Closure;
use OCA\OneSpace\Mail\BackgroundJob\GeheimJob;
use OCP\BackgroundJob\IJobList;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version20700Date20261229090100 extends SimpleMigrationStep {
	public function __construct(private IJobList $jobs) {
	}

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		$schema = $schemaClosure();
		if ($schema->hasTable('osm_geheim')) {
			return null;
		}
		$t = $schema->createTable('osm_geheim');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('bewijs_hash', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('pakket', Types::TEXT, ['notnull' => true]);
		$t->addColumn('gemaakt', Types::BIGINT, ['notnull' => true]);
		$t->addColumn('vervalt', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['bewijs_hash'], 'osm_geheim_hash');
		$t->addIndex(['user_id', 'vervalt'], 'osm_geheim_eigen');
		$t->addIndex(['vervalt'], 'osm_geheim_tijd');
		return $schema;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		$this->jobs->add(GeheimJob::class);
	}
}
