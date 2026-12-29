<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Migration;

use Closure;
use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\BackgroundJob\OpschoonJob;
use OCP\BackgroundJob\IJobList;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\IConfig;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Tabellen van de filters (contacten, prioriteit, spam). Elke tabel heeft user_id en elke query filtert daarop. */
class Version20600Date20261229090000 extends SimpleMigrationStep {
	public function __construct(
		private IConfig $config,
		private IJobList $jobs,
	) {
	}

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();

		// Spamoordeel per bericht. 'sleutel' blijft gelijk als het bericht naar een andere map gaat.
		if (!$schema->hasTable('osm_oordeel')) {
			$t = $schema->createTable('osm_oordeel');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
			$t->addColumn('user_id', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('account_id', Types::INTEGER, ['notnull' => true]);
			$t->addColumn('mailbox_id', Types::INTEGER, ['notnull' => true]);
			$t->addColumn('bericht_id', Types::BIGINT, ['notnull' => true]);
			$t->addColumn('sleutel', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('msgid_hash', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('afz_hash', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('antw_hash', Types::STRING, ['notnull' => false, 'length' => 64]);
			$t->addColumn('uitkomst', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('punten', Types::INTEGER, ['notnull' => true, 'default' => 0]);
			$t->addColumn('redenen', Types::TEXT, ['notnull' => false]);
			// 0 = gewone map, 1 = Ongewenst, 2 = door ons naar Ongewenst, 3 = onbekend (verplaatsen mislukt)
			$t->addColumn('plaats', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			// Tijdstip waarop wij het verplaatsten; 0 = nooit
			$t->addColumn('verplaatst', Types::BIGINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('tijd', Types::BIGINT, ['notnull' => true]);
			// Alleen gevuld voor wat wij verplaatsten, om het terug te kunnen vinden
			$t->addColumn('afzender', Types::STRING, ['notnull' => false, 'length' => 255]);
			$t->addColumn('onderwerp', Types::STRING, ['notnull' => false, 'length' => 255]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'sleutel'], 'osm_oord_sl_uniq');
			$t->addIndex(['user_id', 'bericht_id'], 'osm_oord_ber_idx');
			$t->addIndex(['user_id', 'msgid_hash'], 'osm_oord_msg_idx');
			$t->addIndex(['user_id', 'verplaatst'], 'osm_oord_vpl_idx');
			$t->addIndex(['tijd'], 'osm_oord_tijd_idx');
		}

		// De laatste les per bericht voor het lerende deel van Rspamd
		if (!$schema->hasTable('osm_geleerd')) {
			$t = $schema->createTable('osm_geleerd');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
			$t->addColumn('user_id', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('sleutel', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('spam', Types::SMALLINT, ['notnull' => true]);
			$t->addColumn('bron', Types::STRING, ['notnull' => true, 'length' => 16]);
			$t->addColumn('tijd', Types::BIGINT, ['notnull' => true]);
			// 0 = moet nog naar Rspamd, 1 = aangekomen, 2 = opgegeven
			$t->addColumn('status', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('pogingen', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('volgende', Types::BIGINT, ['notnull' => true, 'default' => 0]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'sleutel'], 'osm_gel_sl_uniq');
			$t->addIndex(['status', 'volgende'], 'osm_gel_st_idx');
		}

		// Vaste keuze per afzender (adres) of domein ('@voorbeeld.nl')
		if (!$schema->hasTable('osm_afzender')) {
			$t = $schema->createTable('osm_afzender');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
			$t->addColumn('user_id', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('email', Types::STRING, ['notnull' => true, 'length' => 190]);
			$t->addColumn('spam', Types::STRING, ['notnull' => false, 'length' => 16]);
			$t->addColumn('prioriteit', Types::STRING, ['notnull' => false, 'length' => 16]);
			$t->addColumn('tijd', Types::BIGINT, ['notnull' => true]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'email'], 'osm_afz_uniq');
		}

		// Wat wij met Prioriteit deden, en of de gebruiker het daarna omzette
		if (!$schema->hasTable('osm_beslissing')) {
			$t = $schema->createTable('osm_beslissing');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
			$t->addColumn('user_id', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('bericht_id', Types::BIGINT, ['notnull' => true]);
			$t->addColumn('sleutel', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('afz_hash', Types::STRING, ['notnull' => true, 'length' => 64]);
			// Stand waarin wij het bericht achterlieten: 1 = label aan, 0 = label uit
			$t->addColumn('stand', Types::SMALLINT, ['notnull' => true]);
			// 0 = niet omgezet, 1 = door de gebruiker naar Prioriteit, -1 = naar Overige
			$t->addColumn('handmatig', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('tijd', Types::BIGINT, ['notnull' => true]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'sleutel'], 'osm_besl_uniq');
			$t->addIndex(['user_id', 'afz_hash'], 'osm_besl_afz_idx');
		}

		// Adressen waarover al is beslist: een verwijderd contact komt niet terug
		if (!$schema->hasTable('osm_contact_gezien')) {
			$t = $schema->createTable('osm_contact_gezien');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
			$t->addColumn('user_id', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('email_hash', Types::STRING, ['notnull' => true, 'length' => 64]);
			$t->addColumn('tijd', Types::BIGINT, ['notnull' => true]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'email_hash'], 'osm_contact_uniq');
		}
		return $schema;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		// Vanaf nu tellen berichten mee; oudere mail wordt nooit verplaatst en levert geen contacten op.
		if ($this->config->getAppValue(Application::ID, 'filter_vanaf', '') === '') {
			$this->config->setAppValue(Application::ID, 'filter_vanaf', (string)time());
		}
		$this->jobs->add(OpschoonJob::class);
	}
}
