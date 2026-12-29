<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Listener;

use OCA\OneSpace\Mail\Db\FilterOpslag;
use OCA\OneSpace\Mail\Db\GeheimOpslag;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\User\Events\UserDeletedEvent;
use Psr\Log\LoggerInterface;

/**
 * Verwijderde gebruiker: alle filtergegevens weg.
 *
 * @template-implements IEventListener<UserDeletedEvent>
 */
class GebruikerWegListener implements IEventListener {
	public function __construct(
		private FilterOpslag $opslag,
		private GeheimOpslag $geheimen,
		private LoggerInterface $log,
	) {
	}

	public function handle(Event $event): void {
		if (!($event instanceof UserDeletedEvent)) {
			return;
		}
		try {
			$this->geheimen->wis($event->getUser()->getUID());
		} catch (\Throwable) {
			$this->log->error('Eenmalige links van verwijderde gebruiker niet gewist', ['app' => 'onespace']);
		}
		try {
			$this->opslag->wisGebruiker($event->getUser()->getUID());
		} catch (\Throwable $e) {
			$this->log->error('Mailfilter: gegevens van een verwijderde gebruiker niet gewist ({soort})', ['app' => 'onespace', 'soort' => get_class($e)]);
		}
	}
}
