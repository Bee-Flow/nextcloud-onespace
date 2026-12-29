<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Service\Search;

use OCP\{IConfig,IURLGenerator,IUser,IUserSession};
use OCP\Search\{IProvider,ISearchQuery,SearchResult,SearchResultEntry};

/** OneSpace Mail results for Nextcloud unified search. */
final class Provider implements IProvider {
	public function __construct(
		private Scope $scope,
		private Search $search,
		private IURLGenerator $urls,
		private IConfig $config,
		private IUserSession $session,
	) {}

	public function getId(): string {
		return 'onespace_mail';
	}

	public function getName(): string {
		return 'OneSpace Mail';
	}

	public function getOrder(string $route, array $routeParameters): ?int {
		$user = $this->session->getUser();
		return $user !== null && $this->enabledFor($user) ? 10 : null;
	}

	public function search(IUser $user, ISearchQuery $query): SearchResult {
		$entries = [];
		$term = trim($query->getTerm());
		if (!$this->enabledFor($user) || mb_strlen($term)<2) {
			return SearchResult::complete($this->getName(),[]);
		}
		try {
			$cursor = (string)$query->getCursor();
			$fuzzy = str_starts_with($cursor, 'f:');
			$offset = max(0, (int)($fuzzy ? substr($cursor, 2) : $cursor));
			$result = $this->search->find($user->getUID(), $term, null, ['fuzzy' => $fuzzy], 'relevance', $offset);
			$limit = min(40,max(1,$query->getLimit()));
			foreach (array_slice($result['items'],0,$limit) as $item) {
				$from = $item['from'][0] ?? [];
				$url = $this->urls->linkToRouteAbsolute('onespace.mailpage.index').'#/mail/message/'.(int)$item['databaseId'];
				$entries[] = new SearchResultEntry('', (string)$item['subject'], (string)(($from['label'] ?? '') ?: ($from['email'] ?? '')), $url, 'icon-mail');
			}
			if ($result['next'] !== null || count($result['items']) > $limit) {
				$next = (!empty($result['fuzzy']) ? 'f:' : '') . ($offset + $limit);
				return SearchResult::paginated($this->getName(), $entries, $next);
			}
		} catch (\Throwable) {
			return SearchResult::complete($this->getName(),[]);
		}
		return SearchResult::complete($this->getName(),$entries);
	}

	private function enabledFor(IUser $user): bool {
		return $this->config->getSystemValueBool('onespace.mail.search.unified', false)
			&& $this->scope->configured() && $this->scope->allowed($user->getUID());
	}
}
