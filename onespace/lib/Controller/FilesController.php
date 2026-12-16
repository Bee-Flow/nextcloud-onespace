<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Controller;

use OCA\OneSpace\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\Files\Folder;
use OCP\Files\IRootFolder;
use OCP\Files\Node;
use OCP\Files\NotFoundException;
use OCP\Files\NotPermittedException;
use OCP\IPreview;
use OCP\IRequest;
use OCP\ITagManager;
use OCP\ITags;
use OCP\Share\IManager;
use OCP\Share\IShare;
use OCP\IUserSession;

final class FilesController extends Controller {
    public function __construct(
        IRequest $request,
        private IUserSession $session,
        private IRootFolder $root,
        private ITagManager $tags,
        private IPreview $preview,
        private IManager $shares,
    ) {
        parent::__construct(Application::ID, $request);
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/items/{view}')]
    public function items(string $view): DataResponse {
        $uid = $this->session->getUser()?->getUID();
        if ($uid === null) {
            return new DataResponse([], 401);
        }
        $home = $this->root->getUserFolder($uid);
        // Fetch one extra result to indicate when the full list is in Files.
        $nodes = match ($view) {
            'recent' => $home->getRecent(101),
            'favorites' => $home->searchByTag(ITags::TAG_FAVORITE, $uid),
            'shared' => $this->shared($uid, $home),
            default => null,
        };
        if ($nodes === null) {
            return new DataResponse([], 404);
        }
        $items = [];
        foreach ($nodes as $node) {
            try {
                $item = $this->format($home, $node);
                if ($item !== null) {
                    $items[] = $item;
                }
            } catch (NotFoundException|NotPermittedException) {
                // A share may have disappeared while loading the overview.
            }
            if (count($items) > 100) {
                break;
            }
        }
        $byId = $this->tags->load('files')->getTagsForObjects(array_column($items, 'id'));
        foreach ($items as $index => $item) {
            $items[$index]['favorite'] = in_array(ITags::TAG_FAVORITE, $byId[$item['id']] ?? [], true);
        }
        return new DataResponse(['items' => array_slice($items, 0, 100), 'more' => count($items) > 100],
            200, ['Cache-Control' => 'private, no-store']);
    }

    /** @return \Generator<int, Node> */
    private function shared(string $uid, Folder $home): \Generator {
        $seen = [];
        foreach ([IShare::TYPE_USER, IShare::TYPE_GROUP, IShare::TYPE_CIRCLE, IShare::TYPE_ROOM] as $type) {
            foreach ($this->shares->getSharedWith($uid, $type, null, 101) as $share) {
                if ($share->getStatus() !== IShare::STATUS_ACCEPTED) {
                    continue;
                }
                // Resolve in the recipient's tree. Never expose a sender's private path.
                try {
                    $id = $share->getNodeId();
                    if (!isset($seen[$id]) && ($node = $home->getFirstNodeById($id))) {
                        $seen[$id] = true;
                        yield $node;
                    }
                } catch (NotFoundException|NotPermittedException) {
                    continue;
                }
            }
        }
    }

    private function format(Folder $home, Node $node): ?array {
        $path = $home->getRelativePath($node->getPath());
        if (!$path || !$node->isReadable() || preg_match('~(^|/)\.~', $path)) {
            return null;
        }
        return [
            'id' => $node->getId(),
            'name' => $node->getName(),
            'path' => $path,
            'folder' => $node instanceof Folder,
            'mtime' => $node->getMTime(),
            'size' => $node->getSize(),
            'etag' => $node->getEtag(),
            'preview' => !$node instanceof Folder && $this->preview->isAvailable($node),
        ];
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'PUT', url: '/favorite/{id}')]
    public function favorite(int $id, bool $enabled): DataResponse {
        $uid = $this->session->getUser()?->getUID();
        if ($uid === null) {
            return new DataResponse([], 401);
        }
        $home = $this->root->getUserFolder($uid);
        $node = $home->getFirstNodeById($id);
        if (!$node || !$node->isReadable() || !$home->isSubNode($node)) {
            return new DataResponse([], 404);
        }
        $tags = $this->tags->load('files');
        $current = in_array(ITags::TAG_FAVORITE, $tags->getTagsForObjects([$id])[$id] ?? [], true);
        if ($enabled === $current) {
            return new DataResponse(['favorite' => $current]);
        }
        if ($enabled) {
            $tags->addToFavorites($id);
        } else {
            $tags->removeFromFavorites($id);
        }
        $saved = in_array(ITags::TAG_FAVORITE, $tags->getTagsForObjects([$id])[$id] ?? [], true);
        return new DataResponse(['favorite' => $saved], $saved === $enabled ? 200 : 409);
    }
}
