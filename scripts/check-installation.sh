#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Test only the distributable archive, including restart, group access and disable.
set -euo pipefail
cd "$(dirname "$0")/.."
sha256sum --check onespace.tar.gz.sha256
export NEXTCLOUD_ADMIN_PASSWORD OC_PASS NC_TEST_PORT
NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 24)"
OC_PASS="$(openssl rand -hex 24)"
box="$(docker run --detach --publish 127.0.0.1::80 -e SQLITE_DATABASE=nc \
  -e NEXTCLOUD_ADMIN_USER=test-admin -e NEXTCLOUD_ADMIN_PASSWORD \
  -e NEXTCLOUD_TRUSTED_DOMAINS=127.0.0.1 nextcloud:35.0.3-apache)"
trap 'docker rm -fv "$box" >/dev/null' EXIT
occ() { docker exec -u www-data "$box" php occ "$@"; }
wait_for_nextcloud() {
  NC_TEST_PORT="$(docker port "$box" 80/tcp | cut -d: -f2)"
  for i in {1..120}; do
    if curl --max-time 3 -sf "http://127.0.0.1:$NC_TEST_PORT/status.php" | grep -q '"installed":true'; then return; fi
    sleep 1
  done
  echo 'Nextcloud did not start' >&2
  exit 1
}
wait_for_nextcloud
occ status --exit-code
occ config:system:set appstoreenabled --type=boolean --value=false
occ app:disable firstrunwizard
docker exec -i -u www-data "$box" tar xzf - --no-same-owner -C /var/www/html/custom_apps < onespace.tar.gz
docker exec "$box" find custom_apps/onespace -name '*.php' -exec php -l '{}' ';'
for user in member outside; do
  docker exec -u www-data -e OC_PASS "$box" php occ user:add --password-from-env "$user"
done
occ app:enable onespace
occ router:list onespace | grep "/items/"
occ app:disable onespace
occ group:add pilot
occ group:adduser pilot member
occ app:enable --groups=pilot onespace
docker restart "$box" >/dev/null
wait_for_nextcloud
node tests/installation.mjs
occ app:disable onespace
docker restart "$box" >/dev/null
wait_for_nextcloud
node tests/installation.mjs --disabled
