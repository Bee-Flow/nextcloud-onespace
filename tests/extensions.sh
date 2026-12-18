#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Exercise the packaged app in a throwaway Nextcloud. No App Store or live API calls.
set -euo pipefail
cd "$(dirname "$0")/.."
sha256sum --check onespace.tar.gz.sha256
OC_PASS=$(openssl rand -hex 18)
export OC_PASS NEXTCLOUD_ADMIN_PASSWORD="$OC_PASS"
args=()
if [[ -n ${ONESPACE_EXTENSION_ZIP:-} ]]; then
    args+=(--mount "type=bind,src=$(realpath "$ONESPACE_EXTENSION_ZIP"),dst=/provider.zip,readonly")
fi
box=$(docker run --detach --publish 127.0.0.1::80 \
    --mount "type=bind,src=$PWD/tests/extensions,dst=/fixtures,readonly" "${args[@]}" \
    -e SQLITE_DATABASE=nc -e NEXTCLOUD_ADMIN_USER=test-admin -e NEXTCLOUD_ADMIN_PASSWORD \
    -e NEXTCLOUD_TRUSTED_DOMAINS=127.0.0.1 nextcloud:35.0.3-apache)
trap 'docker rm --force --volumes "$box" >/dev/null' EXIT
NC_TEST_PORT=$(docker port "$box" 80/tcp | cut -d: -f2)
export NC_TEST_PORT
for i in {1..90}; do
    if curl --silent --fail --max-time 3 "http://127.0.0.1:$NC_TEST_PORT/status.php" | grep -q '"installed":true'; then
        break
    fi
    if [[ $i = 90 ]]; then echo "Nextcloud did not start"; exit 1; fi
    sleep 1
done
runner=(docker exec -i --user www-data "$box")
"${runner[@]}" tar -xzf - --no-same-owner -C custom_apps < onespace.tar.gz
"${runner[@]}" sh -e <<'SH'
cat > config/zzz-extensions.config.php <<'PHP'
<?php
$CONFIG = [
    'appstoreenabled' => false,
    'updatechecker' => false,
    'default_language' => 'en',
    'default_locale' => 'en_US',
    // The test changes an app setting through occ in another process. Avoid CLI and web APCu caches diverging.
    'memcache.local' => '',
];
PHP
php occ app:disable firstrunwizard
php occ group:add pilot
OC_PASS="$NEXTCLOUD_ADMIN_PASSWORD" php occ user:add --password-from-env member
php occ group:adduser pilot member
php /fixtures/prepare.php
php occ app:enable onespace
SH
node tests/extensions/browser.mjs "$box"
