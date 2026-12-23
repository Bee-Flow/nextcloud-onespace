#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Fresh, disposable group-scoped Nextcloud instance on a random loopback port.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mkdir -p .test
export PLANNER_API_TESTDIR
PLANNER_API_TESTDIR="$(mktemp -d .test/isolated-planner.XXXXXXXX)"
box=''
cleanup() {
    if [[ -n "$box" ]]; then
        docker stop "$box" >/dev/null
        docker container rm --volumes "$box" >/dev/null
    fi
    for name in jamie-pass alice-pass robin-pass port; do
        if [[ -f "$PLANNER_API_TESTDIR/$name" ]]; then rm "$PLANNER_API_TESTDIR/$name"; fi
    done
    rmdir "$PLANNER_API_TESTDIR"
}
trap cleanup EXIT
box="$(docker run --detach --publish 127.0.0.1::80 \
    -v "$PWD/onespace:/var/www/html/custom_apps/onespace:ro" \
    -v "$PWD/tests/planner-youtrack.php:/planner-youtrack.php:ro" \
    -e NEXTCLOUD_ADMIN_USER=planner-admin -e NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 18)" \
    -e SQLITE_DATABASE=nc -e NEXTCLOUD_TRUSTED_DOMAINS="127.0.0.1 localhost" \
    nextcloud:35.0.3-apache)"
port="$(docker port "$box" 80/tcp | cut -d: -f2)"
echo "$port" > "$PLANNER_API_TESTDIR/port"
for i in {1..120}; do
    if curl -sf "http://127.0.0.1:$port/status.php" | grep -q '"installed":true'; then break; fi
    sleep 1
done
occ() { docker exec -u www-data "$box" php occ "$@"; }
occ status
docker exec "$box" chown www-data:www-data /var/www/html/custom_apps
occ config:system:set default_language --value=en
occ group:add workspace-test
for user in jamie alice robin; do
    openssl rand -hex 18 > "$PLANNER_API_TESTDIR/$user-pass"
    docker exec -u www-data -e OC_PASS="$(cat "$PLANNER_API_TESTDIR/$user-pass")" \
        "$box" php occ user:add "$user" --password-from-env
    if [[ "$user" != "robin" ]]; then occ group:adduser workspace-test "$user"; fi
done
occ app:enable onespace --groups=workspace-test
docker exec -u www-data "$box" php /planner-youtrack.php
node tests/planner-api.mjs
if docker exec "$box" grep -q '"app":"PHP".*/planner/' data/nextcloud.log; then
    echo 'PHP warning during the Planner test.' >&2
    exit 1
fi
