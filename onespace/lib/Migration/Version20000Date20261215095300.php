<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

final class Version20000Date20261215095300 extends SimpleMigrationStep {
    public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
        /** @var ISchemaWrapper $schema */
        $schema = $schemaClosure();

        // A board is one aggregate. Versioned writes commit the cards, planning,
        // access rules, votes and activity together, including on SQLite.
        if (!$schema->hasTable('onespace_boards')) {
            $boards = $schema->createTable('onespace_boards');
            $boards->addColumn('boardid', Types::STRING, ['notnull' => true, 'length' => 24]);
            $boards->addColumn('revision', Types::INTEGER, ['notnull' => true]);
            $boards->addColumn('changed', Types::BIGINT, ['notnull' => true]);
            $boards->addColumn('content', Types::TEXT, ['notnull' => true, 'length' => 16777215]);
            $boards->setPrimaryKey(['boardid']);
        }
        // This is a lookup index. Authoritative roles live in the board so a
        // stale index can never grant access to data after membership changes.
        if (!$schema->hasTable('onespace_access')) {
            $access = $schema->createTable('onespace_access');
            $access->addColumn('boardid', Types::STRING, ['notnull' => true, 'length' => 24]);
            $access->addColumn('principal', Types::STRING, ['notnull' => true, 'length' => 64]);
            $access->setPrimaryKey(['boardid', 'principal']);
            $access->addIndex(['principal'], 'onespace_access_subject');
        }

        return $schema;
    }
}
