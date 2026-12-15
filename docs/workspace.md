[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Working in OneSpace

> This guide describes the development build. Version 0.1.0 on GitHub contains the Files and Dashboard shortcut page. Dutch labels in parentheses match the preview.

## Start with a file

Select **Home (Start)** to see recently edited documents. The row at the top shows up to twelve items. A file without an available preview gets a file-type icon. Use the star to add or remove a Nextcloud favourite.

Choose **Recent**, **Favourites (Favorieten)** or **Shared with me (Gedeeld met mij)**, then use a column heading to sort, filter by file type or switch to tiles. Each list shows up to 100 items. Use Nextcloud search or open **Files (Bestanden)** to look beyond that selection.

[![Recent documents shown as cards above the file list](screenshots/home.png)](screenshots/home.png)

- **New (Nieuw)** offers folders and the document types supported by your installed editors. Files open in the corresponding Nextcloud application.
- **Upload (Uploaden)** puts individual files in the root of your account and refuses to overwrite an existing name. For whole folders or a different destination, use Files.
- The **…** menu lets you download a file, open its location or manage sharing. An internal file link only works for someone with access.

## Set up the app bar

Open the grid in the top left or choose **All apps (Alle apps)**. Search for an app and use its pin to keep it on the bar. Pins are remembered per user in that browser. **Restore defaults (Standaard herstellen)** resets the pins. On a phone, the bar moves to the bottom.

[![The launcher with search, app tiles and pins](screenshots/app-launcher.png)](screenshots/app-launcher.png)

The bar uses the apps available to your Nextcloud account. When you select an internal app, the current screen stays visible while the next one loads. Returning to an open app can preserve its current folder, message or search. If loading takes longer, you can cancel or open the app separately. External destinations can open in another tab.

Use **Appearance (Weergave)** to set OneSpace as your personal start page, hide the recent cards, use a compact file list or turn the shared layout off in other apps. Turning off the start-page option restores your previous personal setting when OneSpace is still selected.

## Move between messages, work and meetings

1. **Mail → My Tasks.** Open a message in the integrated mail view. Choose **Create task (Taak maken)**, check the suggested title and save it in a personal list. [See the task workflow](tasks.md).
2. **Calendar → Appointment links.** Choose **Create appointment link (Afspraaklink maken)** for an external meeting. [Set availability and share a link](appointments.md).
3. **Talk → Calendar.** From the Talk home screen, choose **Open calendar (Agenda openen)** to check your schedule. Talk still manages conversations and calls.

| [Mail](screenshots/mail.png) | [Calendar](screenshots/calendar.png) |
| --- | --- |
| [![An open message and its Create task button](screenshots/mail.png)](screenshots/mail.png) | [![Calendar week with an appointment link action](screenshots/calendar.png)](screenshots/calendar.png) |

## What depends on the installation?

The preview uses the existing combined Mail and Calendar app when it is available. That integration provides the message and calendar shortcuts shown here. Other installations can use the enabled standard Nextcloud apps. Mail delivery, editors, presence and calls depend on the corresponding services.

The OneSpace app bar applies to the signed-in workspace. The sign-in page and ordinary public shares keep the server’s own layout. An appointment shared from OneSpace uses its own [guest view](appointments.md#what-the-guest-sees).

[View desktop, tablet and phone screenshots](screenshots.md)
