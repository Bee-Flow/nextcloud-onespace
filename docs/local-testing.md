[OneSpace](../README.md) / [Installation](installation.md)

# Test OneSpace locally with Docker

Use an [existing instance](#use-an-existing-local-instance) to test with your usual apps and accounts. To try a new build without changing that instance, use the temporary installation below.

## Prepare a package

Use a local Docker Engine on Linux, Bash, curl, OpenSSL and GNU coreutils. If you normally use Fish, type `bash` first. Start in the OneSpace repository root.

- **Published version** — put `onespace.tar.gz` and `onespace.tar.gz.sha256` from the [same GitHub release](https://github.com/Bee-Flow/nextcloud-onespace/releases/latest) in an empty directory and run the next section there.
- **Current source** — with Node.js 24, npm, Python 3, GNU tar and gzip installed, run the following in a dedicated checkout. This replaces `node_modules` and rebuilds the compiled app files. An existing archive may predate your edits.

```bash
npm ci
npm run package
```

## Start a temporary Nextcloud

Paste this entire block into an interactive Bash terminal. Docker picks a free loopback port and creates a fresh Nextcloud 35 instance with SQLite. The test account is an administrator. Keep the printed password private and use sample data only.

```bash
(
  set -eu
  sha256sum --check onespace.tar.gz.sha256
  export NEXTCLOUD_ADMIN_PASSWORD="$(openssl rand -hex 16)"
  box=$(docker run -d --cpus=2 -p 127.0.0.1::80 \
    -e SQLITE_DATABASE=nc -e NEXTCLOUD_ADMIN_USER=test-admin \
    -e NEXTCLOUD_ADMIN_PASSWORD -e NEXTCLOUD_TRUSTED_DOMAINS=127.0.0.1 \
    nextcloud:35.0.3-apache)
  trap 'docker rm -fv "$box" >/dev/null' EXIT
  url="http://$(docker port "$box" 80/tcp)"
  wait_for_nextcloud() {
    for i in {1..120}; do
      if curl -fs --max-time 3 "$url/status.php" | grep -q '"installed":true'; then return 0; fi
      sleep 1
    done
    echo "Nextcloud did not start in time." >&2
    return 1
  }
  wait_for_nextcloud
  occ() { docker exec -u www-data "$box" php occ "$@"; }
  occ status --exit-code
  occ config:system:set appstoreenabled --type=boolean --value=false
  occ app:disable firstrunwizard
  docker exec -i -u www-data "$box" tar xzf - --no-same-owner \
    -C /var/www/html/custom_apps < onespace.tar.gz
  occ app:enable onespace
  docker restart "$box" >/dev/null
  url="http://$(docker port "$box" 80/tcp)"
  wait_for_nextcloud
  occ config:app:get onespace installed_version
  printf 'Sign in at %s/login\nUser: test-admin\nPassword: %s\n' "$url" "$NEXTCLOUD_ADMIN_PASSWORD"
  read -r -p "Press Enter to delete this test instance and its data. " reply
)
```

1. Leave the terminal open. Open the printed login URL in a private browser window to avoid reusing cookies from another local instance.
2. Sign in with the printed credentials. Choose **OneSpace** from the app menu or replace `/login` with `/apps/onespace/` after signing in.
3. Check Home, open Files and create a sample task in **Planner → My tasks**. Reload and check that the task is still there. This instance has no Bee Flow connector or personal accounts.
4. To finish, press **Enter** at the terminal prompt. The exit handler removes the temporary container and its anonymous volumes, including all test data. The package stays on disk. Repeat with a new package to test another build.

## Use an existing local instance

For a server on port 8081, sign in at [localhost:8081](http://localhost:8081/) and open [OneSpace](http://localhost:8081/apps/onespace/). Building a new archive doesn't update the running server.

To identify your installation, run `docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'`. The published port can belong to a reverse proxy. Choose the **Nextcloud web container** running PHP. For the official Nextcloud image, these checks are read-only.

```bash
(
  set -eu
  read -r -p "Nextcloud web container name: " box
  occ() { docker exec -u www-data "$box" php occ "$@"; }
  occ status
  occ app:getpath onespace
  occ config:app:get onespace installed_version
  occ config:app:get onespace enabled
)
```

If OneSpace is absent, follow [Fresh installation](installation.md#fresh-installation). In the official Docker image the default root is `/var/www/html`. For an installed copy, follow [Upgrade an existing installation](installation.md#upgrade-an-existing-installation) only when you intend to change the server. Keep the current group settings and check that the web and background workers use the same persistent app storage. Never unpack a new archive over the active directory.

To test the optional assistant, check [Bee Flow requirements](bee-flow.md#what-you-need) and [extension setup](extensions.md#install-bee-flow-from-onespace) separately. Updating OneSpace leaves the extension in place.
