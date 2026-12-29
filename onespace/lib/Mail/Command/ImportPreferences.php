<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Command;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\OneSpace\Mail\Service\Filter\Adres;
use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\App\IAppManager;
use OCP\IDBConnection;
use OCP\IUserManager;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

final class ImportPreferences extends Command {
	private const LEGACY_TABLE = 'bfm_afzender';
	private const TABLE = 'osm_afzender';
	private const PAGE = 250;

	public function __construct(
		private IDBConnection $db,
		private IAppManager $apps,
		private IUserManager $users,
		private FilterOpslag $opslag,
	) {
		parent::__construct();
	}

	protected function configure(): void {
		$this->setName('onespace:mail-import')
			->setDescription('Import legacy mail sender priority choices for one user')
			->setHelp('The first successful import fills missing sender choices. Existing OneSpace choices and contact preferences are kept.')
			->addArgument('uid', InputArgument::REQUIRED, 'Nextcloud user ID');
	}

	protected function execute(InputInterface $input, OutputInterface $output): int {
		$uid = (string)$input->getArgument('uid');
		try {
			$user = $this->users->get($uid);
			if ($user === null || $this->apps->isEnabledForAnyone('beeflow_mail') || !MailAccess::mayProcess($this->apps, $user)) {
				$output->writeln('Disable the legacy mail app and use an active user with OneSpace and Nextcloud Mail enabled.');
				return self::FAILURE;
			}
			if (!$this->db->tableExists(self::LEGACY_TABLE)) {
				$output->writeln('No legacy sender table is available.');
				return self::SUCCESS;
			}
			$this->db->beginTransaction();
			try {
				$uid = $user->getUID();
				$firstImport = $this->opslag->beginImport($uid);
				if ($firstImport) {
					$this->import($uid);
				}
				$this->db->commit();
			} catch (\Throwable $error) {
				$this->db->rollBack();
				throw $error;
			}
		} catch (\Throwable) {
			$output->writeln('Mail preference import failed.');
			return self::FAILURE;
		}
		$output->writeln($firstImport
			? 'Sender priority import complete. Contact preferences were kept.'
			: 'Sender priority import already completed for this user.');
		return self::SUCCESS;
	}

	private function import(string $uid): void {
		$last = 0;
		$now = time();
		do {
			$result = $this->db->executeQuery('SELECT id,email,prioriteit FROM *PREFIX*' . self::LEGACY_TABLE
				. ' WHERE user_id=? AND id>? AND prioriteit IN (?,?) ORDER BY id LIMIT ' . self::PAGE,
				[$uid, $last, 'prioriteit', 'overige']);
			$rows = $result->fetchAllAssociative();
			$result->closeCursor();
			foreach ($rows as $row) {
				$last = (int)$row['id'];
				$priority = (string)$row['prioriteit'];
				$email = Adres::normaal($row['email']);
				$domain = str_starts_with($email, '@');
				$address = $domain ? 'x' . $email : $email;
				if (strlen($email) > 190 || !Adres::geldig($address) || !in_array($priority, ['prioriteit', 'overige'], true)
					|| ($domain && Adres::isOpenbaar(Adres::domein($address)))) {
					continue;
				}
				// The unique user/address key protects existing choices during concurrent writes.
				$this->db->insertIgnoreConflict(self::TABLE, [
					'user_id' => $uid,
					'email' => $domain ? '@' . Adres::domein($address) : $email,
					'prioriteit' => $priority,
					'tijd' => $now,
				]);
			}
		} while (count($rows) === self::PAGE);
	}
}
