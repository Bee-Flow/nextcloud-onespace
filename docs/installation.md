[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Installing OneSpace on Nextcloud 35

For a local trial, [start a temporary Nextcloud with Docker or check an existing local installation](local-testing.md).

When OneSpace is available in your server's **Apps** menu, install it there. Nextcloud verifies the downloaded archive against its App Store signature. The technical app ID and the directory inside your Nextcloud apps path are both `onespace`.

For manual installation, [download the prebuilt app and its matching checksum](https://github.com/Bee-Flow/nextcloud-onespace/releases/latest). No source build is needed. The reproducible `onespace.tar.gz` build has no embedded signature. When a release also includes `onespace-signed.tar.gz`, it adds a file integrity manifest to the same app. Substitute that filename throughout the commands below and run `php occ integrity:check-app onespace` after installation. Use a test instance first.

| Repository path | Contents |
| --- | --- |
| [`onespace/`](../onespace/) | Complete app including PHP, templates, compiled scripts, styles, translations and licences. Install this directory. |
| [`src/`](../src/) | Frontend sources for rebuilding the app. |
| [`scripts/`](../scripts/) and [`tests/`](../tests/) | Packaging, translation checks and tests. Keep these outside the web root. |

## Fresh installation

Choose an existing Nextcloud group for the first users. The example uses `pilot`, a Nextcloud root at `/var/www/nextcloud` and the web user `www-data`. Adjust these values to match your installation. Run the commands from an empty directory outside the web root. The example pins a tested release so both downloads refer to the same version. GitHub release `v2026.12.28` appears as version `2026.1228.1` in Nextcloud. For a local test build, put its archive and matching checksum in that directory and skip the two download commands.

```sh
set -eu
nc=/var/www/nextcloud
group=pilot
sudo -u www-data php "$nc/occ" status --exit-code
sudo -u www-data php "$nc/occ" group:info "$group"
test -d "$nc/custom_apps"
test ! -e "$nc/custom_apps/onespace"
test ! -L "$nc/custom_apps/onespace"
release=https://github.com/Bee-Flow/nextcloud-onespace/releases/download/v2026.12.28
curl -fSLO "$release/onespace.tar.gz"
curl -fSLO "$release/onespace.tar.gz.sha256"
sha256sum --check onespace.tar.gz.sha256
tar -xzf onespace.tar.gz
sudo cp -R onespace "$nc/custom_apps/onespace"
sudo -u www-data php "$nc/occ" app:enable --groups="$group" onespace
sudo -u www-data php "$nc/occ" config:app:get onespace enabled
```

Use the app directory configured for your server if it differs from `custom_apps`. Match the file ownership and read permissions of your other manually installed apps. In a container deployment, use persistent app storage and run `occ` inside the Nextcloud container.

For development builds, download the **onespace-nextcloud-35** artifact from a successful [main branch check](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/check.yml?query=branch%3Amain). Unzip the artifact in a clean directory, run `sha256sum --check onespace.tar.gz.sha256` and extract `tar -xzf onespace.tar.gz` there. Use the resulting `onespace/` folder in the copy step above. The checksum verifies the download. GitHub retains artifacts for a limited time.

## Check access

1. Sign in as a group member and open **OneSpace** from the app menu. The route is `/apps/onespace/` relative to your Nextcloud base URL.
2. Open Files and an existing document, then return to Home. Check that the apps match the account's permissions.
3. In a separate session, check that a user outside the group has no OneSpace navigation or access to the workspace.
4. Open **Appearance** to choose a personal start page, shared app bar and preloading preferences.

## Optional extensions

On OneSpace 2.7 or later, open **Administration settings → OneSpace → Extensions** to [install Bee Flow from GitHub and select groups](extensions.md#install-bee-flow-from-onespace). OneSpace can run on its own. Each extension is managed separately from the OneSpace package.

## Editors and shared boards

OneSpace 2.8 bundles the editors. Users with Files access can start them under **All apps**. **Version history** requires Nextcloud's Versions app. Follow the [editor deployment checklist](editors.md#before-a-team-rollout) to test storage locking, a shared cache, write limits and recovery in your own setup.

## Upgrade an existing installation

The earlier 0.1.0 shortcut page installed directly from the repository root. The full workspace uses the nested `onespace/` directory. Keep the Git checkout outside the web root, including when upgrading an installation that used `git clone` inside `custom_apps`.

1. Back up the database, configuration, application code and data directory together. Include app data and any external object storage. Record the current version and the value of `php occ config:app:get onespace enabled`. Check the intended group scope before continuing.
2. Prepare the replacement app in a separate directory and check `appinfo/info.xml`. Arrange a maintenance window and ask users to save open work.
3. As the web user, run `php occ maintenance:mode --on`. Move the entire old app directory to a backup location outside the web root. Put the new `onespace/` directory in its place. Copying over old files can leave obsolete routes or scripts behind.
4. Run `php occ upgrade --no-interaction` as the web user. This command processes all pending Nextcloud upgrades. Check for unrelated pending upgrades before starting. On failure, review the error while maintenance mode remains on.
5. After a successful upgrade, run `php occ maintenance:mode --off` and `php occ status --exit-code`. Verify the app version, compare the group setting with the original value and repeat the access checks.

## Data and recovery

Planner creates `onespace_boards`, `onespace_access` and `onespace_retired` tables with your Nextcloud database prefix. Attachments live in the app data directory. A board export omits the file contents. Restore matching versions of the database, configuration, app code and storage when rolling back.

Planner records attachment cleanup in the same transaction that removes the references. After an outermost commit it attempts to delete the files immediately. For nested transactions, interrupted requests and storage failures, [Nextcloud background jobs](https://docs.nextcloud.com/server/latest/admin_manual/configuration_server/background_jobs_configuration.html) finish the work. Check that background jobs run regularly. The job uses a five-minute interval between runs. Actual timing depends on the server scheduler.

To check for files left by older failed deletions, run `php occ onespace:planner:check-attachments` as the web user. This reports counts per board without deleting files. It checks server-generated Planner filenames, keeps attachments on items in the trash and skips busy boards. Repeat the check after any active uploads finish.

Review the counts and verify that the database and storage are in sync before running `php occ onespace:planner:check-attachments --queue`. This schedules deletion of the unreferenced files. The worker checks current references again on the primary database before deletion. Run the read-only check again after background jobs have completed. Existing backup copies follow your backup retention policy.

Since 2.5.0, Planner records account and group removals reported by Nextcloud while the app is active. This protects against reusing an identifier that once had access. Review old permissions manually when deletions happened before the upgrade, outside Nextcloud or while OneSpace was disabled. Boards whose owner was removed are retained.

To disable OneSpace, restore the previous personal start page in **Appearance** if desired, then run `php occ app:disable onespace` as the web user. Reload the page. Planner data stays in place. CalDAV tasks and Calendar appointments remain with Nextcloud. Revoke active booking links in Calendar separately.

## Verify a build

Follow [Build and test](../README.md#build-and-test) from the repository root. These tests run against local fixtures or disposable containers.

| Command | Coverage |
| --- | --- |
| `npm run lint` | JavaScript and Vue formatting, code complexity, module boundaries, PHP class paths and source file sizes. |
| `npm run test:unit` | Fast Node.js tests for individual features and shared helpers. |
| `npm run package` | Translation catalogue, matching version numbers, compiled assets, archive and SHA-256 checksum. |
| `npm test` | Task dates, booking rules, workspace navigation, optional panels, keyboard operation and automated accessibility checks in sample layouts. |
| `npm run test:packages` | Archive contents, rejected symlinks, excluded files and Nextcloud installation in a container without networking. |
| `npm run test:groups` | Sign-in, group access, anonymous requests, a Files-to-task round trip in Chromium, restart and app deactivation. |
| `npm run test:extensions` | Admin permissions, signed test packages, rollback, access changes and removal in disposable Nextcloud. |
| `npm run test:editors` | A disposable Nextcloud, PostgreSQL and Redis. Checks changes with an unchanged ETag, DAV writes, permissions, concurrent edits, offline recovery, session changes, version history, voting, task drafts, Files launchers and browser reloads. |
| `npm run test:planner` | Multiple accounts, permissions, concurrent uploads, recovery from storage failures, rollback, attachment checks, migrations and reuse of deleted account and group identifiers on SQLite. |

Chromium is the default browser. Install other engines with `npx playwright install --with-deps firefox webkit`, then run `BROWSER=firefox npm test` or `BROWSER=webkit npm test`. The integration suites use Docker, Bash, curl and OpenSSL. Run them on a local Docker host where loopback ports and bind mounts point to the same machine.
