<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Controller;

use OCA\OneSpace\Mail\Service\Search\{Search,Metrics};
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\{NoAdminRequired,UserRateLimit};
use OCP\AppFramework\Http\DataResponse;
use OCP\IRequest;
use OCP\IUserSession;

final class MailSearchController extends Controller {
	public function __construct(IRequest $request,private IUserSession $session,private Search $search,private Metrics $metrics) {
		parent::__construct('onespace',$request);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 300, period: 60)]
	#[FrontpageRoute(verb: 'POST', url: '/mail/search')]
	public function index(string $query, array $folders, array $filters=[], string $sort='relevance',int $offset=0,string $timezone='UTC'): DataResponse {
		$headers = ['Cache-Control'=>'private, no-store'];
		try {
			$user = $this->session->getUser();
			if (!$user) {
				throw new \DomainException();
			}
			$data = $this->search->find($user->getUID(),$query,$folders,$filters,$sort,$offset,$timezone);
			return new DataResponse($data,200,$headers);
		} catch (\InvalidArgumentException) {
			return new DataResponse([],400,$headers);
		} catch (\DomainException) {
			return new DataResponse([],403,$headers);
		} catch (\Throwable) {
			$this->metrics->record('search_errors');
			return new DataResponse([],503,$headers);
		}
	}
}
