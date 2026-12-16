<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

final class Version20500Date20261215183000 extends SimpleMigrationStep {
    public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
        /** @var ISchemaWrapper $schema */
        $schema = $schemaClosure();
        $boards = $schema->getTable('onespace_boards');
        if (!$boards->hasColumn('identity_rev')) {
            $boards->addColumn('identity_rev', Types::BIGINT, ['notnull' => true, 'default' => 0]);
        }
        if (!$schema->hasTable('onespace_retired')) {
            $retired = $schema->createTable('onespace_retired');
            $retired->addColumn('principal', Types::STRING, ['notnull' => true, 'length' => 64]);
            $retired->addColumn('identity_rev', Types::BIGINT, ['notnull' => true]);
            $retired->setPrimaryKey(['principal']);
            $retired->addIndex(['identity_rev'], 'onespace_retired_rev');
        }
        return $schema;
    }
}
