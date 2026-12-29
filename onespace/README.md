# OneSpace for Nextcloud 35

Open **OneSpace** from the app menu. The workspace follows your account's access to apps and files. Use **All apps** to pin shortcuts and **Appearance** to choose your start page and navigation settings.

## Start your day

Choose **My day** on Home to see your upcoming meetings, personal tasks and assigned cards alongside recent files. Pick an appointment’s **Create follow-up task** button to prepare a task for that date. Check the title and the destination list before saving.

Press **/** on Home to filter by name or location. Choose **Search all files** to look up names outside the list. Use **… → Create task** to keep a link to a file or folder. Saving the task leaves file permissions unchanged.

## Mail and Calendar

Open **Mail** to use your existing Nextcloud Mail accounts. Press **F3** to search and narrow results by folder, account, date or attachment. **Calendar** opens your Nextcloud DAV calendars even on a server without a mail account. Switch between Mail and Calendar from the OneSpace bar. Public calendar pages and booking links use the optional Nextcloud Calendar app.

Read the [Mail and Calendar guide](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/mail-calendar.md) before enabling the optional full-text index.

## Create in Files

Choose **All apps** to open **Diagrams**, **Whiteboards** or **Photo editor**. You can also start from **New** on Home or the file menu in Files.

- Draw service maps and processes on multiple pages. Open a Visio drawing and save an editable GraphML copy. Check converted shapes and connectors before distributing the copy.
- Invite colleagues to a saved whiteboard. Collect notes, discuss a point, vote and turn a decision into a task. Anyone with edit access can change this file. Keep the tab open until the board reports that it has saved.
- Crop, adjust or redact a photo. Open **Retouch** to select an object using Magic lasso or Magic wand, fill a background or erase a selection. Apply pending changes before saving a separate PNG in Files. Share the edited copy when the original contains private information.

If your server keeps earlier versions, choose **More options → Version history** in a saved file and open a version in a new tab. Saving this copy leaves the current file intact.

## Guides

- [Workspace](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/workspace.md) covers recent documents, file actions, email, navigation and preloading.
- In [Planner](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/planner.md), choose [My tasks](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/tasks.md) for personal lists and assigned cards, or **Boards** and **Sprints** for team planning.
- [Booking links](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/appointments.md) explains how to offer meeting times from Calendar.

## Administration

For manual installation, place the app in `custom_apps/onespace`. Test it with a group before enabling it more widely. Read the [installation and upgrade guide](https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/installation.md) before upgrading. Replace the entire app directory so old routes and scripts cannot remain active. Only one app should manage the workspace navigation for each account.

Planner uses three tables with the configured Nextcloud prefix, `onespace_boards`, `onespace_access` and `onespace_retired`. Attachments live in app data. Back up the database, configuration, app code and data directory together. A board export omits the attachment contents. Check permissions manually if accounts or groups were removed outside Nextcloud or while OneSpace was disabled.

To turn off the workspace, run `php occ app:disable onespace` as the Nextcloud web user and reload the page. Planner data remains in place. Calendar manages existing booking links. Revoke them separately if needed.

## Source and licences

[Source and build instructions](https://github.com/Bee-Flow/nextcloud-onespace) are available under AGPL-3.0-or-later. See [LICENSE](LICENSE), [third-party licences](licenses/) and the [Source Sans 3 font licence](fonts/OFL.txt).
