#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# No accounts, external APIs, running Nextcloud or model are used here.
set -euo pipefail
cd "$(dirname "$0")/.."
node --test tests/unit/*.mjs
npm run test:mail
for suite in mail-version smart-ui sync-coordinator; do
  echo "Testing mail/$suite"
  node "mail/e2e/$suite.mjs"
done
suites=(
  i18n workspace-url workspace-ux mail-reader files-recommendations settings-ui
  bookings-calendar bookings-public
  planner-ui-offline youtrack-selection extensions-ui-offline
  editor-library diagrams-ui whiteboard photo-ui-offline
)
for suite in "${suites[@]}"; do
  echo "Testing $suite"
  node "tests/$suite.mjs"
done
