#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Exercise the actual install archives using a disposable NC35, without
# an App Store, network, published ports, shared accounts or live data.
set -euo pipefail
cd "$(dirname "$0")/.."
package=onespace
sha256sum -c "$package.tar.gz.sha256"
docker run --rm --pull=never --network=none --cpus=1 --memory=512m --memory-swap=512m --user www-data \
  -v "$PWD/$package.tar.gz:/package.tar.gz:ro" \
  -e NEXTCLOUD_UPDATE=1 -e SQLITE_DATABASE=nc -e NEXTCLOUD_ADMIN_USER=test-admin \
  -e NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 18)" -e PROFILE="$package" \
  nextcloud:35.0.3-apache bash -euo pipefail -c '
  tar -xzf /package.tar.gz --no-same-owner -C custom_apps
  cd custom_apps/onespace
  find lib -type f -name "*.php" -print0 | xargs -0 php -l >/dev/null
  test -s js/layout.js && test -s js/home.js
  cd ../..
  php occ app:enable onespace
  php occ status --exit-code
  php occ router:list onespace >/tmp/routes
  grep -q "/items/" /tmp/routes || { cat /tmp/routes; exit 1; }
  count="$(grep -Ec "/(editor|document|documents)/" /tmp/routes || :)"
  test "$count" = 0
  test ! -e custom_apps/onespace/js/assistant.js
  test ! -e custom_apps/onespace/css/integrations.css
  echo "OK $PROFILE NC35 · $count document routes"
'
