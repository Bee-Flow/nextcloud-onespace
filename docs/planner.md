[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Planner

Use the **Planner** sidebar to switch between personal work and team projects. Choose [My tasks](tasks.md) for personal tasks and assigned cards, or **My day** to plan around meetings. Choose **Boards** to work on cards or **Sprints** to plan an iteration. Under **Project boards**, select the project you want to work on.

## Find the right view

| To do this | Choose |
| --- | --- |
| Move work between columns or add a card quickly | **Board** |
| Review all cards, including backlog items, in one place | **List** |
| Prioritize work, see the hierarchy or schedule several cards | **Backlog** |
| Set a goal, start an iteration or review its results | **Sprints** |
| Compare dates and find work without a schedule | **Timeline** |
| Check deadlines, blockers, workload and progress | **Insights** |
| Estimate a card together | **Planning Poker** |

On a phone, open **More** for Timeline, Insights and Planning Poker.

## Set up a board

Planner stores boards in Nextcloud. You can start with an empty board, use a Kanban or Scrum template, or copy a board you can read in Deck. A new board starts private.

1. In **Planner**, choose **+** beside **Project boards**. You can also start from **Home → New → Board**.
2. Name your columns and mark a completion column. Set a work-in-progress limit on a column if you want to cap the number of cards in it.
3. Choose **Share** and select Nextcloud users or groups. Give each person the access they need.
4. Use **New card** to add an epic. Link user stories to that epic. Break the work down into tasks, bugs and subtasks.

[![Product launch board with columns for To do, In progress, In review and Completed](screenshots/board.png)](screenshots/board.png)

Drag a card to move it. You can also open its menu, choose **Move** and select a column and position. Moving a card into a completion column finishes it. Moving it back to an open column reopens it.

## Find and update work

Use **/** to search for a title, card number, label, assignee, description, checklist item or comment. **Mine**, **Overdue**, **Blocked** and **Unassigned** narrow the results. On smaller screens, open **Filters** for the shortcuts. Filters follow you between Board, List, Backlog and Timeline. A board search also links to matching work in the backlog.

On **Timeline**, the filter totals cover all dates. If the current period is empty, choose **List** next to the total to see every match without changing your filters.

To reuse a search, open **Saved filters** with the bookmark button, enter a name and choose **Save**. This saves the search text, filters and sort order for your account and board in this browser. Use the same menu to apply or remove a saved filter. **Clear all filters** resets the current selection.

In **List**, group cards by column, priority, type or sprint. Choose **No grouping** for one continuous list. Each group shows its card count and total points. Select a sortable heading or use the sort menu to order the cards within each group. The browser remembers your grouping for this board.

Editors can select the priority, due date or assignees on the board or in the list. Selecting a person adds or removes that person and keeps the other assignees. Use the column and planning fields in the list to move work to another column, a sprint or the backlog. These changes save immediately. Open the card title to edit several fields before saving.

## Work on a card

Open a card to write a Markdown description, split work into checklist items, add labels or attach a file. Assign people and set dates, dependencies, priority and story points. Planner flags unfinished dependencies. A checklist item stays on the card. A subtask is a separate card with its own status.

[![A card showing its parent epic, assignees, checklist and discussion](screenshots/card.png)](screenshots/card.png)

Use the shortcuts at the top of an open card to jump to details, the checklist, properties, attachments or comments. Choose **Blocked** on a board card to see what it is waiting for and open the relevant card. Assigned cards also appear in [My tasks](tasks.md). A direct card link works only for people who already have board access.

## See what needs attention

In **Insights**, choose a sprint or the whole board. **Due dates** shows up to five open cards that are overdue or due within seven days. Open the full list from this panel to see deadlines in chronological order across columns. Clearing the filters restores your usual grouping. **Unblock work** ranks up to five dependencies by how many open cards are waiting for them. Completed cards keep their dependencies but no longer count as blocked. Select a total, a team member or a priority to see the matching cards in **List**.

## Plan a sprint

In the sample project, Sprint 6 contains eleven cards. Some work is in review, while two cards have already been completed.

1. In **Backlog**, order upcoming work. Use **Hierarchy** to see how stories and tasks relate to their epics.
2. Choose **Create sprint**, set a date range and describe the outcome you want.
3. Drag work into the sprint or select several cards and choose **Schedule**. Start the sprint when the team is ready. Each board supports one active sprint.
4. Select the active sprint in the board header to focus on its cards. On a narrow screen, open **Board menu** and choose the sprint there. Select it again to clear the sprint filter. Use **Timeline** for dates and **Insights** for progress, workload and completed points.
5. When closing the sprint, move unfinished cards to the backlog or a planned sprint. The closing report keeps the results as they were at that moment.

| [Backlog](screenshots/backlog.png) | [Sprint](screenshots/sprints.png) |
| --- | --- |
| [![Ordered work grouped by sprint](screenshots/backlog.png)](screenshots/backlog.png) | [![Current sprint goal and progress in cards and points](screenshots/sprints.png)](screenshots/sprints.png) |

## Planning Poker

Choose **Estimate points** from a card menu, or open **Planning Poker** and select a story. Start the round and share the table link with board members.

Editors can choose a number, a question mark or a coffee break. They can change their vote while the round is open. Other participants see who has voted. Only your own screen shows your estimate before the reveal, so consider that when sharing your screen.

| Charlotte leads the round | Sam joins the same round |
| --- | --- |
| [![Charlotte sees her own estimate of five](screenshots/planning-poker.png)](screenshots/planning-poker.png) | [![Sam sees that Charlotte and Nora have voted, with both estimates hidden](screenshots/planning-poker-participant.png)](screenshots/planning-poker-participant.png) |

The host or a board manager can reveal the votes. Discuss the spread, vote again if needed, then choose the agreed estimate and select **Save to card**. The mean and median use numerical votes only.

## Import from Deck

From the board menu choose **Import from Deck**, review the counts and create a private copy. Keep the dialog open until the transfer finishes. Verify the copy before sharing it.

| Source data | Result in Planner |
| --- | --- |
| Columns and cards | The copy preserves order, descriptions, labels, dates, completion and supported dependencies. Deck cards become tasks. |
| Checklists | Supported Markdown checklist lines also become actionable checklist items. |
| Assignees and sharing | Your direct assignments carry over. Other assignee names become text. Grant team access separately. |
| Comments and files | You can include historical comments and readable attachments. The maximum is 20 MiB per file, subject to server limits. Review skipped items after import. |
| Archived and deleted work | Archived cards can be included. Deleted items and the activity history stay in Deck. |

The import reads the source board once. The two boards then evolve independently. You can continue to use the original board in Deck.

## Import from YouTrack

1. In **Planner → Boards**, open the board selector and choose **Import from YouTrack**.
2. Enter the HTTPS address of your YouTrack instance and a [permanent token](https://www.jetbrains.com/help/youtrack/devportal/Manage-Permanent-Token.html) with the YouTrack scope for an account that can read the board and its issues.
3. Choose a board and sprint. For a Kanban board with sprints disabled, choose the board's default sprint if one is shown.
4. Review the columns and card count, name the new board and choose **Create private copy**.

The copy includes column order, issue titles, descriptions, completion status, tags as labels and a link back to each issue. Recognised issue types include bugs, epics, stories and subtasks. Planner also copies supported priorities, due dates and story points. Component and environment values go into the card description. Cards without a matching column go into **Unmapped**.

Planner uses the first recognised type for each card and defaults to a task if none match. The preview lists extra or unsupported types that will be saved in the description. If the combined source link, metadata and description exceed 65,535 characters, the preview identifies the affected issues before you create the copy. Open the source link to read the full text.

Preview shows potential Nextcloud matches for YouTrack assignees visible to you. An exact match to your account by login or email keeps your assignment. Other assignee names stay in the card description so you can assign people after sharing the board. The imported board starts private. Comments, attachments and sprint history stay in YouTrack.

Standard YouTrack Cloud addresses work directly. For a custom Cloud domain or YouTrack Server, a Nextcloud administrator can choose **Allow address** in the import wizard or manage addresses under **Administration settings → OneSpace → YouTrack addresses**. Approval applies to that exact HTTPS base URL for all OneSpace users. Nextcloud's outbound connection policy applies.

Administrators can also set exact HTTPS base URLs in the `onespace_youtrack_urls` array in Nextcloud's `config/config.php`. Use lowercase hostnames and omit the trailing slash. The settings page lists these entries, and changes to them are made in the configuration file.

If an address has both a local approval and a server configuration entry, choose **Remove local approval** to revoke the OneSpace approval. The address remains available until the server configuration entry is also removed.

## Decide who can access the board

| Role | Access |
| --- | --- |
| Viewer | Read the board, watch a round, download files, export data and make a private copy. |
| Editor | Also manage work, comments, attachments and sprints, and vote in or host a round. |
| Manager | Also manage viewers and editors, change board settings and moderate rounds. |
| Owner | Also appoint managers and permanently remove items. |

When group and individual permissions overlap, the highest role applies. All members of an active board can see its archived cards and card trash. Treat board exports and private copies as separate copies of the information.

Administrators should back up the Nextcloud database and OneSpace app data together. The board records and file contents live in different places. A JSON or CSV export does not contain the attachment files themselves.
