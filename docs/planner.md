[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Planner

> This guide covers the development build. Planner is not part of the 0.1.0 shortcut page.

Planner stores boards in Nextcloud. You can start with an empty board, use a Kanban or Scrum template, or copy a board you can read in Deck. A new board starts private.

## Set up a board

1. Open **Planner**, select the board name and choose **Create board (Bord maken)**.
2. Name your columns and mark a completion column. Set a work-in-progress limit on a column if you want to cap the number of cards in it.
3. Choose **Share (Delen)** and select Nextcloud users or groups. Give each person the access they need.
4. Use **New card (Nieuwe kaart)** to add an epic. Link user stories to that epic. Break the work down into tasks, bugs and subtasks.

[![Project Atlas with columns for to do, in progress, review and done](screenshots/board.png)](screenshots/board.png)

Drag a card to move it. You can also open its menu, choose **Move (Verplaatsen)** and select a column and position. Moving a card into a completion column finishes it. Moving it back to an open column reopens it.

## Work on a card

Open a card to write a Markdown description, split work into checklist items, add labels or attach a file. Assign people and set dates, dependencies, priority and story points. Planner flags unfinished dependencies. A checklist item stays on the card. A subtask is a separate card with its own status.

[![A card showing its parent epic, assignees, checklist, attachment and discussion](screenshots/card.png)](screenshots/card.png)

Use **/** to search, **Mine (Van mij)** to narrow the board to your assignments or **Filters** to combine criteria. Assigned cards also appear in [My Tasks](tasks.md). A direct card link works only for people who already have board access.

## Plan a sprint

In the sample project, Sprint 6 contains eleven cards. Some work is in review, while two cards have already been completed.

1. In **Backlog**, order upcoming work. Use **Hierarchy (Hiërarchie)** to see how stories and tasks relate to their epics.
2. Choose **Create sprint (Sprint maken)**, set a date range and describe the outcome you want.
3. Drag work into the sprint or select several cards and choose **Schedule (Inplannen)**. Start the sprint when the team is ready. Each board supports one active sprint.
4. Select the active sprint in the board header to focus on its cards. Use **Timeline (Tijdlijn)** for dates and **Insights (Inzichten)** for progress, workload and completed points.
5. When closing the sprint, move unfinished cards to the backlog or a planned sprint. The closing report keeps the results as they were at that moment.

| [Backlog](screenshots/backlog.png) | [Sprint](screenshots/sprints.png) |
| --- | --- |
| [![Ordered work grouped by sprint](screenshots/backlog.png)](screenshots/backlog.png) | [![Current sprint goal and progress in cards and points](screenshots/sprints.png)](screenshots/sprints.png) |

## Planning Poker

Choose **Estimate points (Punten schatten)** from a card menu, or open **Planning Poker** and select a story. Start the round and share the table link with board members.

Editors can choose a number, a question mark or a coffee break. They can change their vote while the round is open. Other participants see who has voted. Only your own screen shows your estimate before the reveal, so consider that when sharing your screen.

| Lotte leads the round | Noor joins the same round |
| --- | --- |
| [![Lotte sees her own estimate of five](screenshots/planning-poker.png)](screenshots/planning-poker.png) | [![Noor sees that Lotte has voted, with the value hidden](screenshots/planning-poker-participant.png)](screenshots/planning-poker-participant.png) |

The host or a board manager can reveal the votes. Discuss the spread, vote again if needed, then choose the agreed estimate and select **Apply to card (Op kaart zetten)**. The mean and median use numerical votes only.

## Import from Deck

From the board menu choose **Import from Deck (Uit Deck importeren)**, review the counts and create a private copy. Keep the dialog open until the transfer finishes. Verify the copy before sharing it.

| Source data | Result in Planner |
| --- | --- |
| Columns and cards | The copy preserves order, descriptions, labels, dates, completion and supported dependencies. Deck cards become tasks. |
| Checklists | Supported Markdown checklist lines also become actionable checklist items. |
| Assignees and sharing | Your direct assignments carry over. Other assignee names become text. Grant team access separately. |
| Comments and files | You can include historical comments and readable attachments. The maximum is 20 MiB per file, subject to server limits. Review skipped items after import. |
| Archived and deleted work | Archived cards can be included. Deleted items and the activity history stay in Deck. |

The import reads the source board once. The two boards then evolve independently. A later change in Planner does not modify the Deck board.

## Decide who can access the board

| Role | Access |
| --- | --- |
| Viewer | Read the board, watch a round, download files, export data and make a private copy. |
| Editor | Also manage work, comments, attachments and sprints, and vote in or host a round. |
| Manager | Also manage viewers and editors, change board settings and moderate rounds. |
| Owner | Also appoint managers and permanently remove items. |

When group and individual permissions overlap, the highest role applies. All members of an active board can see its archived cards and card trash. Treat board exports and private copies as separate copies of the information.

Administrators should back up the Nextcloud database and OneSpace app data together. The board records and file contents live in different places. A JSON or CSV export does not contain the attachment files themselves.
