<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Command;

use OCA\OneSpace\Service\Planner\Attachments;
use OCA\OneSpace\Service\Planner\BoardStore;
use OCP\Files\IAppData;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

/** Find files left by earlier failed deletions without touching unrelated app data. */
final class CheckAttachments extends Command {
    public function __construct(
        private IAppData $storage, private BoardStore $boards, private Attachments $files,
        private ILockingProvider $locks,
    ) {
        parent::__construct();
    }

    protected function configure(): void {
        $this->setName('onespace:planner:check-attachments')
            ->setDescription('Find unreferenced Planner attachments')
            ->addOption('queue', null, InputOption::VALUE_NONE, 'Schedule deletion of unreferenced attachments');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int {
        $queue = $input->getOption('queue');
        $found = $busy = 0;
        foreach ($this->storage->getDirectoryListing() as $folder) {
            if (!preg_match('/^board-([a-f0-9]{24})$/D', $folder->getName(), $match)) {
                continue;
            }
            $id = $match[1];
            // Uploads write a file before committing its metadata. Never inspect that gap.
            $lock = Attachments::UPLOAD_LOCK . $id;
            try {
                $this->locks->acquireLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
            } catch (LockedException) {
                ++$busy;
                continue;
            }
            try {
                $retained = $this->boards->attachmentIds($id);
                $orphans = [];
                foreach ($folder->getDirectoryListing() as $file) {
                    $name = $file->getName();
                    if (preg_match('/^[a-f0-9]{24}$/D', $name) && !isset($retained[$name])) {
                        $orphans[] = $name;
                    }
                }
                if ($orphans) {
                    $found += count($orphans);
                    $output->writeln(sprintf('Board %s has %d unreferenced attachment(s).', $id, count($orphans)));
                    if ($queue) {
                        $this->files->queueCleanup($id, $orphans);
                    }
                }
            } finally {
                $this->locks->releaseLock($lock, ILockingProvider::LOCK_EXCLUSIVE);
            }
        }
        $output->writeln(sprintf('%s %d unreferenced attachment(s).', $queue ? 'Queued' : 'Found', $found));
        if ($busy) {
            $output->writeln(sprintf('Skipped %d busy board(s). Run the command again when uploads finish.', $busy));
            return self::FAILURE;
        }
        return self::SUCCESS;
    }
}
