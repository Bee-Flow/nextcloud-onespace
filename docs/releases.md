[OneSpace](../README.md) / [Installation](installation.md)

# OneSpace releases

A PRD build creates a tested archive in GitHub Actions. **Release OneSpace PRD** publishes the tag and GitHub release. [Nextcloud App Store publication](#publish-from-github) is a separate manual action. None of these workflows deploys the app to a running Nextcloud instance.

## Which workflow do I need?

Run each workflow from **Actions → Run workflow** on `main`. Wait for each run to succeed before continuing.

| Goal | Workflow | Input |
| --- | --- | --- |
| Test a OneSpace package | [Build OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/build-prd.yml) | No inputs. Save the **run ID** from the build summary. |
| Publish OneSpace on GitHub | [Release OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/release-prd.yml) | Set `build_run_id` to that run ID. Run `check`, review the summary, then run `publish` with the same ID. |
| Publish that release to Nextcloud | [Publish OneSpace to Nextcloud App Store](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/app-store.yml) | Set `version` to the latest stable **GitHub tag**, including the initial `v`. Run `check`, review the summary, then run `publish` with the same tag. |

**Bee Flow Assistant has a separate release cycle.** Its [OneSpace extension workflow](https://github.com/Bee-Flow/Bee-Flow/actions/workflows/onespace-extension.yml) lives in `Bee-Flow/Bee-Flow`. Leave `signature` empty for a test build. Follow the [extension signing and publication guide](https://github.com/Bee-Flow/Bee-Flow/blob/main/nextcloud-onespace-extension/README.md#publish-an-extension-release) to compare the ZIP, sign it locally and submit only the detached signature. The extension uses its own key and skips the App Store. Administrators [install or update it in OneSpace](extensions.md#install-bee-flow-from-onespace).

## Release numbers

Use the planned release date in Amsterdam. The first GitHub release of a day uses `vYYYY.MM.DD`. For another release on that date, append `.2`, then `.3` and so on. Each existing tag reserves its number. Retrying a build before publication keeps the same number.

The [Nextcloud App Store](https://nextcloudappstore.readthedocs.io/en/latest/developer.html) and npm require a three-part stable version. Use the year, the month multiplied by 100 plus the day, and the daily release number starting at 1. Omit leading zeroes in these three numbers. The release workflow derives the GitHub tag from this app version and checks it against existing releases.

| Release | GitHub tag | Nextcloud and npm |
| --- | --- | --- |
| First on December 22 | `v2026.12.22` | `2026.1222.1` |
| Second on December 22 | `v2026.12.22.2` | `2026.1222.2` |
| First on December 23 | `v2026.12.23` | `2026.1223.1` |
| First on January 5 | `v2027.01.05` | `2027.105.1` |

## Build and check

1. Set the same new app version in `onespace/appinfo/info.xml`, `package.json` and the lockfile. Update the GitHub tag and app version in the installation example. Run `npm run package` and commit the rebuilt app with the sources. Merge changes through a pull request.
2. Run [Build OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/build-prd.yml) on **main**. Copy the build ID from its summary. The artifact includes `onespace.tar.gz`, its SHA-256 checksum and `release-candidate.json`. Use these files to test on an isolated instance.
3. Run [Release OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/release-prd.yml) on **main** with that ID. Leave **check** selected for a read-only preview. Review the version, commit, checksum and publication status in the summary.

## Publish

Run **Release OneSpace PRD** again with the same build ID and select **publish**. It repeats verification, publishes the tested files and checks the public downloads. The GitHub-generated source archives are for development. Share the link to `onespace.tar.gz` under Assets.

The verifier accepts only a successful manual PRD build of the current main commit. It checks the latest attempt, GitHub artifact digest, manifest, archive and checksum against the app committed to that revision. Only the publishing job has write access. It runs without a source checkout or npm install.

| If the check reports | Next step |
| --- | --- |
| The version is already used, older or skips a number | Use the next number for the latest date or start a new date at 1. Existing tags are never replaced. |
| Main changed or the artifact expired | Build current main again and use the new ID. |
| The archive or digest differs | Inspect the build and the committed app before creating another candidate. |
| Publication or verification failed | Check the release and tag before retrying. If a release is visible, verify both assets against the build summary. For changed files, publish a corrected version with a new number. |

## Nextcloud App Store

The [Nextcloud developer guide](https://nextcloudappstore.readthedocs.io/en/latest/developer.html) covers registration and uploads. Registration uses a signature over the exact app ID `onespace` without a newline. Register once. Each release needs a separate signature over the final compressed archive. Keep the private key and the registration proof outside the repository, release assets and CI logs.

### Publish from GitHub

1. Open [Publish OneSpace to Nextcloud App Store](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/app-store.yml). Select **Run workflow**, choose **main** and enter the latest stable GitHub tag, for example `v2026.12.22` or `v2026.12.22.2`. The workflow verifies the matching app version before signing.
2. Leave **check** selected for the first run. Review the summary. It checks the public download, committed app, Nextcloud certificate and presence of both secrets. It does not sign files, authenticate to the store or submit a release.
3. Run the same workflow with **publish**. It repeats the checks, matches the signing key to the certificate and runs Nextcloud's signing and integrity commands offline. The signed package contains the same files plus `onespace/appinfo/signature.json`. GitHub receives `onespace-signed.tar.gz` and its SHA-256 checksum. The workflow verifies the public downloads before submitting the versioned URL and detached SHA-512 signature to the stable channel.

After publication, open the public listing in a browser. Check the stable download, English description and gallery link. Step through every screenshot and confirm each image loads, with Home first and the optional assistant fourth. Nextcloud serves screenshots from a separate cache. A working source URL and a successful release can precede the first image sync. If the gallery shows a broken image, compare its actual response with the source file before changing any URLs.

An accepted submission reports HTTP 200 or 201. For a timeout, check the listing before retrying. A new run can reuse a matching signed package. It never replaces an existing asset. If the app files have changed on main, prepare a new GitHub release first.

### One-time GitHub setup

In **Settings → Environments → release**, allow deployments only from the branch `main`. Under **Environment secrets**, add both entries. No extra variables are required.

| Secret | Value |
| --- | --- |
| `NC_APP_SIGNING_KEY` | Complete unencrypted PEM private key for **onespace**, including both boundary lines. |
| `NCAPPSTORE_TOKEN` | Raw [Nextcloud App Store API token](https://apps.nextcloud.com/account/token) for an owner or co-maintainer, without a prefix. |

You can set the key from a local file without opening it in an editor. Run `gh secret set NC_APP_SIGNING_KEY -R Bee-Flow/nextcloud-onespace --env release < ~/.nextcloud/certificates/onespace.key` from a trusted terminal. Keep keys specific to their app. For a replacement, follow [Nextcloud's certificate procedure](https://nextcloudappstore.readthedocs.io/en/latest/developer.html#updating-and-revoking-a-certificate) and register the replacement certificate before publishing. Changing the public key removes previous store releases.

### Manual upload

1. Download the tagged release and verify the checksum against the successful build. Validate `appinfo/info.xml` with the [store schema](https://apps.nextcloud.com/schema/apps/info.xsd). Check the English summary and description, the SPDX licence, the supported server versions and the public screenshot links.
2. To include a per-file signature, unpack the verified archive in a clean directory outside the checkout. Run [Nextcloud's app signing command](https://docs.nextcloud.com/server/stable/developer_manual/app_publishing_maintenance/code_signing.html) in a trusted, isolated environment. Repack the entire `onespace/` folder as `onespace-signed.tar.gz`. Compare every file against the tested archive. The only addition should be `onespace/appinfo/signature.json`.
3. Test an installation and upgrade on a disposable Nextcloud instance. Run `php occ integrity:check-app onespace` on the signed app. Add the signed archive and its own SHA-256 checksum as new release assets. Keep the original build and checksum intact.
4. Download the final asset from its versioned URL and verify it again. Create the App Store signature locally over those exact bytes. For example, from a private working directory:

   ```sh
   openssl dgst -sha512 -sign ~/.nextcloud/certificates/onespace.key -out release.sig onespace-signed.tar.gz
   openssl x509 -in ~/.nextcloud/certificates/onespace.crt -pubkey -noout > onespace.pub
   openssl dgst -sha512 -verify onespace.pub -signature release.sig onespace-signed.tar.gz
   openssl base64 -A -in release.sig -out release.txt
   ```

5. In [Upload app release](https://apps.nextcloud.com/developer/apps/releases/new), enter the versioned download link and the contents of `release.txt`. Leave **Nightly** off for a stable release. Check the version and download link on the store page after publication. A link to `latest` changes on the next release and invalidates the signature.

## Checks on pull requests and main

The required `smoke` job checks the source tree for secrets, lints workflows, tests the release safeguards and checks PHP and app metadata. It installs the locked npm dependencies without lifecycle scripts and blocks high or critical audit findings, including build dependencies. It checks source formatting, complexity and [module boundaries](architecture.md). It verifies a clean rebuild, browser behaviour, accessibility, the archive, access for different groups, Planner permissions, concurrent writes and upgrades. A PRD build runs the same job. Pull requests and pushes cannot publish releases.
