<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/onespace-dark.svg">
  <img src="docs/images/onespace.svg" width="260" alt="OneSpace">
</picture>

# OneSpace for Nextcloud

See your next meeting alongside recent documents, turn a file or email into a task and plan a sprint in Nextcloud. Pin your favourite apps and switch between them without losing your place.

**[English screenshot gallery](docs/screenshots.md)** · [Bee Flow in OneSpace](docs/bee-flow.md) · [Install or upgrade](docs/installation.md) · [Build and test](#build-and-test) · [Extensions](docs/extensions.md) · [Release guide](docs/releases.md)

[![OneSpace Home showing a meeting in progress, tasks, slides and a forecast](docs/screenshots/my-day.png)](docs/screenshots/my-day.png)

## What you can do

| Start with | Try it |
| --- | --- |
| [Diagrams](docs/diagrams.md) | Draw a system with familiar service icons, route its connections and hand off a GraphML or Visio file. |
| [Whiteboards](docs/whiteboards.md) | Run a retrospective together. Discuss notes, vote, compare conflicting edits and open a task draft from the winning idea. |
| [Photo editor](docs/photo-editor.md) | Crop and adjust a photo, select objects with Magic lasso, fill a background or redact private details. Save a separate copy. |
| [My day](docs/workspace.md#plan-the-next-seven-days) | Choose a day to see meetings, personal tasks and assigned Planner cards next to your documents. |
| [Home and Files](docs/workspace.md) | Press **/** to filter a list by name or folder. Choose **Create task** beside a file to keep a link to it. |
| [Planner](docs/planner.md) | See your personal tasks and assigned cards in [My tasks](docs/tasks.md). Switch to boards to prioritise the backlog, run sprints and estimate work with Planning Poker. |
| [Mail and Calendar](docs/mail-calendar.md) | Search mail across accounts, open invitations and manage events with the built-in calendar. |
| [Calendar and booking links](docs/appointments.md) | Offer available times and let a guest book an appointment by email without a Nextcloud account. |

[![Product launch sprint with the shared Planner sidebar and four columns](docs/screenshots/board.png)](docs/screenshots/board.png)

| [Planning Poker](docs/planner.md#planning-poker) | [Guest booking](docs/appointments.md#what-the-guest-sees) |
| --- | --- |
| [![A team member estimating a user story](docs/screenshots/planning-poker-participant.png)](docs/screenshots/planning-poker-participant.png) | [![A guest choosing a time for a project introduction](docs/screenshots/guest-booking.png)](docs/screenshots/guest-booking.png) |

[Browse the workspace screenshots](docs/screenshots.md), including Mail, Talk, documents, dark mode and the phone and tablet layouts. All examples use fictional data.

## Bee Flow in the side panel

Select a range in a workbook and ask which costs are over budget. Open a Planner card to add a checklist item, or find a time for the review in Calendar. Choose what to share and when Bee Flow should ask before acting.

[![The optional Bee Flow panel beside an open budget, showing the selected range on the Studio sheet and an example question](docs/images/bee-flow/excel.png)](docs/bee-flow.md#check-the-budget)

[Explore seven English screenshots and example prompts](docs/bee-flow.md) for Planner, Calendar, Excel, Word and PowerPoint. The examples use fictional data and unsent prompts. Starting with OneSpace 2.7, administrators can [install the optional panel directly from GitHub](docs/extensions.md#install-bee-flow-from-onespace) and choose who can use it. The Bee Flow service and connector are required separately. Live Office editing also requires the matching editor plug-in.

## Install on Nextcloud 35

**[Download the installable app](https://github.com/Bee-Flow/nextcloud-onespace/releases/latest/download/onespace.tar.gz)** · [SHA-256 checksum](https://github.com/Bee-Flow/nextcloud-onespace/releases/latest/download/onespace.tar.gz.sha256) · [Release notes](https://github.com/Bee-Flow/nextcloud-onespace/releases/latest)

Search for **OneSpace** in your Nextcloud **Apps** menu. For a manual installation, download the prebuilt archive and its checksum, verify the download and copy the extracted `onespace/` directory into your Nextcloud apps path. Start with a test group. Follow the [installation guide](docs/installation.md) for package signatures, access controls and upgrades.

OneSpace uses your existing Nextcloud permissions. Calendar uses Nextcloud DAV. Mail uses the official Nextcloud Mail app for accounts and delivery. Talk and Office require their corresponding apps or services. The core works independently of any assistant. See [how optional panels work](docs/extensions.md).

## Build and test

To try a build in your browser, follow the [local Docker guide](docs/local-testing.md). You can run a temporary Nextcloud alongside your existing installation.

See the [source layout and development guide](docs/architecture.md) for module boundaries, generated assets and testing conventions.

Use Linux with Node.js 24, npm, Python 3, GNU tar and gzip. Run these commands in the repository root.

```sh
npm ci
npm run lint
npm run package
sha256sum --check onespace.tar.gz.sha256
npx playwright install --with-deps chromium
npm test
```

The build checks translations and versions and writes `onespace.tar.gz` and its checksum. The [GitHub Actions workflow](https://github.com/Bee-Flow/nextcloud-onespace/actions/workflows/check.yml) also verifies that the bundled assets match a clean rebuild. Maintainers can [build a PRD candidate and publish a release](docs/releases.md) separately.

For integration tests, use a local Docker daemon with Linux containers. These commands create disposable Nextcloud instances with synthetic accounts. They require no existing server credentials.

```sh
docker pull nextcloud:35.0.3-apache
npm run test:packages
npm run test:groups
npm run test:planner
npm run test:editors
```

See the [test guide](docs/installation.md#verify-a-build) for browser options and coverage.

## License

Copyright 2026 Bee Flow B.V. OneSpace is licensed under [AGPL-3.0-or-later](LICENSE). See the [third-party notices](onespace/licenses/) and the [Source Sans 3 licence](onespace/fonts/OFL.txt).
