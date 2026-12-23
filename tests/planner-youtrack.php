<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

use GuzzleHttp\Psr7\Response as MockResponse;
use OC\Http\Client\Client;
use OC\Http\Client\Response;
use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\LanguageCatalog;
use OCA\OneSpace\Service\Planner\BoardAccess;
use OCA\OneSpace\Service\Planner\PlannerError;
use OCA\OneSpace\Service\Planner\YouTrackAddresses;
use OCA\OneSpace\Service\Planner\YouTrackImport;
use OCA\OneSpace\Service\PlannerService;
use OCP\Http\Client\IClient;
use OCP\Http\Client\IClientService;
use OCP\Http\Client\IResponse;
use OCP\IConfig;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Server;

if (PHP_SAPI !== 'cli' || __FILE__ !== '/planner-youtrack.php') {
    exit(1);
}
require '/var/www/html/lib/base.php';

function check(bool $valid, string $test): void {
    if (!$valid) {
        throw new RuntimeException($test);
    }
}

function rejected(int $status, callable $action): void {
    try {
        $action();
    } catch (PlannerError $error) {
        check($error->status === $status, "Expected HTTP $status, received {$error->status}");
        check(!str_contains($error->getMessage(), 'test-token'), 'Token leaked in an error');
        return;
    }
    throw new RuntimeException("Expected HTTP $status");
}

$mock = new class extends Client {
    public array $requests = [];
    public array $responses = [];
    public ?array $progress = null;

    public function __construct() {
    }

    public function get(string $uri, array $options = []): IResponse {
        $this->requests[] = [$uri, $options];
        check($options['headers']['Authorization'] === 'Bearer test-token', 'Unexpected authorization');
        check($options['allow_redirects'] === false, 'Redirects must be disabled');
        check($options['decode_content'] === false, 'Response bytes must remain bounded');
        check(isset($options['timeout'], $options['connect_timeout']), 'Expected timeouts');
        if ($this->progress !== null) {
            $options['progress'](...$this->progress);
        }
        $next = array_shift($this->responses);
        check($next instanceof MockResponse, 'Unexpected HTTP request');
        return new Response($next, true);
    }
};
$clients = new class ($mock) implements IClientService {
    public function __construct(private IClient $client) {
    }

    public function newClient(?callable $handler = null): IClient {
        return $this->client;
    }
};
$data = static fn (array $body) => new MockResponse(200, [], json_encode($body, JSON_THROW_ON_ERROR));
$container = (new Application())->getContainer();
$config = Server::get(IConfig::class);
$addresses = $container->get(YouTrackAddresses::class);
$service = new YouTrackImport($clients, $addresses, $container->get(LanguageCatalog::class), $container->get(BoardAccess::class));
$session = Server::get(IUserSession::class);
$users = Server::get(IUserManager::class);
$alice = $users->get('alice');
$alice->setEMailAddress('alice@local.example.invalid');
$session->setUser($alice);
$base = 'https://example.youtrack.cloud';
$read = static fn ($operation, $url = null, $board = '', $sprint = '', $token = 'test-token') =>
    $service->read($operation, $url ?? $base, $token, $board, $sprint);
foreach (['http://example.youtrack.cloud', 'https://example.youtrack.cloud/custom',
    'https://example.youtrack.cloud.example.invalid', 'https://other.example.invalid',
    'https://example.youtrack.cloud@other.example.invalid', 'https://example.youtrack.cloud/?token=secret'] as $url) {
    rejected(400, fn () => $read('boards', $url));
}
rejected(400, fn () => $read('sprints', board: '../users'));
rejected(400, fn () => $read('boards', token: "value\r\nheader"));
check($mock->requests === [], 'Rejected inputs must cause no outbound request');

$boards = [];
for ($i = 1; $i <= 43; ++$i) {
    $boards[] = ['id' => "108-$i", 'name' => "Board $i", 'currentSprint' => ['id' => '109-2']];
}
$mock->responses = [$data(array_slice($boards, 0, 42)), $data(array_slice($boards, 42))];
$source = $read('boards', 'https://example.myjetbrains.com/');
check(count($source['boards']) === 43 && $source['boards'][42]['currentSprint'] === '109-2', 'Expected both board pages');
check($mock->requests[0][0] === 'https://example.myjetbrains.com/youtrack/api/agiles', 'Expected legacy Cloud base');
check($mock->requests[1][1]['query']['$skip'] === 42, 'Expected offset for the next page');

$config->setSystemValue('onespace_youtrack_urls', ['https://tracker.example.invalid/youtrack']);
try {
    $mock->responses = [$data([])];
    check($read('boards', 'https://tracker.example.invalid/youtrack/') === ['boards' => []], 'Expected allowed custom base');
    rejected(400, fn () => $read('boards', 'https://tracker.example.invalid'));
    check($addresses->list() === [['url' => 'https://tracker.example.invalid/youtrack', 'managed' => false]], 'Expected configured URL');
    rejected(403, fn () => $addresses->change('https://tracker.example.invalid/youtrack', false));
} finally {
    $config->deleteSystemValue('onespace_youtrack_urls');
}

$guiBase = 'https://gui.example.invalid/youtrack';
check($addresses->check($guiBase) === ['url' => $guiBase, 'approved' => false], 'Expected unapproved GUI URL');
$count = count($mock->requests);
check($addresses->change('https://GUI.example.invalid/youtrack/', true)['approved'], 'Expected approved canonical URL');
$addresses->change($guiBase, true);
check($addresses->list() === [['url' => $guiBase, 'managed' => true]], 'Expected one mutable entry');
check(count($mock->requests) === $count, 'Checking and approving an address must cause no outbound request');
$mock->responses = [$data([])];
check($read('boards', $guiBase) === ['boards' => []], 'Expected import from GUI-approved address');
$config->setSystemValue('onespace_youtrack_urls', [$guiBase]);
try {
    check($addresses->list() === [['url' => $guiBase, 'managed' => true, 'configured' => true]], 'Show both approvals');
    check($addresses->change($guiBase, false)['approved'], 'Server approval must remain');
    check($addresses->list() === [['url' => $guiBase, 'managed' => false]], 'Only server approval remains');
    rejected(403, fn () => $addresses->change($guiBase, false));
} finally {
    $config->deleteSystemValue('onespace_youtrack_urls');
}
check($addresses->list() === [], 'Expected revocation');
rejected(400, fn () => $read('boards', $guiBase));

$mock->responses = [$data([['id' => '109-2', 'name' => 'Sprint 2', 'archived' => true]])];
check($read('sprints', board: '108-1')['sprints'][0]['archived'], 'Expected archived sprint metadata');

$board = [
    'name' => 'Migration board',
    'columnSettings' => [
        'field' => ['id' => '58-3', 'name' => 'Workflow'],
        'columns' => [
            ['ordinal' => 2, 'presentation' => 'Done', 'isResolved' => true,
                'fieldValues' => [['id' => '111-4', 'name' => 'Done']]],
            ['ordinal' => 1, 'presentation' => 'Open or Planned', 'isResolved' => false,
                'fieldValues' => [['id' => '111-2', 'name' => 'Open'], ['id' => '111-3', 'name' => 'Planned']]],
        ],
    ],
];
$field = static fn ($value) => ['projectCustomField' => ['field' => ['id' => '58-3', 'name' => 'Workflow']], 'value' => $value];
$custom = static fn (string $name, mixed $value) => ['name' => $name, 'value' => $value];
$longType = str_repeat('Long custom type ', 9) . 'end';
$issues = [
    ['id' => '2-1', 'idReadable' => 'DEMO-1', 'summary' => 'Implement', 'description' => 'Original description.',
        'customFields' => [
            $field(['id' => 'different-id', 'name' => 'Planned']),
            $custom('Type', [['name' => 'Bug'], ['name' => $longType], ['name' => 'Improvement']]),
            $custom('Priority', ['name' => 'Critical']),
            $custom('Due Date', 1580000000000),
            $custom('Story Points', 5.5),
            $custom('Component', [['name' => 'DirectChat'], ['name' => '<Legacy>']]),
            $custom('Environment', ['name' => 'Staging']),
            $custom('Assignee', [
                ['id' => '1-1', 'fullName' => 'Alice', 'login' => 'alice-youtrack', 'email' => 'ALICE@local.example.invalid'],
                ['id' => '1-2', 'fullName' => 'Jamie <jamie@example.invalid>', 'login' => 'jamie'],
            ]),
        ], 'tags' => [['id' => 'tag-1', 'name' => 'Pilot']]],
    ['id' => '2-2', 'idReadable' => 'DEMO-2', 'summary' => 'Review', 'description' => str_repeat('é', 65535),
        'customFields' => [$field([['id' => '111-4', 'name' => 'Done']]), $custom('Type', ['name' => 'Feature'])],
        'tags' => [['id' => 'tag-1', 'name' => 'Pilot']],
        'resolved' => 1580000000000],
    ['id' => '2-3', 'idReadable' => 'DEMO-3', 'summary' => null, 'resolved' => 1580000000000],
    ['id' => '2-4', 'idReadable' => 'DEMO-4', 'summary' => 'Still open in another workflow',
        'customFields' => [
            $field(['id' => '111-4', 'name' => 'Done']),
            $custom('Assignee', [
                ['fullName' => 'Alice', 'login' => 'alice', 'email' => 'different@example.invalid'],
                ['id' => '1-3', 'fullName' => 'Another Jamie', 'login' => 'jamie', 'email' => 'alice@local.example.invalid'],
            ]),
        ],
        'resolved' => null],
];
$mock->responses = [$data($board), $data(['issues' => [...$issues, $issues[0]]])];
$snapshot = $read('preview', board: '108-1', sprint: '109-2');
$seed = $snapshot['seed'];
check($snapshot['unmapped'] === 1 && count($seed['cards']) === 4, 'Expected unique cards and one unmatched issue');
check(array_column($seed['lists'], 'id') === ['column-0', 'column-1', 'unmapped'], 'Expected columns in ordinal order');
check(array_column($seed['cards'], 'list') === ['column-0', 'column-1', 'unmapped', 'column-1'], 'Expected mapping by name and ID');
check(array_column($seed['cards'], 'status') === ['todo', 'done', 'done', 'busy'], 'Expected completion status');
check($seed['lists'][1]['done'] === false, 'A mixed column must not finish its open cards');
check(count($seed['labels']) === 1 && $seed['cards'][0]['labels'] === $seed['cards'][1]['labels'], 'Expected shared label');
check(str_starts_with($seed['cards'][0]['description'], "[DEMO-1]($base/issue/DEMO-1)\n\n"), 'Expected source link');
check(str_ends_with($seed['cards'][0]['description'], "\n\nOriginal description."), 'Expected original description');
check(str_contains($seed['cards'][0]['description'], 'DirectChat, &lt;Legacy&gt;'), 'Expected source fields to appear as text');
check(str_contains($seed['cards'][0]['description'], 'Jamie (jamie)'), 'Expected original assignee name');
check($seed['cards'][0]['type'] === 'bug' && $seed['cards'][0]['priority'] === 'urgent', 'Expected bug and mapped priority');
check($snapshot['convertedTypes'] === [$longType, 'Improvement', 'Feature']
    && str_contains($seed['cards'][0]['description'], $longType . ', Improvement')
    && $seed['cards'][1]['type'] === 'task'
    && str_contains($seed['cards'][1]['description'], 'Feature'), 'Retain and report unsupported types');
check($snapshot['shortened'] === ['DEMO-2'] && mb_strlen($seed['cards'][1]['description']) === 65535
    && str_ends_with($seed['cards'][1]['description'], 'é…'), 'Report shortened Unicode descriptions');
check($seed['cards'][0]['due'] === '2020-01-26' && $seed['cards'][0]['points'] === 5.5, 'Expected date and points');
check($seed['cards'][0]['assignees'] === ['alice'] && $seed['cards'][3]['assignees'] === [], 'Expected only exact self assignment');
check(array_column($snapshot['assignees'], 'assignedToSelf') === [true, false, false, false], 'Expected matching results without grants');
check(array_column($snapshot['assignees'][1]['matches'], 'id') === ['jamie'], 'Expected a visible account for Jamie');
check(!str_contains(json_encode($snapshot, JSON_THROW_ON_ERROR), '@'), 'Source emails must stay off the preview');

$store = $container->get(PlannerService::class);
$created = $store->create($snapshot['title'], '#1866C9', '', 'empty', $seed, '', false);
check($created['board']['role'] === 'owner' && count($created['board']['cards']) === 4, 'Expected Planner to accept the seed');
check(array_column($created['board']['cards'], 'status') === ['todo', 'done', 'done', 'busy'], 'Expected saved completion status');
check($created['board']['cards'][0]['type'] === 'bug' && $created['board']['cards'][0]['assignees'] === ['alice'],
    'Expected saved type and exact self assignment');
$session->setUser($users->get('jamie'));
rejected(404, fn () => $store->board($created['id'], 0));
$session->setUser($users->get('alice'));
$trashed = $store->command($created['id'], 1, 'board.update', ['deleted' => true]);
$store->command($created['id'], $trashed['board']['version'], 'board.purge', []);

$mock->responses = [$data($board), $data([])];
check($read('preview', board: '108-1')['seed']['cards'] === [], 'Expected columns-only preview without sprints');
$mock->responses = [$data($board), $data([['id' => '109-2']])];
rejected(400, fn () => $read('preview', board: '108-1'));
$mock->responses = [$data($board), $data([])];
rejected(422, fn () => $read('preview', board: '108-1', sprint: '109-2'));
$mock->responses = [new MockResponse(302, ['Location' => 'https://elsewhere.example.invalid/']), new MockResponse(403, [], 'test-token')];
rejected(422, fn () => $read('boards'));
rejected(403, fn () => $read('boards'));
check($mock->responses === [], 'Expected both errors to consume one response each');
foreach ([[8 * 1024 * 1024 + 1, 0], [0, 8 * 1024 * 1024 + 1]] as $progress) {
    $mock->progress = [...$progress, 0, 0];
    rejected(413, fn () => $read('boards'));
}
echo "✓ YouTrack transport, token handling, normalized seed, and private SQLite board\n";
