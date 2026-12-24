[OneSpace](../README.md) / [Gallery](screenshots.md) / Bee Flow

# Bee Flow inside OneSpace

Keep the work in view while you ask a question or make a change. The Project Atlas team is preparing a client pilot. Follow their work from a blocked card to a review meeting, then open the budget, the research notes and the slides.

[Planner and Bee Flow preview](#planner-and-bee-flow-preview) · [Planner](#from-a-board-to-one-card) · [Calendar](#make-room-for-the-review) · [Excel](#check-the-budget) · [Word and PowerPoint](#prepare-the-brief-and-slides) · [Access](#choose-what-bee-flow-can-do) · [Setup](#what-you-need)

These English screenshots show the optional extension in a local OneSpace workspace with fictional data and simulated service responses. The questions are drafts. No prompt was sent to a model. Select any screenshot to open it at full size.

## Planner and Bee Flow preview

This preview uses a fictional Project Atlas board and a locally tested OneSpace and Bee Flow build. The approval and activity screenshots show a simulated card move. The prompt in the Automatic screenshot is a draft.

[![Bee Flow beside the Project Atlas board in Planner](images/bee-flow/atlas-bee-flow.png)](images/bee-flow/atlas-bee-flow.png)

| Page access | Automatic mode |
| --- | --- |
| [![Page access with Read only, Ask before changes and Automatic](images/bee-flow/atlas-page-access.png)](images/bee-flow/atlas-page-access.png) | [![Draft request to move a card and find remaining blocked tasks](images/bee-flow/atlas-automatic.png)](images/bee-flow/atlas-automatic.png) |

| Approve a move | Review the activity |
| --- | --- |
| [![Approval to move Fix mobile search filters to In review](images/bee-flow/atlas-approve-move.png)](images/bee-flow/atlas-approve-move.png) | [![The moved card in In review and the result in Screen actions](images/bee-flow/atlas-move-activity.png)](images/bee-flow/atlas-move-activity.png) |

| Planner board | Planner insights | Mobile |
| --- | --- | --- |
| [![Four columns on the Project Atlas board](images/bee-flow/atlas-board.png)](images/bee-flow/atlas-board.png) | [![Project Atlas due dates, workload and blockers](images/bee-flow/atlas-insights.png)](images/bee-flow/atlas-insights.png) | [![Bee Flow on a phone showing a shared Planner snapshot](images/bee-flow/atlas-mobile.png)](images/bee-flow/atlas-mobile.png) |

## From a board to one card

Open **Bee Flow** in the top bar and share the Planner board with the chat. This example uses **Ask before each change**. You can also choose **Read only** for a question about the current work.

> Which cards are blocking the sign-in flow? Suggest the next step for each one.

[![Bee Flow beside the Project Atlas board, with a question about blocked cards](images/bee-flow/planner.png)](images/bee-flow/planner.png)

Open a card and check its title above the chat. Here the shared context changes to **ATL-3 · Design the sign-in flow**. With **Ask before each change** you can review proposed changes as you go.

> Add a checklist item to test password recovery on mobile. Keep the existing steps and save the card.

[![The active Planner card, its checklist and the request to add a mobile test](images/bee-flow/card.png)](images/bee-flow/card.png)

Bee Flow can work with the open OneSpace Planner card, including the description, priority and checklist. Planner and Nextcloud Deck have separate boards. For a personal follow-up, open **Planner → My tasks** and try “Create a task to review the pilot feedback. Add a note to check the mobile results and set the due date to Friday.”

## Make room for the review

Use **Screen and apps** with a connected calendar to look beyond the week on screen. Check the calendar and time zone before asking for a change.

> Find two free 30-minute slots for the Atlas review next week. Keep Friday clear and show me the options first.

[![A week in Calendar beside a draft request to find two meeting times](images/bee-flow/calendar.png)](images/bee-flow/calendar.png)

With **Keep sharing when switching apps** enabled, a compatible streaming connection can handle several steps in one request. For example, “Open Calendar and add two separate 15-minute focus blocks next Tuesday at 10 am and 2 pm. No guests.” Check each saved event. If the sequence stops, earlier changes can remain in place.

## Check the budget

Open an XLSX workbook in EuroOffice and select a range. Here the panel identifies **B6:E15** on **Studio**. Bee Flow can inspect the range, calculate totals, write formulas, work across visible sheets and add a chart. The editor can group and calculate larger tables locally.

> Compare planned and actual spending for each category. Highlight the three biggest differences.

[![Studio budget with the selected range B6 to E15, a spending chart and Bee Flow alongside the workbook](images/bee-flow/excel.png)](images/bee-flow/excel.png)

For a second view, try “Create a Summary sheet with actual spending by team and add a column chart.” A grouped summary reflects the values when it was made. Ask for formulas if the figures need to follow later changes.

## Prepare the brief and slides

In a DOCX file, Bee Flow can find a passage, rewrite it, format a heading or update a simple table. Give the editor a clear target.

> Turn the last paragraph into a checklist. Keep the two findings above it unchanged.

[![Pilot review open in the word processor with a request to organise the next steps](images/bee-flow/word.png)](images/bee-flow/word.png)

In a PPTX presentation, select a slide to change its title, edit text or shapes, or add a slide with a chart.

> Change the title to “Four out of five clients signed in without help”. Keep the comparison below it.

[![The first slide of a sign-in study and a proposed headline in Bee Flow](images/bee-flow/powerpoint.png)](images/bee-flow/powerpoint.png)

**Edit directly from chat** means changes apply to the open original. The editor handles saving and undo. Selected content and requested results can reach the chat. Opening a saved file as a separate Bee Flow attachment uses a copy and can include hidden content. Review the sharing notice before choosing that route.

## Work in an editor

These actions require OneSpace 2.8 or later and **extension 1.3 or later**. The [1.2.0 release](https://github.com/Bee-Flow/Bee-Flow/releases/tag/onespace-extension-v1.2.0) does not include them. Check the installed version under **Administration settings → OneSpace → Extensions**. [Smart fill](photo-editor.md) requires OneSpace 2.8.1 and extension 1.3.1 or later.

| In this editor | Ask Bee Flow to… |
| --- | --- |
| [Diagrams](diagrams.md) | Add a PostgreSQL service called Orders and connect it to the selected API. |
| [Whiteboards](whiteboards.md) | Arrange the selected notes in a grid, then add a note for the next design review. |
| [Photo editor](photo-editor.md) | Adjust the lighting automatically, then warm the colors slightly. Or ask for Smart fill over a rectangle using its left, top, width and height in pixels. |

The editor supplies limited context for the current view. The photo commands work from settings and dimensions. They do not send the image to a model for visual analysis. The panel cannot use these editor commands to invite people, overwrite a file directly or export a document. Changes on an already saved whiteboard synchronize automatically, including changes approved through the panel. Pause sharing if the contents of the canvas should stay private.

## Choose what Bee Flow can do

In the updated panel, open a private chat and choose **Share page**. Check the page name, then choose a permission. Open **Scope** to see what will be shared. **Screen only** uses the visible controls. **Screen and apps** also allows connected Nextcloud tools. Sharing selected sections limits the page to reading.

| Permission | What happens |
| --- | --- |
| **Ask before changes** | Review each proposed change. This is the default. |
| **Automatic** | After confirmation, Bee Flow can work through several steps, including sending messages. Some actions still require approval. |
| **Read only** | Ask questions about the shared information without changing it. |

For example, with a compatible private chat and a connected calendar, ask Bee Flow to find 30 minutes for focused work today and add a calendar entry. Review the current step above the conversation. Expand it to check recent screen actions and switch back to **Ask first**. **Stop** ends sharing and cancels pending steps. It cannot undo completed actions or recall a request that has already reached an app.

Automatic mode applies to this sharing session. Changing the scope or switching to a partial selection removes automatic permission. A full-screen chat can show a snapshot while the underlying controls are hidden. The configured model provider may process shared information and tool results with a question. Replies can contain details from the page.

The [earlier sharing menu](images/bee-flow/permissions.png) shown in the demo had a fourth option, **Remember by action**. Earlier versions use **Share screen**, **Ask before each change** and **Full access** for the corresponding controls.

## Move items and use other apps

Open the app beside Bee Flow, choose **Share page** and describe the item and its destination. For example, ask “Move Review designs to In progress” or “Move Review designs before Prepare launch.” Planner uses the board’s normal save action and checks the resulting card order. The board must be editable and manual ordering must be available.

Other apps can work without a dedicated integration. Bee Flow looks for visible, named controls, including disclosure buttons, menus, tabs and empty date and time fields. Similar buttons can be distinguished by their row headings. In a long list, **Show more actions** reveals another group of controls.

For drag and drop, Bee Flow can select a visible item and then offer destinations. Selecting an item leaves the app unchanged. With **Ask before changes**, check the item and destination before allowing the drop. **Drop accepted** means the app handled the gesture. Check that the app saved the result. If you see **Check result**, inspect the app before trying again.

Hidden, ambiguous and sensitive targets are excluded. Some apps need a physical pointer, draw controls on a canvas or embed another site. You may need to complete those steps yourself. Full-screen snapshots are read-only.

## What you need

- OneSpace on Nextcloud, plus the separate **Bee Flow for OneSpace** extension and the Bee Flow AppAPI connector enabled for your account.
- A compatible Bee Flow server and Agent Hub with private chat. Available tools depend on your apps, account permissions and server configuration. The [Bee Flow integration guide](https://github.com/Bee-Flow/Bee-Flow/blob/v2026.12.16/server/usecases/ai/directChat/ONESPACE.md) describes requirements for multi-step actions.
- For live Office edits, the matching OneSpace plug-in on the EuroOffice document server. Check that the panel shows the current selection and **Edit directly from chat** before asking for an edit.

The [OneSpace package](installation.md) works on its own. Administrators can [install the extension and choose who can use it](extensions.md#install-bee-flow-from-onespace).
