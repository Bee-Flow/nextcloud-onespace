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

Open **Bee Flow** in the top bar and share the Planner board with the chat. This example uses **Ask before each step**. You can also choose **Read only** for a question about the current work.

> Which cards are blocking the sign-in flow? Suggest the next step for each one.

[![Bee Flow beside the Project Atlas board, with a question about blocked cards](images/bee-flow/planner.png)](images/bee-flow/planner.png)

Open a card and check its title above the chat. Here the shared context changes to **ATL-3 · Design the sign-in flow**. With **Ask before each step** you can review proposed changes as you go.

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

OneSpace 2.8 and the optional Bee Flow for OneSpace extension 1.3 add actions for the three editors. Open a file and choose what to share. Examples to try with an available service include the following.

| In this editor | Ask Bee Flow to… |
| --- | --- |
| [Diagrams](diagrams.md) | Add a PostgreSQL service called Orders and connect it to the selected API. |
| [Whiteboards](whiteboards.md) | Arrange the selected notes in a grid, then add a note for the next design review. |
| [Photo editor](photo-editor.md) | Adjust the lighting automatically, then warm the colors slightly. Or ask for Smart fill over a rectangle using its left, top, width and height in pixels. |

The editor supplies limited context for the current view. The photo commands work from settings and dimensions. They do not send the image to a model for visual analysis. The panel cannot use these editor commands to invite people, overwrite a file directly or export a document. Changes on an already saved whiteboard synchronize automatically, including changes approved through the panel. Pause sharing if the contents of the canvas should stay private.

## Choose what Bee Flow can do

Choose **Screen only** to work with the shared page or **Screen and apps** to include connected Nextcloud tools. Open **Selected** to inspect the shared sections and **Actions** to see available controls. A partial selection is read-only. Choose **Share with this chat** when you are ready.

[![Access menu showing the two sources, four permission modes and controls for sharing across apps](images/bee-flow/permissions.png)](images/bee-flow/permissions.png)

| Permission | What happens |
| --- | --- |
| **Ask before each step** | The default. Review the action, target and input before it runs. |
| **Remember by action** | Allow a step once or remember that kind of action for this chat. |
| **Full access** | After you opt in, Bee Flow can make changes and send messages within your permissions. It can still ask when unsure. Use this only with trusted content. |
| **Read only** | Ask questions about the shared information without changing it. |

**Stop sharing** ends live access. It does not undo actions or remove messages. The configured model provider may process shared information and tool results with a question. Replies can contain details from the page.

## What you need

- OneSpace on Nextcloud, plus the separate **Bee Flow for OneSpace** extension and the Bee Flow AppAPI connector enabled for your account.
- A compatible Bee Flow server and Agent Hub with private chat. Available tools depend on your apps, account permissions and server configuration. The [Bee Flow integration guide](https://github.com/Bee-Flow/Bee-Flow/blob/v2026.12.16/server/usecases/ai/directChat/ONESPACE.md) describes requirements for multi-step actions.
- For live Office edits, the matching OneSpace plug-in on the EuroOffice document server. Check that the panel shows the current selection and **Edit directly from chat** before asking for an edit.

The [OneSpace package](installation.md) works on its own. Administrators can [install the extension and choose who can use it](extensions.md#install-bee-flow-from-onespace).
