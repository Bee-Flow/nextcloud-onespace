<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

use OCA\OneSpace\Mail\Service\Search\Scope;
use OCA\Mail\Contracts\IMailSearch;
use OCA\Mail\Contracts\IUserPreferences;
use OCA\Mail\Db\Mailbox;
use OCA\Mail\Db\Message;
use OCA\Mail\Db\MessageMapper;
use OCA\Mail\IMAP\PreviewEnhancer;
use OCA\Mail\IMAP\Search\Provider;
use OCA\Mail\Service\MailManager;
use OCA\Mail\Service\Search\FilterStringParser;
use OCA\Mail\Service\Search\Flag;
use OCA\Mail\Service\Search\SearchQuery;
use OCP\DB\QueryBuilder\IQueryBuilder;

trait MailBrugLezen {
	/**
	 * Laatst bekende lijst uit Mail zelf. Geen PreviewEnhancer (kan IMAP
	 * openen), geen eigen opslag. Een lopende sync markeert de pagina als
	 * voorlopig. De client controleert die map opnieuw zodra Mail vrij is.
	 */
	public function postvak(string $uid, bool $prioriteit, bool $gesprekken, bool $overige = false, ?int $mapId = null, ?int $limiet = null, bool $tellers = false): array {
		$accounts = $this->accounts($uid);
		if (count($accounts) > 32) {
			return [];
		}
		$volgorde = $this->dienst(IUserPreferences::class)->getPreference($uid, 'sort-order', 'newest');
		$sortering = $volgorde === 'newest' ? IMailSearch::ORDER_NEWEST_FIRST : IMailSearch::ORDER_OLDEST_FIRST;
		$mappen = $this->dienst('OCA\Mail\Db\MailboxMapper');
		$mapper = $this->dienst(MessageMapper::class);
		$parser = $this->dienst(FilterStringParser::class);
		// Alleen bij de eerste start heeft de browser ook de mappenboom en labels nodig.
		$start = $limiet === null;
		$limiet ??= 30;
		$filter = $prioriteit ? 'is:pi-important' : ($overige ? 'is:pi-other' : null);
		$mail6 = $this->mail6();
		$uit = [];
		foreach ($accounts as $account) {
			try {
				if ($mail6 && $account->getMailAccount()->isJmap()) {
					continue;
				}
				$lijst = $mappen->findAll($account);
				if (!$lijst || count($lijst) > 300) {
					continue;
				}
				foreach ($lijst as $map) {
					if (($mapId !== null && $map->getId() !== $mapId)
						|| (!$map->isInbox() && ($mapId === null || $prioriteit || $overige)) || $map->isShared()
						|| ($mail6 && $map->getMyAcls() !== null && !str_contains($map->getMyAcls(), 'r')) || !$map->isCached()
						|| ($mail6 && $map->getSelectable() === false)
						|| $map->isSpecialUse(\Horde_Imap_Client::SPECIALUSE_FLAGGED)
						|| $map->isSpecialUse(\Horde_Imap_Client::SPECIALUSE_TRASH)) {
						continue;
					}
					$query = $parser->parse($filter);
					$query->setThreaded($gesprekken);
					$query->addFlag(Flag::not(Flag::DELETED));
					$ids = $mail6 && $gesprekken
						? $mapper->findIdsByQuery($map, $query, $sortering, $limiet, matchUnreadThreads: true)
						: $mapper->findIdsByQuery($map, $query, $sortering, $limiet);
					$rijen = $mapper->findByIds($uid, $ids, $sortering);
					if ($mail6 && $gesprekken && $rijen) {
						$rijen = $mapper->findThreadUnreadState($rijen);
					}
					// Bij een zeldzame prioriteitsmail kan het eerste zichtbare
					// bericht jaren oud zijn. Sync vanaf de ongefilterde kop.
					$anker = $parser->parse(null);
					$anker->setThreaded(false);
					$anker->addFlag(Flag::not(Flag::DELETED));
					$nu = time();
					$bezet = $map->hasLocks($nu);
					$uit[$account->getId()] = [
						'mapId' => $map->getId(),
						'berichten' => array_values($rijen),
						'syncIds' => $filter !== null || $gesprekken ? $mapper->findIdsByQuery($map, $anker, $sortering, 30) : array_slice($ids, 0, 30),
						'limiet' => $limiet,
						'bezet' => $bezet,
						// Plan ook een poging vlak na de uiterste vervaltijd van een oud slot.
						'vrijOver' => $bezet ? max($map->getSyncNewLock(), $map->getSyncChangedLock(), $map->getSyncVanishedLock()) + Mailbox::LOCK_TIMEOUT - $nu : 0,
						'aanvullen' => (bool)array_filter($rijen, static fn (Message $m): bool => !$m->getStructureAnalyzed()),
					] + ($start ? [
						'mailboxes' => array_values($lijst),
						'delimiter' => $lijst[0]->getDelimiter(),
						// Dezelfde grens als MailboxSync::sync.
						'mappenVerversen' => $account->getMailAccount()->getLastMailboxSync() < $nu - ($mail6 ? 900 : 7200),
					] : []);
					break;
				}
			} catch (\Throwable) {
				// Geen bruikbare cache voor dit account. De andere blijven beschikbaar.
			}
		}
		$this->metrics?->record($uit ? 'cache_hits' : 'cache_misses');
		$antwoord = ['sortering' => $volgorde, 'perAccount' => (object)$uit];
		if ($tellers && $mail6) {
			// A count is independent of list eligibility. Include delegated
			// accounts, readable shared folders and JMAP with live permissions.
			$sql = "SELECT b.id,b.unseen FROM *PREFIX*mail_mailboxes b
				JOIN *PREFIX*mail_accounts a ON b.account_id=a.id WHERE
				b.selectable IS NOT FALSE AND (b.my_acls LIKE '%r%' OR (b.my_acls IS NULL AND b.shared IS NOT TRUE))
				AND " . Scope::ACCESS;
			$counts = [];
			foreach ($this->db->executeQuery($sql, [$uid, $uid])->iterateAssociative() as $row) {
				$counts[(int)$row['id']] = (int)$row['unseen'];
			}
			$antwoord['tellers'] = (object)$counts;
		}
		if ($start) {
			$antwoord['tags'] = $this->dienst('OCA\Mail\Db\TagMapper')->getAllTagsForUser($uid);
		}
		return $antwoord;
	}

	/**
	 * Zoekpagina via de parser, mailserver en mapper van Mail. Geen extra
	 * IMAP-verbinding per map voor reeds geanalyseerde berichten, avatars of
	 * bijlagenamen. Die laatste twee gebruikt de lijst niet. Alle controles vóór de eerste
	 * zoekopdracht. Null wijst de hele bundel af. Een ontbrekende sleutel betekent
	 * dat de browser alleen die map via de gewone Mail-route moet proberen.
	 *
	 * @param list<int> $ids
	 * @return array{perMap: object, grenzen: object}|null
	 */
	public function zoek(string $uid, int $accountId, array $ids, string $filter, int $limiet, ?int $cursor = null, ?int $grensId = null): ?array {
		$account = $this->account($uid, $accountId);
		if ($account === null) {
			return null;
		}
		$mail6 = $this->mail6();
		$mappen = [];
		foreach ($ids as $id) {
			$map = $this->map($uid, $accountId, $id);
			if ($map === null) {
				return null;
			}
			if (!$map->isShared() && $map->isCached() && !$map->hasLocks(time())
				&& (!$mail6 || ($map->getSelectable() !== false && ($map->getMyAcls() === null || str_contains($map->getMyAcls(), 'r'))))) {
				$mappen[$id] = $map;
			}
		}
		if ($mail6 && $account->getMailAccount()->isJmap()) {
			return ['perMap' => (object)[], 'grenzen' => (object)[]];
		}
		$basis = $this->dienst(FilterStringParser::class)->parse($filter);
		$basis->setThreaded(false);
		$mapper = $this->dienst(MessageMapper::class);
		$volgorde = $this->dienst(IUserPreferences::class)->getPreference($uid, 'sort-order', 'newest');
		$sortering = $volgorde === 'newest' ? IMailSearch::ORDER_NEWEST_FIRST : IMailSearch::ORDER_OLDEST_FIRST;
		$uit = [];
		$grenzen = [];
		foreach ($mappen as $id => $map) {
			try {
				// Dezelfde zichtbaarheid als MailSearch::findMessages. Vlaggen van
				// een speciale map mogen niet naar de volgende map doorwerken.
				$query = clone $basis;
				if ($map->isSpecialUse(\Horde_Imap_Client::SPECIALUSE_FLAGGED)) {
					$query->addFlag(Flag::is(Flag::FLAGGED));
				}
				if (!$map->isSpecialUse(\Horde_Imap_Client::SPECIALUSE_TRASH)) {
					$query->addFlag(Flag::not(Flag::DELETED));
				}
				$volgende = clone $query;
				if ($cursor !== null) {
					$volgende->setCursor($cursor);
				}
				$uids = null;
				if ($query->getBodies()) {
					// Een teksttreffer kan ook voorkomen als geen enkel onderwerp
					// voldoet. Alleen zonder onderwerp kan deze voorcontrole veilig.
					if (!$query->getSubjects() && $grensId === null
						&& !$mapper->findIdsByQuery($map, $volgende, $sortering, 1)) {
						$uit[$id] = [];
						continue;
					}
					$this->metrics?->record('imap_search_requests');
					$uids = $mail6
						? $this->dienst(MailManager::class)->findMessages($account, $map, $query)
						: $this->dienst(Provider::class)->findMatches($account, $map, $query);
					if (!$uids) {
						$uit[$id] = [];
						continue;
					}
				}
				[$rijen, $grens] = $this->zoekPagina($uid, $map, $query, $volgende, $sortering, $uids, $limiet, $grensId);
				$ontbrekend = array_filter($rijen, static fn (Message $m): bool => !$m->getStructureAnalyzed());
				if ($ontbrekend) {
					// Dezelfde Message-objecten worden aangevuld. Laat de rest
					// ongemoeid, ook als daar nog geen bijlagenamen bij zitten.
					$this->dienst(PreviewEnhancer::class)->process($account, $map, array_values($ontbrekend), false, $uid);
				}
				$uit[$id] = array_values($rijen);
				if ($grens !== null) {
					$grenzen[$id] = $grens;
				}
			} catch (\Throwable) {
				// De gewone route handelt de overgeslagen map apart af.
				continue;
			}
		}
		return ['perMap' => (object)$uit, 'grenzen' => (object)$grenzen];
	}

	/**
	 * Mail bladert strikt vóór of na de tijdcursor, die in seconden telt.
	 * Lees één kandidaat extra om te zien of een groep met gelijke tijden
	 * over twee pagina's valt. Alleen dan is een tweede sleutel nodig.
	 *
	 * @return array{list<Message>, ?int}
	 */
	private function zoekPagina(string $uid, Mailbox $map, SearchQuery $basis, SearchQuery $volgende,
		string $sortering, ?array $uids, int $limiet, ?int $grensId): array {
		$rijen = [];
		$cursor = $volgende->getCursor();
		if ($grensId !== null && $cursor !== null) {
			[$rijen, $grens] = $this->opSeconde($uid, $map, $basis, $sortering, $uids, $cursor, $limiet, $grensId);
			if (count($rijen) === $limiet) {
				return [$rijen, $grens];
			}
		}
		$nodig = $limiet - count($rijen);
		$ids = $this->dienst(MessageMapper::class)->findIdsByQuery($map, $volgende, $sortering, $nodig + 1, $uids);
		// Mail past de limiet per 1000 IMAP-UID's toe. Beperk eerst de
		// nummers, anders laden we bij een veelvoorkomende tekst ook adressen,
		// labels en voorbeelden van duizenden berichten buiten deze pagina.
		if (count($ids) > $nodig + 1) {
			$ids = $this->beperkKandidaten($map, $ids, $sortering, $nodig + 1);
		}
		$deel = $this->berichten($uid, $map, $ids);
		$richting = $sortering === IMailSearch::ORDER_OLDEST_FIRST ? 1 : -1;
		usort($deel, static fn (Message $a, Message $b): int => $richting * (
			($a->getSentAt() <=> $b->getSentAt()) ?: ($a->getId() <=> $b->getId())
		));
		if (!isset($deel[$nodig]) || $deel[$nodig - 1]->getSentAt() !== $deel[$nodig]->getSentAt()) {
			return [array_merge($rijen, array_slice($deel, 0, $nodig)), null];
		}
		$tijd = $deel[$nodig]->getSentAt();
		$begin = $nodig - 1;
		while ($begin > 0 && $deel[$begin - 1]->getSentAt() === $tijd) {
			$begin--;
		}
		[$rand, $grens] = $this->opSeconde($uid, $map, $basis, $sortering, $uids, $tijd, $nodig - $begin, null);
		return [array_merge($rijen, array_slice($deel, 0, $begin), $rand), $grens];
	}

	/**
	 * Houd per blok alleen de eerste nummers over, inclusief één extra
	 * voor de controle op gelijke tijden. Elk nummer komt uit dezelfde,
	 * voor de ingelogde gebruiker gecontroleerde Mail-zoekopdracht.
	 *
	 * @param list<int> $ids
	 * @return list<int>
	 */
	private function beperkKandidaten(Mailbox $map, array $ids, string $sortering, int $limiet): array {
		$kop = [];
		foreach (array_chunk($ids, 500) as $blok) {
			$q = $this->db->getQueryBuilder();
			$q->select('id')->from('mail_messages')
				->where($q->expr()->eq('mailbox_id', $q->createNamedParameter($map->getId(), IQueryBuilder::PARAM_INT)))
				->andWhere($q->expr()->in('id', $q->createNamedParameter(array_merge($kop, $blok), IQueryBuilder::PARAM_INT_ARRAY)))
				->orderBy('sent_at', $sortering)
				->addOrderBy('id', $sortering)
				->setMaxResults($limiet);
			$kop = array_map('intval', $this->kolom($q));
		}
		return $kop;
	}

	/**
	 * Dezelfde map, selectie en IMAP-treffers, beperkt tot de grensseconde.
	 * Sorteer eerst alleen de nummers, haal hooguit één pagina details op.
	 *
	 * @return array{list<Message>, ?int}
	 */
	private function opSeconde(string $uid, Mailbox $map, SearchQuery $basis, string $sortering,
		?array $uids, int $tijd, int $limiet, ?int $naId): array {
		if ($tijd < 1 || ($basis->getStart() && (int)$basis->getStart() > $tijd)
			|| ($basis->getEnd() && (int)$basis->getEnd() < $tijd)) {
			return [[], null];
		}
		$exact = clone $basis;
		$exact->setStart((string)$tijd);
		$exact->setEnd((string)$tijd);
		$ids = $this->dienst(MessageMapper::class)->findIdsByQuery($map, $exact, $sortering, null, $uids);
		$oplopend = $sortering === IMailSearch::ORDER_OLDEST_FIRST;
		if ($naId !== null) {
			$ids = array_filter($ids, static fn (int $id): bool => $oplopend ? $id > $naId : $id < $naId);
		}
		if ($oplopend) {
			sort($ids, SORT_NUMERIC);
		} else {
			rsort($ids, SORT_NUMERIC);
		}
		$rijen = $this->berichten($uid, $map, array_slice($ids, 0, $limiet));
		usort($rijen, static fn (Message $a, Message $b): int => ($oplopend ? 1 : -1) * ($a->getId() <=> $b->getId()));
		$grens = count($ids) > $limiet && count($rijen) === $limiet ? $rijen[$limiet - 1]->getId() : null;
		return [$rijen, $grens];
	}
}
