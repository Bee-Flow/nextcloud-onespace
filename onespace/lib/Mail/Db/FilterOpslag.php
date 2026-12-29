<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Db;

use OCP\AppFramework\Utility\ITimeFactory;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/** Alle eigen tabellen van de filters. Elke methode krijgt de gebruiker mee en filtert daarop. */
class FilterOpslag {
	public const TABELLEN = ['osm_oordeel', 'osm_geleerd', 'osm_afzender', 'osm_beslissing', 'osm_contact_gezien'];

	public function __construct(
		private IDBConnection $db,
		private ITimeFactory $tijd,
	) {
	}

	private function rijen(IQueryBuilder $q): array {
		$r = $q->executeQuery();
		$uit = $r->fetchAll();
		$r->closeCursor();
		return $uit;
	}

	private function getal(IQueryBuilder $q): int {
		$r = $q->executeQuery();
		$v = $r->fetchOne();
		$r->closeCursor();
		return (int)$v;
	}

	// ---------------------------------------------------------------- oordeel

	/** @return bool of de rij nieuw is (false: dit bericht is al beoordeeld) */
	public function nieuwOordeel(string $uid, array $waarden): bool {
		return $this->db->insertIgnoreConflict('osm_oordeel', ['user_id' => $uid] + $waarden + ['tijd' => $this->tijd->getTime()]) === 1;
	}

	public function oordeel(string $uid, string $sleutel): ?array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_oordeel')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('sleutel', $q->createNamedParameter($sleutel)));
		return $this->rijen($q)[0] ?? null;
	}

	/** @return list<array> */
	public function oordelenVan(string $uid, array $berichtIds): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_oordeel')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->in('bericht_id', $q->createNamedParameter($berichtIds, IQueryBuilder::PARAM_INT_ARRAY)),
			);
		return $this->rijen($q);
	}

	/** @return list<array> */
	public function oordelenOpMsgid(string $uid, array $hashes): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_oordeel')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->in('msgid_hash', $q->createNamedParameter($hashes, IQueryBuilder::PARAM_STR_ARRAY)),
			)->setMaxResults(100);
		return $this->rijen($q);
	}

	/** @param array<string, int|string|null> $waarden */
	public function wijzigOordeel(string $uid, int $id, array $waarden): void {
		$q = $this->db->getQueryBuilder();
		$q->update('osm_oordeel');
		foreach ($waarden as $k => $v) {
			$q->set($k, $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : ($v === null ? IQueryBuilder::PARAM_NULL : IQueryBuilder::PARAM_STR)));
		}
		$q->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$q->executeStatement();
	}

	public function aantalVerplaatst(string $uid, int $accountId, int $sinds): int {
		$q = $this->db->getQueryBuilder();
		$q->select($q->func()->count('*'))->from('osm_oordeel')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('account_id', $q->createNamedParameter($accountId, IQueryBuilder::PARAM_INT)),
				$q->expr()->gt('verplaatst', $q->createNamedParameter($sinds, IQueryBuilder::PARAM_INT)),
			);
		return $this->getal($q);
	}

	/** @return list<array> */
	public function verplaatst(string $uid, int $max = 200): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_oordeel')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->gt('verplaatst', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)))
			->orderBy('verplaatst', 'DESC')->setMaxResults($max);
		return $this->rijen($q);
	}

	// ---------------------------------------------------------------- leren

	public function les(string $uid, string $sleutel): ?array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_geleerd')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('sleutel', $q->createNamedParameter($sleutel)));
		return $this->rijen($q)[0] ?? null;
	}

	/**
	 * Legt een les vast als die anders is dan de vorige over hetzelfde bericht.
	 *
	 * @return ?array de rij die nog naar Rspamd moet, of null als er niets verandert
	 */
	public function zetLes(string $uid, string $sleutel, bool $spam, string $bron): ?array {
		$nu = $this->tijd->getTime();
		$nieuw = $this->db->insertIgnoreConflict('osm_geleerd', [
			'user_id' => $uid, 'sleutel' => $sleutel, 'spam' => $spam ? 1 : 0, 'bron' => $bron, 'tijd' => $nu, 'status' => 0, 'pogingen' => 0, 'volgende' => $nu,
		]);
		if ($nieuw !== 1) {
			$q = $this->db->getQueryBuilder();
			$q->update('osm_geleerd')
				->set('spam', $q->createNamedParameter($spam ? 1 : 0, IQueryBuilder::PARAM_INT))
				->set('bron', $q->createNamedParameter($bron))
				->set('tijd', $q->createNamedParameter($nu, IQueryBuilder::PARAM_INT))
				->set('status', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT))
				->set('pogingen', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT))
				->set('volgende', $q->createNamedParameter($nu, IQueryBuilder::PARAM_INT))
				->where(
					$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
					$q->expr()->eq('sleutel', $q->createNamedParameter($sleutel)),
					$q->expr()->neq('spam', $q->createNamedParameter($spam ? 1 : 0, IQueryBuilder::PARAM_INT)),
				);
			if ($q->executeStatement() !== 1) {
				return null;
			}
		}
		return $this->les($uid, $sleutel);
	}

	/** Boekt een poging. Alleen als de les intussen niet is gewijzigd: anders moet de nieuwe les nog weg. */
	public function lesPoging(string $uid, array $rij, bool $ok, int $max): void {
		$n = (int)$rij['pogingen'] + 1;
		$status = $ok ? 1 : ($n >= $max ? 2 : 0);
		$q = $this->db->getQueryBuilder();
		$q->update('osm_geleerd')
			->set('status', $q->createNamedParameter($status, IQueryBuilder::PARAM_INT))
			->set('pogingen', $q->createNamedParameter($n, IQueryBuilder::PARAM_INT))
			// Na een kwartier, een uur, vier uur, zestien uur
			->set('volgende', $q->createNamedParameter($this->tijd->getTime() + 900 * 4 ** min(3, $n - 1), IQueryBuilder::PARAM_INT))
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('id', $q->createNamedParameter((int)$rij['id'], IQueryBuilder::PARAM_INT)),
				$q->expr()->eq('spam', $q->createNamedParameter((int)$rij['spam'], IQueryBuilder::PARAM_INT)),
				$q->expr()->eq('pogingen', $q->createNamedParameter((int)$rij['pogingen'], IQueryBuilder::PARAM_INT)),
			);
		$q->executeStatement();
	}

	/** @return list<array> */
	public function openLessen(string $uid, int $max): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('osm_geleerd')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('status', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)),
				$q->expr()->lte('volgende', $q->createNamedParameter($this->tijd->getTime(), IQueryBuilder::PARAM_INT)),
			)->orderBy('volgende', 'ASC')->setMaxResults($max);
		return $this->rijen($q);
	}

	/** @return list<string> */
	public function gebruikersMetLessen(): array {
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct('user_id')->from('osm_geleerd')
			->where(
				$q->expr()->eq('status', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)),
				$q->expr()->lte('volgende', $q->createNamedParameter($this->tijd->getTime(), IQueryBuilder::PARAM_INT)),
			);
		return array_map(static fn (array $r): string => (string)$r['user_id'], $this->rijen($q));
	}

	/** @return array{0: int, 1: int} lessen die Rspamd heeft: [spam, goed] */
	public function geleerd(string $uid): array {
		$uit = [0, 0];
		$q = $this->db->getQueryBuilder();
		$q->select('spam')->selectAlias($q->func()->count('*'), 'n')->from('osm_geleerd')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('status', $q->createNamedParameter(1, IQueryBuilder::PARAM_INT)),
			)->groupBy('spam');
		foreach ($this->rijen($q) as $r) {
			$uit[(int)$r['spam'] === 1 ? 0 : 1] = (int)$r['n'];
		}
		return $uit;
	}

	/** @return array{0: int, 1: int} [nog te brengen, opgegeven] */
	public function openstaand(string $uid): array {
		$uit = [];
		foreach ([0, 2] as $status) {
			$q = $this->db->getQueryBuilder();
			$q->select($q->func()->count('*'))->from('osm_geleerd')->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('status', $q->createNamedParameter($status, IQueryBuilder::PARAM_INT)),
			);
			$uit[] = $this->getal($q);
		}
		return $uit;
	}

	// ---------------------------------------------------------------- afzenders

	// An empty address is reserved for the per-user import marker and cannot be a sender rule.
	private const IMPORT_MARKER = '';

	/** Called within the import transaction. The unique key also serializes concurrent imports. */
	public function beginImport(string $uid): bool {
		return $this->db->insertIgnoreConflict('osm_afzender', [
			'user_id' => $uid,
			'email' => self::IMPORT_MARKER,
			'tijd' => $this->tijd->getTime(),
		]) === 1;
	}

	/** @return list<array> */
	public function afzenders(string $uid): array {
		$q = $this->db->getQueryBuilder();
		$q->select('email', 'spam', 'prioriteit', 'tijd')->from('osm_afzender')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->neq('email', $q->createNamedParameter(self::IMPORT_MARKER)),
			)->orderBy('email')->setMaxResults(5000);
		return $this->rijen($q);
	}

	/** @param array<string, ?string> $wijziging alleen 'spam' en/of 'prioriteit' */
	public function zetAfzender(string $uid, string $email, array $wijziging): void {
		$nu = $this->tijd->getTime();
		$this->db->insertIgnoreConflict('osm_afzender', ['user_id' => $uid, 'email' => $email, 'tijd' => $nu]);
		$q = $this->db->getQueryBuilder();
		$q->update('osm_afzender')->set('tijd', $q->createNamedParameter($nu, IQueryBuilder::PARAM_INT));
		foreach (['spam', 'prioriteit'] as $k) {
			if (array_key_exists($k, $wijziging)) {
				$v = $wijziging[$k];
				$q->set($k, $q->createNamedParameter($v, $v === null ? IQueryBuilder::PARAM_NULL : IQueryBuilder::PARAM_STR));
			}
		}
		$q->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('email', $q->createNamedParameter($email)));
		$q->executeStatement();
		$q = $this->db->getQueryBuilder();
		$q->delete('osm_afzender')->where(
			$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
			$q->expr()->eq('email', $q->createNamedParameter($email)),
			$q->expr()->isNull('spam'),
			$q->expr()->isNull('prioriteit'),
		);
		$q->executeStatement();
	}

	// ---------------------------------------------------------------- prioriteit

	public function nieuweBeslissing(string $uid, array $waarden): bool {
		return $this->db->insertIgnoreConflict('osm_beslissing', ['user_id' => $uid] + $waarden + ['tijd' => $this->tijd->getTime()]) === 1;
	}

	/** @return list<array> beslissingen die nog niet zijn omgezet */
	public function openBeslissingen(string $uid, int $sinds, int $max = 200): array {
		$q = $this->db->getQueryBuilder();
		$q->select('id', 'bericht_id', 'stand')->from('osm_beslissing')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('handmatig', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)),
				$q->expr()->gt('tijd', $q->createNamedParameter($sinds, IQueryBuilder::PARAM_INT)),
			)->orderBy('id', 'DESC')->setMaxResults($max);
		return $this->rijen($q);
	}

	public function zetHandmatig(string $uid, int $id, int $richting): void {
		$q = $this->db->getQueryBuilder();
		$q->update('osm_beslissing')->set('handmatig', $q->createNamedParameter($richting, IQueryBuilder::PARAM_INT))
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$q->executeStatement();
	}

	/** Som van de laatste handmatige omzettingen voor een afzender: +1 per keer Prioriteit, -1 per keer Overige. */
	public function omgezet(string $uid, string $afzHash): int {
		$q = $this->db->getQueryBuilder();
		$q->select('handmatig')->from('osm_beslissing')
			->where(
				$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
				$q->expr()->eq('afz_hash', $q->createNamedParameter($afzHash)),
				$q->expr()->neq('handmatig', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)),
			)->orderBy('id', 'DESC')->setMaxResults(5);
		return array_sum(array_map(static fn (array $r): int => (int)$r['handmatig'], $this->rijen($q)));
	}

	// ---------------------------------------------------------------- contacten

	public function contactGezien(string $uid, string $hash): bool {
		$q = $this->db->getQueryBuilder();
		$q->select('id')->from('osm_contact_gezien')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('email_hash', $q->createNamedParameter($hash)));
		return $this->rijen($q) !== [];
	}

	/** @return bool of dit adres nieuw is */
	public function merkContact(string $uid, string $hash): bool {
		return $this->db->insertIgnoreConflict('osm_contact_gezien', ['user_id' => $uid, 'email_hash' => $hash, 'tijd' => $this->tijd->getTime()]) === 1;
	}

	public function vergeetContact(string $uid, string $hash): void {
		$q = $this->db->getQueryBuilder();
		$q->delete('osm_contact_gezien')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)), $q->expr()->eq('email_hash', $q->createNamedParameter($hash)));
		$q->executeStatement();
	}

	// ---------------------------------------------------------------- opruimen

	public function wisGebruiker(string $uid): void {
		foreach (self::TABELLEN as $tabel) {
			$q = $this->db->getQueryBuilder();
			$q->delete($tabel)->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)));
			$q->executeStatement();
		}
	}

	/** @return list<string> */
	public function gebruikers(): array {
		$uit = [];
		foreach (['osm_oordeel', 'osm_geleerd', 'osm_beslissing'] as $tabel) {
			$q = $this->db->getQueryBuilder();
			$q->selectDistinct('user_id')->from($tabel);
			foreach ($this->rijen($q) as $r) {
				$uit[(string)$r['user_id']] = true;
			}
		}
		return array_map('strval', array_keys($uit));
	}

	/** Oude oordelen en beslissingen weg. */
	public function ruimOp(string $uid): void {
		$nu = $this->tijd->getTime();
		$q = $this->db->getQueryBuilder();
		$q->delete('osm_oordeel')->where(
			$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
			$q->expr()->lt('tijd', $q->createNamedParameter($nu - 90 * 86400, IQueryBuilder::PARAM_INT)),
		);
		$q->executeStatement();
		$q = $this->db->getQueryBuilder();
		$q->delete('osm_beslissing')->where(
			$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
			$q->expr()->lt('tijd', $q->createNamedParameter($nu - 365 * 86400, IQueryBuilder::PARAM_INT)),
		);
		$q->executeStatement();
		// Een les die zolang niet wegkon (Rspamd nooit ingesteld), heeft geen zin meer.
		$q = $this->db->getQueryBuilder();
		$q->delete('osm_geleerd')->where(
			$q->expr()->eq('user_id', $q->createNamedParameter($uid)),
			$q->expr()->eq('status', $q->createNamedParameter(0, IQueryBuilder::PARAM_INT)),
			$q->expr()->lt('tijd', $q->createNamedParameter($nu - 90 * 86400, IQueryBuilder::PARAM_INT)),
		);
		$q->executeStatement();
	}
}
