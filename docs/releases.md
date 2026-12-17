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

## Checks on pull requests and main

The required `smoke` job checks the source tree for secrets, lints workflows, tests the release safeguards and checks PHP and app metadata. It installs the locked npm dependencies without lifecycle scripts and blocks high or critical audit findings, including build dependencies. It checks source formatting, complexity and [module boundaries](architecture.md). It verifies a clean rebuild, browser behaviour, accessibility, the archive, access for different groups, Planner permissions, concurrent writes and upgrades. A PRD build runs the same job. Pull requests and pushes cannot publish releases.
