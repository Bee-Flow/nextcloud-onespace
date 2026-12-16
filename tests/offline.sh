#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# No accounts, external APIs, running Nextcloud or model are used here.
set -euo pipefail
cd "$(dirname "$0")/.."
node --test tests/planner-pages.mjs tests/bookings-model.mjs tests/ical.mjs tests/preparation.mjs tests/workspace-panel.mjs
for suite in i18n workspace-url workspace-ux bookings-calendar planner-ui-offline; do
  echo "Testing $suite"
  node "tests/$suite.mjs"
done
