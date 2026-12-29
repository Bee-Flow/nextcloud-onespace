<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Command;

use OCA\OneSpace\Mail\Service\Search\{InboxPoller,Indexer,Scope};
use OCP\IDBConnection;
use OCP\IConfig;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\{InputArgument,InputInterface,InputOption};
use Symfony\Component\Console\Output\OutputInterface;

final class SearchIndex extends Command {
	public function __construct(private IDBConnection $db, private Scope $scope, private Indexer $indexer, private IConfig $config, private InboxPoller $poller) {
		parent::__construct();
	}

	protected function configure(): void {
		$this->setName('onespace:mail-search')->setDescription('Inspect or maintain the local mail search index')
			->addArgument('action', InputArgument::OPTIONAL, 'status, prepare, run, poll or purge', 'status')
			->addOption('batches', null, InputOption::VALUE_REQUIRED, 'Maximum batches per invocation', '1')
			->addOption('confirm', null, InputOption::VALUE_NONE, 'Confirm removal of all search documents');
	}

	protected function execute(InputInterface $input, OutputInterface $out): int {
		$action = $input->getArgument('action');
		if ($action === 'purge' && $input->getOption('confirm') && !$this->scope->configured()) {
			$this->db->executeStatement('DELETE FROM *PREFIX*osm_search');
			foreach (['index_high', 'index_before', 'index_recover_at', 'index_purge_after', 'index_purge_at'] as $key) {
				$this->config->deleteAppValue('onespace', $key);
			}
			return 0;
		}
		if ($action === 'status') {
			$data = ['enabled' => $this->scope->configured(), 'database' => $this->db->getDatabaseProvider()];
			$data['documents'] = $this->db->executeQuery('SELECT COUNT(*) AS indexed FROM *PREFIX*osm_search WHERE retry_at=0')->fetchOne();
			$data['failed'] = $this->db->executeQuery('SELECT COUNT(*) FROM *PREFIX*osm_search WHERE retry_at>0')->fetchOne();
			$data['skipped'] = $this->db->executeQuery('SELECT COUNT(*) FROM *PREFIX*osm_search WHERE retry_at<0')->fetchOne();
			$data['metrics'] = $this->db->executeQuery('SELECT * FROM *PREFIX*osm_counts ORDER BY metric')->fetchAllAssociative();
			if ($data['enabled']) {
				$data['pending'] = $this->db->executeQuery('SELECT COUNT(*)' . Scope::SOURCE . 'LEFT JOIN *PREFIX*osm_search d ON '
					. Scope::MATCH . 'WHERE ' . Scope::VISIBLE . ' AND (d.message_id IS NULL OR d.retry_at>0)')->fetchOne();
				$data['active_lock_age_s'] = array_map(static fn ($n) => $n ? time() - (int)$n : 0,
					$this->db->executeQuery('SELECT MIN(sync_new_lock) AS new_lock,MIN(sync_changed_lock) AS changed_lock,MIN(sync_vanished_lock) AS vanished_lock FROM *PREFIX*mail_mailboxes')->fetchAssociative());
			}
			$out->writeln(json_encode($data, JSON_PRETTY_PRINT));
			return 0;
		}
		if (!$this->scope->configured()) {
			$out->writeln('Search is disabled or unsupported. Check Mail, database and encrypted storage configuration.');
			return 1;
		}
		if ($action === 'prepare') {
			$out->writeln($this->scope->prepare());
			return 0;
		}
		if ($action === 'poll') {
			try {
				$counts = $this->poller->poll();
				$out->writeln(json_encode($counts));
				return $counts['failed'] ? 1 : 0;
			} catch (\DomainException) {
				$out->writeln('Background sync is disabled.');
				return 1;
			}
		}
		if ($action === 'run') {
			$total = 0;
			for ($i=0; $i<min(1000, (int)$input->getOption('batches')); $i++) {
				$n = $this->indexer->batch();
				$total += $n;
				if (!$n && !$this->indexer->hasBackfillWork()) {
					break;
				}
			}
			$out->writeln("Selected $total messages. Check status for retries and coverage.");
			return 0;
		}
		return 2;
	}
}
