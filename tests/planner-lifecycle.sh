#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Isolated CLI only. Optionally supply the actual 2.4.5 onespace directory.
set -euo pipefail
cd "$(dirname "$0")/.."
legacy=()
if (( $# )); then
    grep -q '<version>2.4.5</version>' "$1/appinfo/info.xml"
    legacy=(-v "$(realpath "$1"):/legacy:ro")
fi
docker run --rm --pull=never --network=none --cpus=1 --memory=384m --memory-swap=384m --user www-data \
    -v "$PWD/tests/planner-cleanup.php:/cleanup.php:ro" \
    -v "$PWD/onespace:/candidate:ro" -v "$PWD/tests/planner-lifecycle.php:/lifecycle.php:ro" "${legacy[@]}" \
    -e NEXTCLOUD_UPDATE=1 -e SQLITE_DATABASE=nc -e NEXTCLOUD_ADMIN_USER=planner-admin \
    -e NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 18)" -e PLANNER_ISOLATED_TEST=1 \
    nextcloud:35.0.3-apache bash -euo pipefail -c '
    account() { OC_PASS="$(openssl rand -hex 18)" php occ user:add "$1" --password-from-env --group=pilot; }
    if [[ -d /legacy ]]; then
        cp -R /legacy custom_apps/onespace
    else
        # Reconstruct the old schema in the disposable container.
        cp -R /candidate custom_apps/onespace
        rm custom_apps/onespace/lib/Migration/Version20500Date20261215183000.php
        sed -i "s|<version>.*</version>|<version>2.4.5</version>|" custom_apps/onespace/appinfo/info.xml
    fi
    php occ db:add-missing-indices
    php occ group:add pilot
    account keeper
    account former
    account peer
    php occ group:add former
    php occ group:adduser former former
    php occ group:adduser former peer
    php occ app:enable --groups=pilot onespace
    php /lifecycle.php seed
    mv custom_apps/onespace /tmp/old-onespace
    cp -R /candidate custom_apps/onespace
    php occ upgrade --no-interaction
    php /cleanup.php
    php /lifecycle.php upgrade
    php occ user:delete former
    account former
    php occ group:adduser former former
    php /lifecycle.php user
    php occ group:delete former
    php occ group:add former
    php occ group:adduser former peer
    php /lifecycle.php group
    php occ user:delete former
    account former
    php /lifecycle.php repeat
'
