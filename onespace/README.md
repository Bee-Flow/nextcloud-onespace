# OneSpace 2.6.3 for Nextcloud 35

Open **OneSpace** from the app menu. The workspace follows your account's access to apps and files. Use **All apps** to pin shortcuts and **Appearance** to choose your start page and navigation settings.

- [Workspace](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/workspace.md) covers recent documents, file actions, email, navigation and preloading.
- [My tasks](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/tasks.md) combines CalDAV tasks with cards assigned to you.
- [Planner](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/planner.md) covers boards, permissions, sprints, estimates and importing from Deck.
- [Booking links](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/appointments.md) explains how to offer meeting times from Calendar.

## Administration

For manual installation, place the app in `custom_apps/onespace`. Test it with a group before enabling it more widely. Read the [installation and upgrade guide](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/installation.md) before upgrading. Replace the entire app directory so old routes and scripts cannot remain active. Only one app should manage the workspace navigation for each account.

Planner uses three tables with the configured Nextcloud prefix, `onespace_boards`, `onespace_access` and `onespace_retired`. Attachments live in app data. Back up the database, configuration, app code and data directory together. A board export omits the attachment contents. Check permissions manually if accounts or groups were removed outside Nextcloud or while OneSpace was disabled.

To turn off the workspace, run `php occ app:disable onespace` as the Nextcloud web user and reload the page. Planner data remains in place. Calendar manages existing booking links. Revoke them separately if needed.

## Source and licences

[Source and build instructions](https://github.com/Bee-Flow/nextcloud-onespace) are available under AGPL-3.0-or-later. See [LICENSE](LICENSE), [third-party licences](licenses/) and the [Source Sans 3 font licence](fonts/OFL.txt).
