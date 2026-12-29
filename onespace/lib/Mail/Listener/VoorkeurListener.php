<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Listener;

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Mail\Service\Filter\Voorkeuren;
use OCP\Config\BeforePreferenceSetEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;

/**
 * Staat toe dat de gebruiker zijn eigen weergavevoorkeuren van OneSpace Mail (indeling,
 * dichtheid, favoriete mappen, opvolgdatums; sleutel 'voorkeuren') en van de agenda
 * (weergave, verborgen agenda's; sleutel 'agendaVoorkeuren') bewaart via de standaard
 * voorkeuren-API van Nextcloud. Zonder deze controle weigert Nextcloud zulke
 * verzoeken. Er wordt alleen geldige JSON van beperkte omvang toegelaten.
 *
 * @template-implements IEventListener<BeforePreferenceSetEvent>
 */
class VoorkeurListener implements IEventListener {
	private const SLEUTELS = ['voorkeuren', 'agendaVoorkeuren'];

	public function handle(Event $event): void {
		if (!($event instanceof BeforePreferenceSetEvent)) {
			return;
		}
		// Schakelaars van de filters: alleen een vaste waarde
		if ($event->getAppId() === Application::ID && isset(Voorkeuren::WAARDEN[$event->getConfigKey()])) {
			if (in_array($event->getConfigValue(), Voorkeuren::WAARDEN[$event->getConfigKey()], true)) {
				$event->setValid(true);
			}
			return;
		}
		if ($event->getAppId() !== Application::ID || !in_array($event->getConfigKey(), self::SLEUTELS, true)) {
			return;
		}
		$waarde = $event->getConfigValue();
		if (strlen($waarde) > 60000) {
			return;
		}
		$data = json_decode($waarde, true);
		// Alleen een object ({"sleutel": ...}), geen lijst of losse waarde
		if (is_array($data) && ($data === [] || !array_is_list($data))) {
			$event->setValid(true);
		}
	}
}
