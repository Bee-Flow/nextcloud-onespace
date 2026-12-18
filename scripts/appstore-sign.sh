#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# The official Nextcloud CLI signs a copy in an offline, disposable instance.
set -euo pipefail
umask 077
key=${NC_APP_SIGNING_KEY:-}
unset NC_APP_SIGNING_KEY
cd "${STORE:?Set the release staging directory}"
image='nextcloud@sha256:8b59ac6b521409e84ae084429f1cc9e4b381aa39d836ac38f7a03e9fb913fd9f' # 35.0.3-apache
signed=onespace-signed.tar.gz

if [[ "$1" == check ]]; then
  docker pull "$image"
  docker run --rm --pull=never --network=none --entrypoint cat "$image" \
    /usr/src/nextcloud/resources/codesigning/root.crt > root.crt
  curl -fsS --proto '=https' --max-time 30 --retry 2 -o root.crl \
    https://raw.githubusercontent.com/nextcloud/server/master/resources/codesigning/root.crl
  openssl verify -crl_check -CAfile root.crt -CRLfile root.crl onespace.crt
  test "$(openssl x509 -in onespace.crt -noout -subject -nameopt RFC2253)" = 'subject=CN=onespace'
  openssl x509 -in onespace.crt -noout -pubkey > public.key
  exit 0
fi

[[ "$1" == sign && -n "$key" ]] || { echo 'Set NC_APP_SIGNING_KEY in release.' >&2; exit 1; }
if ! printf '%s\n' "$key" | openssl pkey -passin pass: -pubout 2>/dev/null | cmp -s public.key -; then
  echo 'NC_APP_SIGNING_KEY does not match the OneSpace certificate.' >&2
  exit 1
fi

# Never mount the repository, a key file or the Docker socket. No app is enabled.
run_occ() {
  local archive=$1 action=$2
  chmod 644 "$archive" onespace.crt
  docker run --rm --pull=never --network=none --memory=768m -i --user www-data \
    -e NEXTCLOUD_UPDATE=1 -e SQLITE_DATABASE=nc -e NEXTCLOUD_ADMIN_USER=signer \
    -e NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 24)" \
    -v "$PWD/$archive:/package.tar.gz:ro" -v "$PWD/onespace.crt:/public.crt:ro" \
    "$image" bash -euo pipefail -c '
      mkdir /tmp/stage
      tar --no-same-owner -xzf /package.tar.gz -C /tmp/stage
      app=/tmp/stage/onespace
      file=$app/appinfo/signature.json
      if [[ "$1" == create ]]; then
        test ! -e "$file"
        php occ integrity:sign-app --no-interaction --privateKey=php://stdin --certificate=/public.crt --path="$app"
      fi
      test -s "$file"
      php occ integrity:check-app --path="$app" onespace
      if [[ "$1" == create ]]; then
        printf "MANIFEST "
        base64 -w0 "$file"
        echo
      fi
    ' -- "$action"
}

if [[ ! -e "$signed" ]]; then
  mkdir stage
  tar --no-same-owner -xzf onespace.tar.gz -C stage
  printf '%s\n' "$key" | run_occ onespace.tar.gz create | awk '/^MANIFEST / {print $2}' \
    | base64 -d > stage/onespace/appinfo/signature.json
  test -s stage/onespace/appinfo/signature.json
  chmod 644 stage/onespace/appinfo/signature.json
  (cd stage && LC_ALL=C tar --sort=name --mtime='@0' --owner=0 --group=0 --numeric-owner \
    --mode='u=rwX,go=rX' -cf - onespace/*) | gzip -n > "$signed"
fi

# Verify even on a retry. The App Store validates the exact compressed bytes.
run_occ "$signed" verify </dev/null
printf '%s\n' "$key" | openssl dgst -sha512 -sign /dev/stdin -out archive.sig "$signed"
unset key
openssl dgst -sha512 -verify public.key -signature archive.sig "$signed"
openssl base64 -A -in archive.sig -out "$signed.sig"
sha256sum "$signed" > "$signed.sha256"
echo "signed_hash=$(sha256sum "$signed" | cut -d' ' -f1)" >> "$GITHUB_OUTPUT"
