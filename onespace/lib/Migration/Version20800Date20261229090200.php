<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

final class Version20800Date20261229090200 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		$s = $schemaClosure();
		if (!$s->hasTable('osm_search')) {
			$t = $s->createTable('osm_search');
			foreach (['message_id', 'account_id', 'mailbox_id', 'mail_uid', 'retry_at', 'attempts'] as $name) {
				$t->addColumn($name, Types::BIGINT, ['notnull' => true, 'default' => 0]);
			}
			$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
			foreach (['sender_txt', 'to_txt', 'cc_txt', 'subject_txt', 'files_txt', 'body_txt'] as $name) {
				$t->addColumn($name, Types::TEXT, ['notnull' => true, 'length' => 16777215]);
			}
			$t->setPrimaryKey(['message_id']);
			$t->addIndex(['account_id', 'mailbox_id', 'message_id'], 'osm_search_box');
			$t->addIndex(['retry_at'], 'osm_search_retry');
		}
		if (!$s->hasTable('osm_counts')) {
			$t = $s->createTable('osm_counts');
			$t->addColumn('metric', Types::STRING, ['length' => 48, 'notnull' => true]);
			foreach (['samples', 'total', 'peak'] as $name) {
				$t->addColumn($name, Types::BIGINT, ['notnull' => true, 'default' => 0]);
			}
			$t->setPrimaryKey(['metric']);
		}
		return $s;
	}
}
