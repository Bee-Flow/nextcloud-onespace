<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/onespace-dark.svg">
  <img src="docs/images/onespace.svg" width="260" alt="OneSpace">
</picture>

# OneSpace for Nextcloud

Open a document, turn a message into a task, book a meeting or plan a sprint from the same Nextcloud workspace.

**[Browse the screenshots](docs/screenshots.md)** · [Workspace](docs/workspace.md) · [My Tasks](docs/tasks.md) · [Planner](docs/planner.md) · [Appointment links](docs/appointments.md)

> [!IMPORTANT]
> **Development preview.** The app in this repository is version **0.1.0** for Nextcloud 35. It provides shortcuts to Files and Dashboard. The screenshots and linked guides show a separate development build with more features. Cloning this branch gives you the shortcut page. The expanded build has not been released.

[![OneSpace home with recent documents, file filters and a persistent app bar](docs/screenshots/home.png)](docs/screenshots/home.png)

## Explore the development build

These screenshots come from a working Nextcloud 35 test instance. The interface is currently in Dutch. All names, messages, projects and appointments are fictional.

| Start with | What you can do in the preview |
| --- | --- |
| [Your workspace](docs/workspace.md) | Pin apps, return to a document and switch between Mail, Calendar and Talk while keeping the app bar on screen. |
| [My Tasks](docs/tasks.md) | See personal lists alongside work assigned to you on different boards. Turn an email subject into a task and choose a due date. |
| [Planner](docs/planner.md) | Organise epics, user stories, tasks and bugs. Set work limits, plan sprints and estimate a story together in Planning Poker. |
| [Appointment links](docs/appointments.md) | Share available times with someone outside your organisation. Guests choose a slot and confirm by email without a Nextcloud account. |

[![Project Atlas with tasks arranged in four columns for the current sprint](docs/screenshots/board.png)](docs/planner.md)

### From a board to a meeting

In the sample project, Lotte runs a Planning Poker round. Noor can see who has voted, while the estimates stay hidden until Lotte reveals them. For a follow-up with an external contact, Lotte can share a booking link that respects events already in her calendar.

| [Planning Poker](docs/planner.md#planning-poker) | [Guest booking page](docs/appointments.md#what-the-guest-sees) |
| --- | --- |
| [![A team member estimating a story](docs/screenshots/planning-poker-participant.png)](docs/screenshots/planning-poker-participant.png) | [![A guest choosing a date and a free slot](docs/screenshots/guest-booking.png)](docs/screenshots/guest-booking.png) |

## Try the current repository version

Use a Nextcloud 35 development server. From the Nextcloud installation directory, with write access to `custom_apps`, run the following for a new installation.

```sh
git clone https://github.com/Bee-Flow/nextcloud-onespace.git custom_apps/onespace
sudo -u www-data php occ app:enable onespace
```

Sign in as a regular user and open **OneSpace** from the app menu. Check the Files and Dashboard shortcuts. Only apps enabled for that user appear. On a test instance you can disable Dashboard and reload OneSpace to verify that its shortcut disappears.

Version 0.1.0 needs no frontend build, database migration or external service. To disable it, run `sudo -u www-data php occ app:disable onespace`.

## App Store

The technical ID and installation directory are both `onespace`. This preview is unsigned. Maintainers can [submit the existing CSR for review](https://apps.nextcloud.com/developer/apps/submit). Keep the corresponding private key outside this repository and the web root. After approval, follow the [registration and release instructions](https://nextcloudappstore.readthedocs.io/en/latest/developer.html#registering-an-app). Registration and release are separate steps.

## License

Copyright 2026 Bee Flow B.V. Licensed under [AGPL-3.0-or-later](LICENSE).
