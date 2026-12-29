<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

use OC\AppFramework\Http\Request;
use OCA\DAV\CardDAV\CardDavBackend;
use OCA\OneSpace\Controller\MailFilterController;
use OCA\OneSpace\Mail\Command\ImportPreferences;
use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\OneSpace\Mail\Service\Filter\Adres;
use OCA\OneSpace\Mail\Service\Filter\ContextBouwer;
use OCA\OneSpace\Mail\Service\Filter\MailBrug;
use OCA\OneSpace\Mail\Service\Filter\RspamdClient;
use OCA\OneSpace\Mail\Service\Filter\Sleutels;
use OCA\OneSpace\Mail\Service\Filter\Verwerker;
use OCA\OneSpace\Mail\Service\Filter\Voorkeuren;
use OCA\OneSpace\Mail\Service\Search\Search;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IRequestId;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Server;
use Psr\Log\LoggerInterface;
use Symfony\Component\Console\Tester\CommandTester;

if (PHP_SAPI !== 'cli' || getenv('SMART_MAIL_FIXTURE') !== 'sm6-isolated-nc') {
	exit(1);
}
require 'lib/base.php';
set_exception_handler(static function (Throwable $e): void {
	fwrite(STDERR, $e->getMessage() . ' at ' . $e->getLine() . PHP_EOL);
	exit(1);
});

function check(bool $ok, string $test): void {
	if (!$ok) {
		throw new RuntimeException($test);
	}
}

$db = Server::get(IDBConnection::class);
$rules = Server::get(FilterOpslag::class);
$users = Server::get(IUserManager::class);
$uid = 'sanne';
$db->beginTransaction();
try {
	$backend = Server::get(CardDavBackend::class);
	$principal = 'principals/users/' . $uid;
	$systemPrincipal = 'principals/system/system';
	$ownBook = $backend->createAddressBook($principal, 'mail-access-test', ['{DAV:}displayname' => 'Mail Access Test']);
	$systemBook = $backend->getAddressBooksByUri($systemPrincipal, 'system')['id']
		?? $backend->createAddressBook($systemPrincipal, 'system', ['{DAV:}displayname' => 'System']);
	foreach ([$ownBook => ['Personal Mail Contact', 'personal-contact'], $systemBook => ['Directory Mail Contact', 'directory-contact']] as $id => [$name, $local]) {
		$backend->createCard($id, "$local.vcf", "BEGIN:VCARD\r\nVERSION:4.0\r\nUID:$local\r\nFN:$name\r\nEMAIL:$local@example.invalid\r\nEND:VCARD\r\n");
	}
	$context = Server::get(ContextBouwer::class)->maak($uid, new Sleutels('fixture-only'));
	check(isset($context->contacten['personal-contact@example.invalid']), 'The user’s own contact must remain visible');
	check(!isset($context->contacten['directory-contact@example.invalid']), 'The system directory must stay out of filter contacts');
	check(!isset($context->namen[Adres::naamSleutel('Directory Mail Contact')]), 'The system directory must stay out of name matching');
	$other = $users->get('piet');
	$otherAddress = Adres::normaal($other->getEMailAddress());
	check($otherAddress !== '' && !isset($context->namen[Adres::naamSleutel($other->getDisplayName())][$otherAddress]),
		'Another user’s profile must stay out of name matching');

	$box = $db->executeQuery('SELECT b.id,b.account_id FROM *PREFIX*mail_mailboxes b
		JOIN *PREFIX*mail_accounts a ON a.id=b.account_id
		WHERE a.user_id=? AND b.selectable IS NOT FALSE AND a.protocol=?
		AND b.sync_new_token IS NOT NULL AND b.sync_changed_token IS NOT NULL AND b.sync_vanished_token IS NOT NULL
		AND (b.my_acls LIKE ? OR (b.my_acls IS NULL AND b.shared IS NOT TRUE)) ORDER BY b.id LIMIT 1',
		['piet', 'imap', '%r%'])->fetchAssociative();
	check($box !== false, 'The fixture needs an eligible mailbox for delegation');
	$db->executeStatement('UPDATE *PREFIX*mail_accounts SET user_id=? WHERE id=?', ['owner-without-onespace', $box['account_id']]);
	$search = Server::get(Search::class);
	$find = static fn (): array => $search->find($uid, 'fixture', [(int)$box['id']]);
	check(!$find()['partial'], 'An unauthorized mailbox must not affect coverage');
	$db->executeStatement('INSERT INTO *PREFIX*mail_delegations (account_id,user_id) VALUES (?,?)', [$box['account_id'], $uid]);
	$results = $find();
	check($results['partial'] && $results['items'] === [] && $results['terms'] === [] && $results['suggestions'] === [],
		'An authorized mailbox whose owner cannot use OneSpace must trigger fallback without index data');

	check(!$db->tableExists('bfm_afzender'), 'This isolated fixture must start without the legacy table');
	$db->executeStatement('CREATE TABLE *PREFIX*bfm_afzender (id INT PRIMARY KEY, user_id VARCHAR(64), email VARCHAR(190), prioriteit VARCHAR(16))');
	$email = 'restored-priority@example.invalid';
	$db->executeStatement('INSERT INTO *PREFIX*bfm_afzender (id,user_id,email,prioriteit) VALUES (?,?,?,?)', [1, $uid, $email, 'overige']);
	$import = new CommandTester(Server::get(ImportPreferences::class));
	check($import->execute(['uid' => $uid]) === 0, 'First import failed');
	$choices = static fn (): array => array_column($rules->afzenders($uid), 'prioriteit', 'email');
	check(($choices()[$email] ?? null) === 'overige' && !array_key_exists('', $choices()), 'Imported priority must be visible and the import marker hidden');

	$session = Server::get(IUserSession::class);
	$session->setUser($users->get($uid));
	$request = new Request(['method' => 'POST', 'post' => ['prioriteit' => 'prioriteit']], Server::get(IRequestId::class), Server::get(IConfig::class));
	$controller = new MailFilterController($request, $session, $rules, Server::get(MailBrug::class), Server::get(Verwerker::class),
		Server::get(Voorkeuren::class), Server::get(RspamdClient::class), Server::get(LoggerInterface::class));
	$response = $controller->afzender(' <' . strtoupper($email) . '> ', prioriteit: 'prioriteit');
	check($response->getStatus() === 200 && $response->getData()['vorigePrioriteit'] === 'overige',
		'The API must return the persisted value for the normalized sender');
	check($choices()[$email] === 'prioriteit', 'The updated choice must be persisted');
	$controller->afzender($email, prioriteit: null);
	check(!array_key_exists($email, $choices()), 'Clearing the imported rule must remove it');
	check($import->execute(['uid' => $uid]) === 0 && !array_key_exists($email, $choices()), 'Repeat import must not resurrect the cleared rule');
} finally {
	$db->rollBack();
}

echo "Address-book scope, delegated search fallback, sender priority and import regressions passed.\n";
