#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Pinned Linux x64 tools, verified before use. Scan before installing dependencies.
set -euo pipefail
dir="$(mktemp -d)"
trap 'rm -rf -- "$dir"' EXIT
install_tool() {
  local name="$1" url="$2" digest="$3"
  curl --proto '=https' --proto-redir '=https' --fail --silent --show-error --location --retry 3 "$url" -o "$dir/$name.tgz"
  echo "$digest  $dir/$name.tgz" | sha256sum --check
  tar -xzf "$dir/$name.tgz" -C "$dir" "$name"
}
install_tool gitleaks https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz \
  551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
install_tool actionlint https://github.com/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_amd64.tar.gz \
  8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8
"$dir/gitleaks" dir --redact --no-banner .
"$dir/actionlint" .github/workflows/*.yml
