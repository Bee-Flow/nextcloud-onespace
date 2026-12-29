<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Listener;

use OCA\OneSpace\Mail\BackgroundJob\VerwerkJob;
use OCA\OneSpace\Mail\Service\Filter\MailBrug;
use OCA\OneSpace\Mail\Service\Filter\Voorkeuren;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\IJobList;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use Psr\Log\LoggerInterface;

/**
 * Haakje in de synchronisatie van Mail. Zet alleen achtergrondtaken klaar: de synchronisatie mag nooit falen of
 * trager worden. Het event komt niet bij de eerste synchronisatie van een map (ImapToDbSynchronizer::runInitialSync).
 *
 * @template-implements IEventListener<Event>
 */
class NieuweBerichtenListener implements IEventListener {
	private const PORTIE = 40;

	public function __construct(
		private Voorkeuren $voorkeuren,
		private MailBrug $brug,
		private IJobList $jobs,
		private ITimeFactory $tijd,
		private LoggerInterface $log,
	) {
	}

	public function handle(Event $event): void {
		try {
			if (!($event instanceof \OCA\Mail\Events\NewMessagesSynchronized)) {
				return;
			}
			$account = $event->getAccount();
			$uid = (string)$account->getUserId();
			if (!$this->voorkeuren->actief($uid) || !$this->voorkeuren->ietsAan($uid)
				|| $this->brug->rol($account, $event->getMailbox()) === 'overslaan') {
				return;
			}
			$items = [];
			foreach ($event->getMessages() as $m) {
				$id = (int)$m->getId();
				if ($id > 0) {
					$items[] = [$id, $m->getFlagImportant() ? 1 : 0, $this->brug->hadLabelBijBinnenkomst($m, $uid) ? 1 : 0];
				}
			}
			foreach (array_chunk($items, self::PORTIE) as $portie) {
				$this->jobs->add(VerwerkJob::class, [
					'uid' => $uid,
					'account' => (int)$account->getId(),
					'map' => (int)$event->getMailbox()->getId(),
					'items' => $portie,
					'tijd' => $this->tijd->getTime(),
				]);
			}
		} catch (\Throwable $e) {
			$this->log->warning('Mailfilter: nieuwe berichten niet klaargezet ({soort}, {bestand}:{regel})', [
				'app' => 'onespace', 'soort' => get_class($e), 'bestand' => basename($e->getFile()), 'regel' => $e->getLine(),
			]);
		}
	}
}
