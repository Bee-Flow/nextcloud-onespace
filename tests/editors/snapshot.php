<?php

declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later

use OCA\OneSpace\AppInfo\Application;
use OCA\OneSpace\Service\Editors\DocumentStorage;
use OCP\Files\IRootFolder;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Server;

if (PHP_SAPI !== 'cli' || getenv('ONESPACE_ISOLATED_TEST') !== '1') {
    exit(1);
}
require '/var/www/html/lib/base.php';
// Nextcloud's exception handler can log an error and return a successful CLI status.
set_exception_handler(static function (Throwable $error): never {
    fwrite(STDERR, $error . "\n");
    exit(1);
});

$user = Server::get(IUserManager::class)->get('designer');
Server::get(IUserSession::class)->setUser($user);
$folder = Server::get(IRootFolder::class)->getUserFolder($user->getUID());
$storage = (new Application())->getContainer()->get(DocumentStorage::class);
$original = '{"version":1,"items":[{"id":"a","type":"note","text":"first","x":0,"y":0,"w":50,"h":50,'
    . '"color":"#ffffff","fontSize":14,"bold":false,"locked":false,"votes":{},"z":0}]}';
$updated = str_replace('first', 'other', $original);
$file = $folder->newFile('snapshot-' . bin2hex(random_bytes(6)) . '.osboard', $original);
try {
    // Keep the metadata identical to model an external write on coarse timestamp storage.
    $meta = ['etag' => $file->getEtag(), 'bytes' => $file->getSize()];
    $first = $storage->snapshot($file, $meta, '', true);
    $file->putContent($updated);
    $second = $storage->snapshot($file, $meta, $first['revision'], true, true);
    if ($first['revision'] !== hash('sha256', $original) || $second['revision'] !== hash('sha256', $updated)
        || ($second['content'] ?? null) !== $updated || isset($second['changes'])) {
        throw new RuntimeException('An external edit with the same ETag must return the new snapshot immediately.');
    }
    $idle = $storage->snapshot($file, $meta, $second['revision'], true, true);
    if ($idle !== $meta + ['revision' => $second['revision']]) {
        throw new RuntimeException('An unchanged document must not send its contents again.');
    }
    $file->putContent($original);
    if ($storage->snapshot($file, $meta, '', false) !== $meta + ['revision' => $first['revision']]) {
        throw new RuntimeException('Metadata-only reads must report the actual revision without sending content.');
    }
    echo "OK editor snapshots with unchanged ID, ETag and size\n";
} finally {
    $file->delete();
}
