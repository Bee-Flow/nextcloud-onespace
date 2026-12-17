<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Service\Planner\BoardAccess;
use OCA\OneSpace\Service\Planner\Board;
use OCA\OneSpace\Service\Planner\PlannerError;
use OCA\OneSpace\Service\Planner\Identities;
use OCA\OneSpace\Service\PlannerService;
use OCA\OneSpace\Service\Planner\BoardStore;
use OCP\EventDispatcher\IEventDispatcher;
use OCP\Files\IAppData;
use OCP\IDBConnection;
use OCP\IUser;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Server;
use OCP\User\Events\UserIdUnassignedEvent;

if (PHP_SAPI !== 'cli' || getenv('PLANNER_ISOLATED_TEST') !== '1' || __FILE__ !== '/lifecycle.php') {
    exit(1);
}
require '/var/www/html/lib/base.php';

function check(bool $valid, string $test): void {
    if (!$valid) {
        throw new RuntimeException($test);
    }
}

function denied(int $status, callable $action): void {
    try {
        $action();
    } catch (PlannerError $error) {
        check($error->status === $status, "Expected HTTP $status, received {$error->status}");
        return;
    }
    throw new RuntimeException("Expected HTTP $status");
}

function actingAs(string $uid): IUser {
    $user = Server::get(IUserManager::class)->get($uid);
    check($user !== null, "Missing test account $uid");
    Server::get(IUserSession::class)->setUser($user);
    return $user;
}

$container = (new Application())->getContainer();
$db = Server::get(IDBConnection::class);
$phase = $argv[1];
$fixture = '/tmp/onespace-lifecycle.json';
if ($phase === 'seed') {
    check(!$db->tableExists('onespace_retired'), 'Expected the original schema');
    // The optional 2.4.5 installation predates the Planner namespace.
    $accessClass = class_exists(BoardAccess::class) ? BoardAccess::class : \OCA\OneSpace\Service\PlannerAccess::class;
    $boardClass = class_exists(Board::class) ? Board::class : \OCA\OneSpace\Service\PlannerBoard::class;
    $access = $container->get($accessClass);
    $catalog = $container->get(LanguageCatalog::class);
    $ids = [];
    foreach (['private', 'managed', 'direct', 'group'] as $name) {
        $owner = actingAs(in_array($name, ['private', 'managed'], true) ? 'former' : 'keeper');
        $board = $boardClass::create($access, $owner, $name, '#1866C9', '', 'kanban', null, $catalog);
        $data = &$board->data;
        $ids[$name] = $data['id'];
        if ($name !== 'private') {
            $data['members'][] = [
                'id' => $name === 'managed' ? 'keeper' : 'former', 'name' => 'Original member',
                'kind' => $name === 'group' ? 'group' : 'user', 'role' => $name === 'group' ? 'editor' : 'manager',
            ];
        }
        $card = $board->apply('card.create', ['title' => 'Preserved work']);
        if ($name === 'managed') {
            $round = $board->apply('poker.start', ['card' => $card]);
            $board->apply('poker.vote', ['roundId' => $round, 'value' => '5']);
            $manager = new $boardClass($data, $access, actingAs('keeper'), $catalog);
            $manager->apply('poker.vote', ['roundId' => $round, 'value' => '8']);
            $manager->apply('poker.reveal', ['roundId' => $round]);
            $manager->apply('poker.finish', ['roundId' => $round, 'points' => 5]);
            $data = $manager->data;
        }
        if ($name === 'group') {
            $editor = new $boardClass($data, $access, actingAs('former'), $catalog);
            $editor->apply('comment.create', ['cardId' => $card, 'text' => 'Original comment']);
            $round = $editor->apply('poker.start', ['card' => $card]);
            $editor->apply('poker.vote', ['roundId' => $round, 'value' => '5']);
            $data = $editor->data;
            $data['cards'][0]['assignees'] = ['former', 'peer'];
            $data['cards'][0]['attachments'][] = [
                'id' => 'proof', 'name' => 'proof.txt', 'user' => 'former', 'size' => 5, 'created' => time(),
            ];
            $container->get(IAppData::class)->getFolder('/')->getOrCreateFolder('board-' . $data['id'])->newFile('proof', 'proof');
        }
        // Write the 2.4.5 shape explicitly, including its access hashes.
        $q = $db->getQueryBuilder();
        $q->insert('onespace_boards')->values([
            'boardid' => $q->createNamedParameter($data['id']), 'revision' => $q->createNamedParameter(1),
            'changed' => $q->createNamedParameter($data['changed']),
            'content' => $q->createNamedParameter(json_encode($data, JSON_THROW_ON_ERROR)),
        ])->executeStatement();
        foreach ($data['members'] as $member) {
            $q = $db->getQueryBuilder();
            $q->insert('onespace_access')->values([
                'boardid' => $q->createNamedParameter($data['id']),
                'principal' => $q->createNamedParameter(hash('sha256', $member['kind'] . "\0" . $member['id'])),
            ])->executeStatement();
        }
        unset($data);
    }
    file_put_contents($fixture, json_encode($ids, JSON_THROW_ON_ERROR));
    exit("OK legacy data and attachment\n");
}

$ids = json_decode(file_get_contents($fixture), true, 16, JSON_THROW_ON_ERROR);
$service = $container->get(PlannerService::class);
$store = $container->get(BoardStore::class);
$read = static fn (string $name) => $service->board($ids[$name], 0)['board'];
$titles = static function () use ($service): array {
    $names = array_column($service->boards(true, false)['boards'], 'title');
    sort($names);
    return $names;
};
actingAs('former');
if ($phase === 'upgrade') {
    check($store->identityRevision() === 0, 'Initial revision');
    check($titles() === ['direct', 'group', 'managed', 'private'], 'Original access after upgrade');
    check($read('group')['poker']['mine'] === '5', 'Preserve the current vote');
    $old = $store->get($ids['group']);
    $event = new UserIdUnassignedEvent('former');
    Server::get(IEventDispatcher::class)->dispatchTyped($event);
    $q = $db->getQueryBuilder();
    $result = $q->select('boardid')->from('onespace_access')
        ->where($q->expr()->eq('principal', $q->createNamedParameter(Identities::principal('user', 'former'))))
        ->executeQuery();
    check(!$result->fetchOne(), 'Access index cleaned, including the owner');
    $result->closeCursor();
    $old['version']++;
    denied(409, fn () => $store->save($old, 1, true));
    denied(409, fn () => $store->purge(['version' => 1] + $old));
    denied(404, fn () => $read('private'));
    check($titles() === ['group'], 'Mapped UID removed without touching the identically named group');
} elseif ($phase === 'user') {
    check($store->identityRevision() === 2, 'Unassignment and account deletion both notified OneSpace');
    check($titles() === ['group'], 'Reissued UID has only genuine group access');
    foreach (['private', 'managed', 'direct'] as $name) {
        denied(404, fn () => $read($name));
    }
    $group = $read('group');
    $card = $group['cards'][0];
    check($group['version'] === 2 && $group['role'] === 'editor', 'Duplicate retirements are idempotent');
    check(!isset($group['_identityRev']) && !isset($group['_storedRevision']), 'Private metadata');
    check($card['assignees'] === ['peer'] && $card['comments'][0]['user'] === '', 'No inherited account links');
    check($card['comments'][0]['text'] === 'Original comment' && $card['comments'][0]['author'] !== '', 'Keep historical text');
    check($service->download($group['id'], 'proof') === ['proof', 'proof.txt'], 'Existing attachment preserved');
    check($card['attachments'][0]['user'] === '' && !in_array('former', array_column($group['activity'], 'user'), true), 'Detach historical IDs');
    check($group['poker']['host'] === 'keeper' && !$group['poker']['votes'] && $group['poker']['mine'] === null, 'No inherited votes');
    denied(403, fn () => $service->command($group['id'], 2, 'comment.update', [
        'cardId' => $card['id'], 'id' => $card['comments'][0]['id'], 'text' => 'Wrong account',
    ]));
    $service->command($group['id'], 2, 'comment.create', ['cardId' => $card['id'], 'text' => 'New comment']);
    check(array_column($read('group')['cards'][0]['comments'], 'user') === ['', 'former'], 'New authorship independent');
    actingAs('keeper');
    $managed = $read('managed');
    check($managed['owner'] === '' && $managed['role'] === 'manager', 'No automatic ownership transfer');
    check($managed['cards'][0]['creator'] === '' && $managed['poker']['mine'] === '8'
        && $managed['poker']['votes'] === [['user' => '', 'value' => '5'], ['user' => 'keeper', 'value' => '8']],
        'Completed votes stay visible and former authorship is detached');
    check($service->board($ids['direct'], 1)['board']['version'] === 2, 'Revocation invalidates stale polling');
    denied(409, fn () => $service->command($ids['direct'], 1, 'card.create', ['title' => 'Stale']));
    $service->command($ids['direct'], 2, 'member.set', ['id' => 'former', 'kind' => 'user', 'role' => 'editor']);
    actingAs('former');
    check($read('direct')['role'] === 'editor', 'A new explicit grant works');
} elseif ($phase === 'group') {
    check($titles() === ['direct'], 'Reissuing a GID leaves an independent user grant intact');
    actingAs('peer');
    check(!$titles(), 'New group does not inherit old access');
    denied(404, fn () => $service->download($ids['group'], 'proof'));
    actingAs('keeper');
    check($read('group')['cards'][0]['comments'][1]['text'] === 'New comment', 'Keep the last concurrent change');
    $board = $service->create('Fresh', '#1866C9', '', 'kanban', null, '', false)['board'];
    check($board['version'] === 1 && $board['role'] === 'owner', 'New board after retirement');
} elseif ($phase === 'repeat') {
    check(!$titles(), 'Second UID reuse cannot inherit the replacement grant');
    actingAs('keeper');
    check($read('group')['cards'][0]['comments'][1]['user'] === '', 'Second retirement detaches replacement account');
    check($store->get($ids['private'])['cards'][0]['title'] === 'Preserved work', 'Orphan content retained');
    Server::get(IEventDispatcher::class)->dispatchTyped(new UserIdUnassignedEvent('keeper'));
    $finished = $store->get($ids['managed'])['poker'];
    check($finished['status'] === 'finished' && $finished['points'] == 5
        && $finished['votes'] === [['user' => '', 'value' => '5'], ['user' => '', 'value' => '8']],
        'Keep the agreed score and both historical votes after both users leave');
} else {
    throw new RuntimeException('Unexpected test phase');
}
echo "OK Planner identity lifecycle ($phase)\n";
