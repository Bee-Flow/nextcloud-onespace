<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Db;

use OCP\AppFramework\Utility\ITimeFactory;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\Lock\ILockingProvider;

class GeheimOpslag {
	private const TABEL = 'osm_geheim';
	private const MAX_OPSLAG = 150 * 1024 * 1024; // Inclusief base64, per afzender.

	public function __construct(private IDBConnection $db, private ITimeFactory $klok, private ILockingProvider $sloten) {
	}

	public function maak(string $uid, string $hash, string $pakket, int $duur): array {
		// Serialiseer de controle en het invoegen per gebruiker, ook vanuit twee tabbladen.
		$slot = hash('sha256', 'onespace/mail/geheim/' . $uid);
		$this->sloten->acquireLock($slot, ILockingProvider::LOCK_EXCLUSIVE);
		try {
			$q = $this->db->getQueryBuilder();
			$r = $q->select($q->func()->sum($q->func()->octetLength('pakket')))
				->from(self::TABEL)
				->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
				->andWhere($q->expr()->gt('vervalt', $q->createNamedParameter($this->klok->getTime(), IQueryBuilder::PARAM_INT)))
				->executeQuery();
			$gebruik = (int)$r->fetchOne();
			$r->closeCursor();
			if ($gebruik + strlen($pakket) > self::MAX_OPSLAG) {
				throw new \OverflowException();
			}
			return $this->bewaar($uid, $hash, $pakket, $duur);
		} finally {
			$this->sloten->releaseLock($slot, ILockingProvider::LOCK_EXCLUSIVE);
		}
	}

	private function bewaar(string $uid, string $hash, string $pakket, int $duur): array {
		$nu = $this->klok->getTime();
		$q = $this->db->getQueryBuilder();
		$q->insert(self::TABEL)->values([
			'user_id' => $q->createNamedParameter($uid),
			'bewijs_hash' => $q->createNamedParameter($hash),
			'pakket' => $q->createNamedParameter($pakket),
			'gemaakt' => $q->createNamedParameter($nu, IQueryBuilder::PARAM_INT),
			'vervalt' => $q->createNamedParameter($nu + $duur, IQueryBuilder::PARAM_INT),
		])->executeStatement();
		return ['kenmerk' => substr($hash, 0, 10), 'vervalt' => $nu + $duur];
	}

	public function neem(string $bewijs): ?string {
		$hash = hash('sha256', $bewijs);
		$q = $this->db->getQueryBuilder();
		$r = $q->select('id', 'pakket')->from(self::TABEL)
			->where($q->expr()->eq('bewijs_hash', $q->createNamedParameter($hash)))
			->andWhere($q->expr()->gt('vervalt', $q->createNamedParameter($this->klok->getTime(), IQueryBuilder::PARAM_INT)))
			->executeQuery();
		$rij = $r->fetchAssociative();
		$r->closeCursor();
		if (!$rij) {
			return null;
		}
		// Alleen de winnaar van de voorwaardelijke DELETE mag de inhoud krijgen.
		// Ook bij twee gelijktijdige lezers, intrekken of verval tussen SELECT en DELETE.
		$q = $this->db->getQueryBuilder();
		$aantal = $q->delete(self::TABEL)
			->where($q->expr()->eq('id', $q->createNamedParameter($rij['id'])))
			->andWhere($q->expr()->eq('bewijs_hash', $q->createNamedParameter($hash)))
			->andWhere($q->expr()->gt('vervalt', $q->createNamedParameter($this->klok->getTime(), IQueryBuilder::PARAM_INT)))
			->executeStatement();
		return $aantal === 1 ? $rij['pakket'] : null;
	}

	public function actief(string $uid): array {
		$q = $this->db->getQueryBuilder();
		$r = $q->select('id', 'bewijs_hash', 'gemaakt', 'vervalt')->from(self::TABEL)
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->andWhere($q->expr()->gt('vervalt', $q->createNamedParameter($this->klok->getTime(), IQueryBuilder::PARAM_INT)))
			->orderBy('id', 'DESC')->executeQuery();
		$rijen = $r->fetchAll();
		$r->closeCursor();
		return array_map(static fn ($rij) => [
			'id' => (string)$rij['id'], 'kenmerk' => substr($rij['bewijs_hash'], 0, 10),
			'gemaakt' => (int)$rij['gemaakt'], 'vervalt' => (int)$rij['vervalt'],
		], $rijen);
	}

	public function wis(string $uid, ?string $id = null): void {
		$q = $this->db->getQueryBuilder();
		$q->delete(self::TABEL)->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)));
		if ($id !== null) {
			$q->andWhere($q->expr()->eq('id', $q->createNamedParameter($id)));
		}
		$q->executeStatement();
	}

	public function ruimOp(): void {
		$q = $this->db->getQueryBuilder();
		$q->delete(self::TABEL)
			->where($q->expr()->lte('vervalt', $q->createNamedParameter($this->klok->getTime(), IQueryBuilder::PARAM_INT)))
			->executeStatement();
	}
}
