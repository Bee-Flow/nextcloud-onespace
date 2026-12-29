[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Working in OneSpace

## Plan the next seven days

Open **Home → My day**. Pick a date to see its schedule and open work. You can also use the arrow keys to move between dates. **Home** returns to today and **End** moves to the last day. You can close the panel with **×** or **My day**. OneSpace remembers this choice for your account in the current browser. The panel starts closed.

[![My day next to recent files with a meeting in progress, an assigned card and a task linked to the forecast](screenshots/my-day.png)](screenshots/my-day.png)

- **Calendar** shows meetings from your enabled calendars in your browser’s time zone. **Now** marks meetings in progress. Choose **Earlier** to see past meetings, or open a meeting in Calendar in a new tab. If Calendar is unavailable, you can still use the task list.
- Choose **Create follow-up task** beside a meeting to prepare a task for the selected date. Check the suggested title, date and destination list before saving. OneSpace leaves attendees, location and meeting notes in Calendar.
- **My tasks** shows work due on that date, plus work starting then if it has no due date. Today also includes overdue work. Choose **+** to start a task with the selected due date, or open an assigned card in Planner.
- Tick a writable personal task to complete it. **Undo** restores the previous progress if the task is still at the revision you saved.
- The panel checks for updates every five minutes while visible. Use **Refresh** to check sooner. If a calendar or list fails to load, choose **Try again**.

For a full task view, open [Planner → My day](tasks.md#plan-your-day). Pick a date to see its meetings alongside your tasks. On smaller screens, expand **Calendar** above the task list.

On a phone, the panel puts the next meeting and first task above your documents. Use **Show all events** or **Show all tasks** to expand a list.

## Start with a file

Select **Home** to see recently edited documents. The row at the top shows up to twelve items. If a preview is unavailable, the card shows an illustration for the file type. Use the star to add or remove a Nextcloud favourite.

With a file link focused, use **←** and **→** to move between cards. Press **Home** or **End** to reach the first or last file. **Tab** moves to the star and the file menu. The same arrow keys work on recommended files in Nextcloud Files.

Choose **Recent**, **Favorites** or **Shared with me**. Press **/** or click **Filter files** to search the current list by filename or folder. Enter several words in any order. For example, `research cafe` finds `Research/Café interviews.md`. **Esc** clears the text.

Use **File type** to narrow the results. Select **×** beside the chosen type to remove it and keep your search text. Each list covers up to 100 items.

Select **Name**, **Modified** or **Size** in the list header to sort. Select the same heading again to reverse the order. In **Tiles** and on narrow screens, choose the field from the sort menu and use the arrow beside it to reverse the order. Switching between **List** and **Tiles** keeps the current order.

To look beyond this list, clear the file type filter and enter at least two characters. Choose **Search all files** to look up matching file and folder names through Nextcloud Files. Only this action sends the term to Nextcloud. You can use the same **…** menu in the results. Edit the text or close the results to return to the local filter.

[![Recent documents shown as cards above the file list](screenshots/home.png)](screenshots/home.png)

- **New** offers folders and the document types supported by your installed editors. Files open in the corresponding Nextcloud application.
- **Upload** puts individual files in the root of your account and refuses to overwrite an existing name. For whole folders or a different destination, use Files.
- Use **…** on a preview, tile or list row to [create a linked task](tasks.md#follow-up-on-a-file), download a file, open its location or manage sharing.

[![All files with the OneSpace app bar and Nextcloud file controls](screenshots/files.png)](screenshots/files.png)

When you open a document from Home, the app bar stays available. If you switch to another app, select **Files** to return to the open document. Select **Files** again to browse folders. The editor depends on the apps configured on your server.

| [Office document](screenshots/office.png) | [PDF viewer](screenshots/pdf.png) |
| --- | --- |
| [![Project Atlas open in Office](screenshots/office.png)](screenshots/office.png) | [![Studio review open as a PDF](screenshots/pdf.png)](screenshots/pdf.png) |

## Draw, edit photos and work on a shared board

Use **New** on Home for a blank file or **All apps** to see a library with examples, recent files and items shared with you. Choose a file from **Files**, or open a supported file from your device.

- [Diagrams](diagrams.md) provides system icons, process and network templates, a page navigator, editable connections and Visio import and export.
- [Whiteboards](whiteboards.md) lets a team sketch, add notes, vote, discuss and present. Save once and invite colleagues through **Share**. For a selected sticky note, choose **More options → Create task** to review a linked draft in Planner.
- [Photo editor](photo-editor.md) lets you correct light and color, crop, rotate, add text and cover sensitive areas. Use **Save a copy** to keep the original safe.

If the server keeps file versions, open **More options → Version history** on a saved document. Choose a date to open that version as a separate draft in a new tab. Your current editor and the shared original are left in place. Review [sharing, saving and recovery](editors.md) before hosting a workshop.

## Set up the app bar

Open the grid in the top left or choose **All apps**. Search for an app and use its pin to keep it on the bar. Use **↓** to move from the search field to the results or press **Enter** to open the first match. The arrow keys move between apps and between pin buttons. Press **Esc** to close the launcher. Pins are remembered per user in that browser. **Restore defaults** resets the pins. On a phone, the bar moves to the bottom.

You can open a specific view from **All apps** while keeping one pin for the whole app.

- Search for “My tasks” to open your tasks directly. Pinning this result adds **Planner** to the bar. Existing task, board and card links still work. For a new task or board, choose **Home → New → Task** or **Board**.
- If you have access to **Booking links**, search for “bookings” and press **Enter** to manage your links. Pinning this result adds **Calendar** to the bar.

[![The launcher with search, app tiles and pins](screenshots/app-launcher.png)](screenshots/app-launcher.png)

The bar uses the apps available to your Nextcloud account. When you select an internal app, the current screen stays visible while the next one loads. Returning to an open app can preserve its current folder, message or search. If loading takes longer, you can cancel or open the app separately. External destinations can open in another tab.

Open **Appearance** from the app bar. On a phone, open **Home** and tap the sliders beside **Upload**. Choose a color theme to preview it. **Ocean** is the original OneSpace blue. Try **Lagoon**, **Forest**, **Slate**, **Ember** or **Midnight** for a different header and accents. **Save** applies the theme to your account, including other apps that use the OneSpace layout. **Cancel** restores your previous colors. Light and dark mode still follow your Nextcloud settings.

Under **Home**, set OneSpace as your personal start page, hide the recent cards or use a compact file list. Turning off the start-page option restores your previous personal setting when OneSpace is still selected.

Under **App bar**, turn on **Use OneSpace in other apps** to keep the bar visible across apps. You can then choose **Preload frequently used apps**. When a desktop browser is idle, OneSpace can prepare pinned landing pages for Home, Files, Calendar and OneSpace Mail. The official Nextcloud Mail app loads only when you open it, so preloading cannot start its inbox checks. This uses some memory and can make background requests to those apps. Preloading skips phones, hidden tabs, data-saving mode and known slow connections. It leaves individual documents and chats unopened.

## Move between messages, work and meetings

1. **Mail → Planner.** Open a message in the integrated mail view. Choose **Create task**, check the suggested title and save it in a personal list. Find it again under [Planner → My tasks](tasks.md).
2. **Calendar → Booking links.** Choose **New booking link** for an external meeting. [Set availability and share a link](appointments.md).
3. **Talk → Calendar.** Switch from a conversation to **Calendar** in the app bar to check your schedule. Talk manages conversations and calls.

| [Mail](screenshots/mail.png) | [Calendar](screenshots/calendar.png) |
| --- | --- |
| [![An open message and its Create task button](screenshots/mail.png)](screenshots/mail.png) | [![Calendar week with the Booking links tab](screenshots/calendar.png)](screenshots/calendar.png) |

## What depends on the installation?

The screenshots use the standard Nextcloud Mail and Calendar apps. OneSpace now includes [Mail and Calendar](mail-calendar.md) and recognizes the older combined app during migration. Mail delivery, editors, presence and calls depend on the corresponding services.

The OneSpace app bar applies to the signed-in workspace. The sign-in page and ordinary public shares keep the server’s own layout. An appointment shared from OneSpace uses its own [guest view](appointments.md#what-the-guest-sees).

[View desktop, tablet and phone screenshots](screenshots.md)
