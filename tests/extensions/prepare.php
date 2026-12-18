<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);

if (PHP_SAPI !== 'cli' || __DIR__ !== '/fixtures' || !is_file('config/zzz-extensions.config.php')) {
    exit(1);
}
$folder = 'custom_apps/onespace/lib/Service/Extensions/';
$pair = sodium_crypto_sign_keypair();
$public = base64_encode(sodium_crypto_sign_publickey($pair));
$secret = sodium_crypto_sign_secretkey($pair);
$id = 'onespace_beeflow';
copy('/fixtures/FixtureClient.php', $folder . 'FixtureClient.php');
$feed = $folder . 'ReleaseFeed.php';
$source = str_replace('use OCP\Http\Client\IClientService;', '', file_get_contents($feed));
file_put_contents($feed, str_replace('IClientService $clients', 'FixtureClient $clients', $source));
$catalog = $folder . 'Catalog.php';
file_put_contents($catalog, preg_replace("/'ed25519' => '[^']+'/", "'ed25519' => '$public'", file_get_contents($catalog)));
$files = [
    'LICENSE' => 'Test only',
    'appinfo/info.xml' => '<info><id>onespace_beeflow</id><name>Test panel</name><version>1.2.0</version>'
        . '<namespace>OneSpaceBeeFlow</namespace><licence>AGPL-3.0-or-later</licence>'
        . '<dependencies><nextcloud min-version="35" max-version="35"/></dependencies></info>',
    'css/integrations.css' => '/* Test fixture */',
    'js/assistant.js' => 'export const apiVersion = 1',
    'lib/AppInfo/Application.php' => '<?php namespace OCA\OneSpaceBeeFlow\AppInfo; class Application extends \OCP\AppFramework\App { public function __construct() {parent::__construct("onespace_beeflow");} }',
    'lib/Listener/RegisterPanelListener.php' => '<?php // test fixture',
];
if (is_file('/provider.zip')) {
    $package = new ZipArchive();
    if ($package->open('/provider.zip') !== true) {
        throw new RuntimeException('Invalid provider fixture');
    }
    $files = [];
    for ($i = 0; $i < $package->numFiles; $i++) {
        $files[substr($package->getNameIndex($i), strlen($id) + 1)] = $package->getFromIndex($i);
    }
    $package->close();
}
file_put_contents('/tmp/fixture-version', '1.2.0');
foreach (['1.2.0', '1.2.1', '1.2.2', '1.2.3', '1.3.0', '1.4.0', '1.5.0', '1.6.0', '1.7.0', '1.9.0'] as $version) {
    $file = '/tmp/' . $version . '.zip';
    $zip = new ZipArchive();
    $zip->open($file, ZipArchive::CREATE | ZipArchive::OVERWRITE);
    $entries = $files;
    $entries['appinfo/info.xml'] = preg_replace('~<version>[^<]+</version>~', '<version>' . $version . '</version>', $files['appinfo/info.xml']);
    if ($version === '1.4.0') $entries['../extra.txt'] = 'Not a valid path';
    if ($version === '1.5.0') $entries['appinfo/info.xml'] = str_replace('onespace_beeflow', 'other', $entries['appinfo/info.xml']);
    if ($version === '1.6.0') $entries['appinfo/info.xml'] = str_replace('min-version="35"', 'min-version="36"', $entries['appinfo/info.xml']);
    if ($version === '1.9.0') $entries['appinfo/info.xml'] = str_replace('</dependencies>', '<php min-version="99"/></dependencies>', $entries['appinfo/info.xml']);
    foreach ($entries as $name => $contents) {
        $zip->addFromString("$id/$name", $contents);
        $mode = $version === '1.7.0' && $name === 'LICENSE' ? 0120777 : 0100644;
        $zip->setExternalAttributesName("$id/$name", ZipArchive::OPSYS_UNIX, $mode << 16);
    }
    $zip->close();
    $signature = sodium_crypto_sign_detached("OneSpace extension v1\n$id\n$version\n" . file_get_contents($file), $secret);
    file_put_contents($file . '.sig', base64_encode($signature));
    if ($version === '1.3.0') file_put_contents($file, 'modified', FILE_APPEND);
}
sodium_memzero($secret);
sodium_memzero($pair);
