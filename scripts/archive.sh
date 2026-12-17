#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# The publish check can reproduce the tarball from the committed app without npm.
set -euo pipefail
cd "$(dirname "$0")/.."
app=onespace
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
tar --sort=name --mtime='@0' --owner=0 --group=0 --numeric-owner --mode='u=rwX,go=rX' -cf - \
  "$app"/{appinfo,css,fonts,img,js,lib,licenses,templates,translations,LICENSE,README.md} | gzip -n > "$tmp/$app.tar.gz"
(cd "$tmp" && sha256sum "$app.tar.gz" > "$app.tar.gz.sha256")
mv "$tmp/$app.tar.gz" "$tmp/$app.tar.gz.sha256" .
sha256sum -c "$app.tar.gz.sha256"
