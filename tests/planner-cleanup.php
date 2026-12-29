<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

use OC\DB\Connection;
use OC\DB\ConnectionAdapter;
use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\BackgroundJob\CleanupAttachments;
use OCA\OneSpace\Command\CheckAttachments;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Service\Planner\Attachments;
use OCA\OneSpace\Service\Planner\BoardAccess;
use OCA\OneSpace\Service\Planner\BoardStore;
use OCA\OneSpace\Service\Planner\Identities;
use OCA\OneSpace\Service\Planner\Input;
use OCA\OneSpace\Service\PlannerService;
use OCP\BackgroundJob\IJobList;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\Files\IAppData;
use OCP\Files\SimpleFS\ISimpleFolder;
use OCP\IDBConnection;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Lock\ILockingProvider;
use OCP\Server;
use Psr\Log\LoggerInterface;
use Symfony\Component\Console\Tester\CommandTester;

if (PHP_SAPI !== 'cli' || getenv('PLANNER_ISOLATED_TEST') !== '1') {
    exit(1);
}
require '/var/www/html/lib/base.php';
set_exception_handler(static function (Throwable $error): never {
    fwrite(STDERR, $error . "\n");
    exit(1);
});

function check(bool $valid, string $test): void {
    if (!$valid) {
        throw new RuntimeException($test);
    }
}

$container = (new Application())->getContainer();
$jobs = Server::get(IJobList::class);
$db = Server::get(IDBConnection::class);
$storage = $container->get(IAppData::class);
$user = Server::get(IUserManager::class)->get('keeper');
Server::get(IUserSession::class)->setUser($user);

// Only the request sees the outage. The retry resolves its own services
// through Nextcloud's job list after the original request has completed.
$unavailable = new class implements IAppData {
    public function getFolder(string $name): ISimpleFolder {
        throw new RuntimeException('Simulated storage outage');
    }
    public function newFolder(string $name): ISimpleFolder {
        throw new LogicException('Unexpected folder creation');
    }
    public function getDirectoryListing(): array {
        throw new LogicException('Unexpected storage listing');
    }
};
$attachments = new Attachments($unavailable, Server::get(LoggerInterface::class), $jobs);
$store = new BoardStore($db, $container->get(Identities::class), $attachments);
$service = new PlannerService($store, $container->get(BoardAccess::class), $attachments,
    $container->get(LanguageCatalog::class), Server::get(ILockingProvider::class));
$board = $service->create('Storage retry', '#1866C9', '', 'kanban', null, '', false)['board'];
$id = $board['id'];
$card = $service->command($id, 1, 'card.create', ['title' => 'Files'])['id'];
$folder = $storage->getFolder('/')->getOrCreateFolder('board-' . $id);
$removed = Input::id();
$kept = Input::id();
$data = $store->get($id);
foreach ([$removed, $kept] as $file) {
    $folder->newFile($file, 'value');
    $data['cards'][0]['attachments'][] = [
        'id' => $file, 'name' => 'example.txt', 'user' => 'keeper', 'size' => 5, 'created' => time(),
    ];
}
$data['version']++;
$store->save($data, 2);

// Nextcloud 35 can route reads outside a transaction to a lagging replica.
// Check the connection on which the cleanup query is constructed.
$primary = new class(Server::get(Connection::class)) extends ConnectionAdapter {
    public bool $fail = false;
    public function getQueryBuilder(): IQueryBuilder {
        check($this->inTransaction(), 'Cleanup must read current references on the primary database');
        if ($this->fail) {
            throw new RuntimeException('Simulated read failure');
        }
        return parent::getQueryBuilder();
    }
};
$checked = new BoardStore($primary, $container->get(Identities::class), $attachments);
check(isset($checked->attachmentIds($id)[$kept]) && !$db->inTransaction(), 'Close the reference check before storage I/O');
check($checked->attachmentIds(Input::id()) === null && !$db->inTransaction(), 'Only a missing row means a missing board');
$primary->fail = true;
try {
    $checked->attachmentIds($id);
    throw new RuntimeException('Failed reads must not authorize deletion');
} catch (RuntimeException $error) {
    check($error->getMessage() === 'Simulated read failure' && !$db->inTransaction(), 'Roll back failed reference checks');
}

$pending = static fn () => iterator_to_array($jobs->getJobsIterator(CleanupAttachments::class, null, 0), false);
check(!$pending(), 'The fixture must start without cleanup jobs.');
$regular = $container->get(PlannerService::class);
$db->beginTransaction();
try {
    $regular->command($id, 3, 'file.delete', ['cardId' => $card, 'id' => $removed]);
    check(count($pending()) === 1 && $folder->fileExists($removed), 'No deletion before the outer commit');
} finally {
    $db->rollBack();
}
check(!$pending() && $regular->download($id, $removed)[0] === 'value', 'Rollback restored metadata and cancelled the job');

// A stale cleanup job must not delete attachments restored from a backup.
$attachments->queueCleanup($id, null);
$pending()[0]->start($jobs);
check(!$pending() && $folder->fileExists($removed), 'Skip a stale folder purge for a live board');

$result = $service->command($id, 3, 'file.delete', ['cardId' => $card, 'id' => $removed]);
check(array_column($store->get($id)['cards'][0]['attachments'], 'id') === [$kept], 'Metadata committed');
check($folder->fileExists($removed) && count($pending()) === 1, 'Missing durable retry after file deletion');
$attachments->finishCleanup([$pending()[0]->getArgument()]);
check(count($pending()) === 1, 'A second failure must retain the retry');
$pending()[0]->start($jobs);
check(!$folder->fileExists($removed) && $folder->fileExists($kept) && !$pending(), 'Retry removed only the deleted file');

$orphan = Input::id();
$restored = Input::id();
foreach ([$orphan, $restored, 'other-file.txt'] as $name) {
    $folder->newFile($name, 'value');
}
$check = new CommandTester($container->get(CheckAttachments::class));
$locks = Server::get(ILockingProvider::class);
$locks->acquireLock(Attachments::UPLOAD_LOCK . $id, ILockingProvider::LOCK_EXCLUSIVE);
try {
    check($check->execute(['--queue' => true]) === 1 && str_contains($check->getDisplay(), 'Skipped 1 busy')
        && !$pending(), 'Do not queue cleanup between writing an upload and saving its metadata');
} finally {
    $locks->releaseLock(Attachments::UPLOAD_LOCK . $id, ILockingProvider::LOCK_EXCLUSIVE);
}
check($check->execute([]) === 0 && str_contains($check->getDisplay(), "Board $id has 2 unreferenced"),
    'Only unreferenced Planner filenames should be reported');
check(!$pending() && $folder->fileExists($orphan), 'The check must be read-only by default');
check($check->execute(['--queue' => true]) === 0 && count($pending()) === 1, 'Schedule historical cleanup');
$data = $store->get($id);
$data['cards'][0]['attachments'][] = ['id' => $restored] + $data['cards'][0]['attachments'][0];
$version = ++$data['version'];
$store->save($data, $result['board']['version']);
$pending()[0]->start($jobs);
check(!$pending() && !$folder->fileExists($orphan) && $folder->fileExists($restored)
    && $folder->fileExists('other-file.txt') && $folder->fileExists($kept), 'Recheck live metadata before cleanup');

// A failed upload has no committed metadata that can trigger cleanup later.
$incomplete = Input::id();
$folder->newFile($incomplete, 'uncommitted');
$attachments->discardUpload($id, $incomplete);
check(count($pending()) === 1 && $folder->fileExists($incomplete), 'Queue cleanup of a failed upload during an outage');
$pending()[0]->start($jobs);
check(!$pending() && !$folder->fileExists($incomplete) && $folder->fileExists($kept), 'Retry removed only the failed upload');

// Missing files are already clean. Large batches must stay bounded and drain completely.
$ids = array_map(static fn () => Input::id(), range(1, 101));
$tasks = $attachments->queueCleanup($id, $ids);
check(count($pending()) === 2, 'Expected bounded cleanup batches');
$container->get(Attachments::class)->finishCleanup($tasks);
check(!$pending(), 'Missing files did not need another retry');

$trashed = $service->command($id, $version, 'board.update', ['deleted' => true])['board'];
check(!$pending() && $folder->fileExists($kept), 'Moving to trash must keep attachments');
check($check->execute(['--queue' => true]) === 0 && !$pending(), 'The check must respect trash references');
$service->command($id, $trashed['version'], 'board.purge', []);
check($folder->fileExists($kept) && count($pending()) === 1, 'Missing durable retry after board purge');
$pending()[0]->start($jobs);
check(!$pending() && !in_array('board-' . $id, array_map(static fn ($f) => $f->getName(),
    $storage->getDirectoryListing()), true), 'Retry deleted the purged board folder');
echo "OK Planner cleanup, rollback, storage outage, restored files, historical scan and board purge\n";
