<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/onespace-dark.svg">
  <img src="docs/images/onespace.svg" width="260" alt="OneSpace">
</picture>

# OneSpace for Nextcloud

Open a project file, turn an email into a task and plan a sprint from one Nextcloud workspace. Pin the apps you use most and switch between them without losing your place.

**[English screenshot gallery](docs/screenshots.md)** · [Install or upgrade](docs/installation.md) · [Build and test](#build-and-test) · [Extensions](docs/extensions.md)

[![OneSpace Home with recent slides, a spreadsheet, a project brief and the file list](docs/screenshots/home.png)](docs/screenshots/home.png)

## What you can do

| Start with | Try it |
| --- | --- |
| [Home and Files](docs/workspace.md) | Pick up a recent document, find shared files and open them in the editor configured on your server. |
| [My tasks](docs/tasks.md) | See personal CalDAV tasks and assigned Planner cards together. Turn a message into a task with a due date. |
| [Planner](docs/planner.md) | Organise cards on a board, prioritise a backlog, run sprints and estimate work together in Planning Poker. |
| [Calendar and booking links](docs/appointments.md) | Offer available times and let a guest book an appointment by email without a Nextcloud account. |

[![Project Atlas sprint board with cards in To do, In progress, In review and Done](docs/screenshots/board.png)](docs/screenshots/board.png)

| [Planning Poker](docs/planner.md#planning-poker) | [Guest booking](docs/appointments.md#what-the-guest-sees) |
| --- | --- |
| [![A team member estimating a user story](docs/screenshots/planning-poker-participant.png)](docs/screenshots/planning-poker-participant.png) | [![A guest choosing a time for a project introduction](docs/screenshots/guest-booking.png)](docs/screenshots/guest-booking.png) |

[See all 29 screenshots](docs/screenshots.md), including Mail, Talk, documents, dark mode and the phone and tablet layouts. All examples use fictional data.

## Install on Nextcloud 35

**Version 2.6.1** includes the installable app in [`onespace/`](onespace/) and the frontend sources in [`src/`](src/). This is an unsigned build for manual installation. Start with a test group. The English and Dutch interfaces follow the account language.

For a **fresh installation**, clone the repository outside the web root and copy **only the `onespace/` directory** into `custom_apps`. The compiled assets are included. Follow the [installation guide](docs/installation.md) for commands, access controls and upgrades from the earlier shortcut page.

OneSpace uses your existing Nextcloud permissions. Features such as Mail, Talk, Calendar and Office require their corresponding apps or services. The core works independently of any assistant. See [how optional panels work](docs/extensions.md).

## Build and test

Use Linux with Node.js 22, npm, Python 3, GNU tar and gzip. Run these commands in the repository root.

```sh
npm ci
npm run package
sha256sum --check onespace.tar.gz.sha256
npx playwright install --with-deps chromium
npm test
```

The build checks translations and versions and writes `onespace.tar.gz` and its checksum. The [GitHub Actions workflow](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/check.yml) also verifies that the bundled assets match a clean rebuild.

For integration tests, use a local Docker daemon with Linux containers. These commands create disposable Nextcloud instances with synthetic accounts. They require no existing server credentials.

```sh
docker pull nextcloud:35.0.3-apache
npm run test:packages
npm run test:groups
npm run test:planner
```

See the [test guide](docs/installation.md#verify-a-build) for browser options and coverage.

## License

Copyright 2026 Bee Flow B.V. OneSpace is licensed under [AGPL-3.0-or-later](LICENSE). See the [third-party notices](onespace/licenses/) and the [Source Sans 3 licence](onespace/fonts/OFL.txt).
