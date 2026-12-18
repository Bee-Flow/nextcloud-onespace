[OneSpace](../README.md) / [Installation](installation.md)

# OneSpace releases

A PRD build creates a tested archive in GitHub Actions. Only the separate **publish** option creates a public tag and GitHub release. Neither workflow modifies a Nextcloud instance or submits anything to the App Store.

## Build and check

1. Merge changes through a pull request. For a new release, use a higher `X.Y.Z` version in `onespace/appinfo/info.xml`, `package.json` and the lockfile. Run `npm run package` and commit the rebuilt app with the sources. Check the version and compatibility in the installation example.
2. Run [Build OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/build-prd.yml) on **main**. Copy the build ID from its summary. The artifact includes `onespace.tar.gz`, its SHA-256 checksum and `release-candidate.json`. Use these files to test on an isolated instance.
3. Run [Release OneSpace PRD](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/release-prd.yml) on **main** with that ID. Leave **check** selected for a read-only preview. Review the version, commit, checksum and publication status in the summary.

## Publish

Run **Release OneSpace PRD** again with the same build ID and select **publish**. It repeats verification, publishes the tested files and checks the public downloads. The GitHub-generated source archives are for development. Share the link to `onespace.tar.gz` under Assets.

The verifier accepts only a successful manual PRD build of the current main commit. It checks the latest attempt, GitHub artifact digest, manifest, archive and checksum against the app committed to that revision. Only the publishing job has write access. It runs without a source checkout or npm install.

| If the check reports | Next step |
| --- | --- |
| The version is already used or older | The build can be tested. For publication, prepare a higher version in a pull request. Existing tags are never replaced. |
| Main changed or the artifact expired | Build current main again and use the new ID. |
| The archive or digest differs | Inspect the build and the committed app before creating another candidate. |
| Publication or verification failed | Check the release and tag before retrying. If a release is visible, verify both assets against the build summary. For changed files, publish a corrected version with a new number. |

## Nextcloud App Store

The [Nextcloud developer guide](https://nextcloudappstore.readthedocs.io/en/latest/developer.html) covers registration and uploads. Registration uses a signature over the exact app ID `onespace` without a newline. Register once. Each release needs a separate signature over the final compressed archive. Keep the private key and the registration proof outside the repository, release assets and CI logs.

1. Download the tagged release and verify the checksum against the successful build. Validate `appinfo/info.xml` with the [store schema](https://apps.nextcloud.com/schema/apps/info.xsd). Check the English and Dutch descriptions, the SPDX licence, the supported server versions and the public screenshot links.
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
