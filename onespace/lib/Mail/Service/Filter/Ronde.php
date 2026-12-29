<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\Mail\Account;
use OCA\Mail\Db\Mailbox;

/** Alles wat bij één verwerkingsronde hoort: gebruiker, account, map en de IMAP-verbinding. */
class Ronde {
	public ?\Horde_Imap_Client_Socket $client = null;
	public ?Context $context = null;
	public bool $rspamdUit = false;

	public function __construct(
		public string $uid,
		public Account $account,
		public Mailbox $map,
		public string $rol,
		public int $tijd,
		public Sleutels $sleutels,
	) {
	}

	public function accountId(): int {
		return (int)$this->account->getId();
	}
}
