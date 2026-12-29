#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Disposable Nextcloud with shared cache and native database concurrency.
# The editor tests never point to a personal instance or a production service.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
network="onespace-editors-$(openssl rand -hex 8)"
db=''
cache=''
box=''
cleanup() {
    local id
    for id in "$box" "$cache" "$db"; do
        if [[ -n "$id" ]]; then docker container rm --force --volumes "$id" > /dev/null; fi
    done
    docker network rm "$network" >/dev/null
}
subnet=()
if [[ -n "${EDITOR_TEST_SUBNET:-}" ]]; then subnet=(--subnet "$EDITOR_TEST_SUBNET"); fi
docker network create "${subnet[@]}" "$network" >/dev/null
trap cleanup EXIT
export POSTGRES_PASSWORD OC_PASS NC_TEST_PORT
POSTGRES_PASSWORD="$(openssl rand -hex 24)"
OC_PASS="$(openssl rand -hex 20)"
db="$(docker run --detach --network "$network" --network-alias database \
    -e POSTGRES_USER=workspace -e POSTGRES_DB=workspace -e POSTGRES_PASSWORD postgres:16)"
cache="$(docker run --detach --network "$network" --network-alias cache redis:7.4.11-alpine)"
for i in {1..30}; do
    if docker exec "$db" pg_isready -q -h 127.0.0.1 -U workspace; then break; fi
    sleep 1
done
box="$(docker run --detach --network "$network" --publish 127.0.0.1::80 \
    --volume "$PWD/onespace:/var/www/html/custom_apps/onespace:ro" \
    --volume "$PWD/tests/editors/snapshot.php:/snapshot.php:ro" \
    -e NEXTCLOUD_ADMIN_USER=operator -e NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 20)" \
    -e NEXTCLOUD_TRUSTED_DOMAINS="127.0.0.1 localhost" -e REDIS_HOST=cache \
    -e POSTGRES_HOST=database -e POSTGRES_DB=workspace -e POSTGRES_USER=workspace \
    -e POSTGRES_PASSWORD nextcloud:35.0.3-apache)"
unset POSTGRES_PASSWORD
NC_TEST_PORT="$(docker port "$box" 80/tcp | cut -d: -f2)"
for i in {1..150}; do
    if curl --silent --fail --max-time 3 "http://127.0.0.1:$NC_TEST_PORT/status.php" | grep -q '"installed":true'; then break; fi
    sleep 1
done
occ() { docker exec -u www-data "$box" php occ "$@"; }
occ status
docker exec "$box" chown www-data:www-data /var/www/html/custom_apps
occ app:disable firstrunwizard
occ config:system:set default_language --value=en
occ config:system:set memcache.distributed --value='\OC\Memcache\Redis'
occ group:add workspace-test
for user in designer analyst viewer guest; do
    docker exec -u www-data -e OC_PASS "$box" php occ user:add "$user" --password-from-env
    occ group:adduser workspace-test "$user"
done
occ app:enable onespace --groups=workspace-test
test "$(occ config:system:get dbtype)" = pgsql
test "$(occ config:system:get memcache.locking)" = '\OC\Memcache\Redis'
docker exec -u www-data -e ONESPACE_ISOLATED_TEST=1 "$box" php /snapshot.php
for suite in collaboration workshops storage transfer files multiuser sync-browser recovery history decisions launchers photos; do
    echo "Testing $suite on Nextcloud with PostgreSQL and Redis"
    node "tests/editors/$suite.mjs"
done
if docker exec "$box" grep -Eq '"app":"PHP".*(onespace/lib/(Service/Editors|Controller/EditorController))' data/nextcloud.log; then
    echo 'PHP warning during the editor test.' >&2
    exit 1
fi
