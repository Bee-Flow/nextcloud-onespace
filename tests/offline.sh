#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# No accounts, external APIs, running Nextcloud or model are used here.
set -euo pipefail
cd "$(dirname "$0")/.."
node --test tests/unit/*.mjs
for suite in i18n workspace-url workspace-ux mail-reader bookings-calendar planner-ui-offline diagrams-ui whiteboard photo-ui-offline; do
  echo "Testing $suite"
  node "tests/$suite.mjs"
done
