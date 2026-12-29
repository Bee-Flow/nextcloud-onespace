<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Middleware;

use OCA\OneSpace\Mail\Service\MailAccess;
use OCA\OneSpace\Mail\Service\MailCompatibility;
use OCA\OneSpace\Mail\Service\Search\InboxPoller;
use OCA\OneSpace\Mail\Service\Search\Metrics;
use OCP\ICacheFactory;
use OCA\Mail\Controller\MailboxesController;
use OCA\Mail\Exception\MailboxLockedException;
use OCA\Mail\Http\JsonResponse;
use OCA\Mail\Service\DelegationService;
use OCP\Server;
use OCP\App\IAppManager;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Response;
use OCP\AppFramework\Middleware;
use OCP\IConfig;
use OCP\IRequest;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Lock\ILockingProvider;
use OCP\Lock\LockedException;
use Psr\Log\LoggerInterface;

/**
 * Bescherm het hele syncverzoek, inclusief werk buiten de syncsloten van Mail.
 * Nextcloud bewaart dit slot met zijn gedeelde locking provider (standaard de database).
 */
final class PostvakSync extends Middleware {
	private ?string $sleutel = null;
	private ?int $gestart = null;
	private ?MailboxLockedException $bezet = null;
	private ?\RuntimeException $recent = null;

	public function __construct(
		private IRequest $request,
		private IUserSession $sessie,
		private IAppManager $apps,
		private IConfig $config,
		private ILockingProvider $sloten,
		private LoggerInterface $logger,
		private ?Metrics $metrics = null,
	) {
	}

	public function beforeController(Controller $controller, string $methodName): void {
		if ($controller::class !== MailboxesController::class || $methodName !== 'sync') {
			return;
		}
		$gebruiker = $this->sessie->getUser();
		$id = (int)$this->request->getParam('id');
		if (!$gebruiker || $id < 1 || !MailAccess::mayProcess($this->apps, $gebruiker)
			|| !MailCompatibility::supports($this->apps->getAppVersion('mail'))) {
			return;
		}
		$this->gestart = hrtime(true);
		try {
			if (!$this->config->getSystemValueBool('filelocking.enabled', true)) {
				$this->meet('sync_lock_error');
				return;
			}
			// Delegates use the same lock as the owner. Never reserve another
			// user's mailbox on the basis of an unverified request parameter.
			$owner = $gebruiker->getUID();
			if (MailCompatibility::isMail6($this->apps->getAppVersion('mail'))) {
				try {
					$owner = Server::get(DelegationService::class)->resolveMailboxUserId($id, $owner);
					if ($owner !== $gebruiker->getUID() && !MailAccess::mayProcess($this->apps, Server::get(IUserManager::class)->get($owner))) {
						return;
					}
				} catch (\Throwable) {
					// The controller remains responsible for authorization and errors.
					return;
				}
			}
			$sleutel = InboxPoller::key($owner, $id);
			$this->sloten->acquireLock($sleutel, ILockingProvider::LOCK_EXCLUSIVE);
			$this->sleutel = $sleutel;
			$this->meet('sync_lock_acquired');
		} catch (LockedException) {
			$this->bezet = new MailboxLockedException("$id is already being synced");
			throw $this->bezet;
		} catch (\Throwable) {
			$this->meet('sync_lock_error');
			$this->logger->warning('Postvaksync gebruikt alleen de sloten van Mail');
		}
		if ($this->sleutel === null) {
			return;
		}
		// Only OneSpace Mail background polls opt in. Manual refreshes, initial sync
		// and the official Mail client always get the native response.
		if ($this->request->getParam('mailPlusPoll') === true && !$this->request->getParam('init')
			&& MailCompatibility::isMail6($this->apps->getAppVersion('mail'))) {
			try {
				$reuse = Server::get(ICacheFactory::class)->createDistributed('osm-recent-sync')->get('web-' . $this->sleutel);
			} catch (\Throwable) {
				$reuse = false;
			}
			if ($reuse) {
				$this->recent = new \RuntimeException('Use current Mail cache');
				throw $this->recent;
			}
		}
		$this->meet('imap_sync_requests');
	}

	public function afterException(Controller $controller, string $methodName, \Exception $exception): Response {
		$this->afronden($exception instanceof MailboxLockedException);
		if ($exception === $this->recent) {
			$this->recent = null;
			$this->meet('sync_reused');
			return new \OCP\AppFramework\Http\JSONResponse(['mailPlusRecent' => true], 200, ['Cache-Control' => 'private, no-store']);
		}
		if ($exception === $this->bezet) {
			$this->bezet = null;
			return JsonResponse::failWith($exception);
		}
		throw $exception;
	}

	public function afterController(Controller $controller, string $methodName, Response $response): Response {
		if ($this->sleutel !== null && $response->getStatus() === 200) {
			try {
				$cache = Server::get(ICacheFactory::class)->createDistributed('osm-recent-sync');
				$cache->set($this->sleutel, 1, 20);
				$cache->set('web-' . $this->sleutel, 1, 50);
			} catch (\Throwable) {
				// Sync has succeeded. A missing cooldown must not affect its result.
			}
		}
		if ($this->gestart !== null && $response->getStatus() >= 500) {
			$this->meet('imap_errors');
		}
		$this->afronden($response->getStatus() === Http::STATUS_CONFLICT);
		return $response;
	}

	private function afronden(bool $conflict): void {
		if ($this->gestart === null) {
			return;
		}
		try {
			if ($this->sleutel !== null) {
				$this->sloten->releaseLock($this->sleutel, ILockingProvider::LOCK_EXCLUSIVE);
			}
		} catch (\Throwable) {
			$this->meet('sync_lock_error');
			$this->logger->warning('Postvaksync wacht op het verlopen van het slot');
		} finally {
			if ($conflict) {
				$this->meet('sync_conflicts');
			}
			$this->meet('sync_duration_ms', intdiv(hrtime(true) - $this->gestart, 1000000));
			$this->sleutel = null;
			$this->gestart = null;
		}
	}

	private function meet(string $naam, int $waarde = 1): void {
		try {
			$this->metrics?->record($naam, $waarde);
		} catch (\Throwable) {
			// Een meting mag het syncverzoek niet beïnvloeden.
		}
	}
}
