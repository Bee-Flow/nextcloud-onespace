# Working on OneSpace

Edit the sources for the feature you are changing. The installable Nextcloud app lives in [onespace/](../onespace/). Build tools, tests and frontend source files stay outside that directory.

## Find the right module

| If you are changing | Start here |
| --- | --- |
| The header, launcher, routes, native app panes or optional panel | [layout.js](../src/layout.js) starts [the shell](../src/shell/workspace.js). The [navigation controls](../src/shell/chrome/) keep the app bar, search and keyboard handling separate from route changes. |
| Which Vue screen opens for a route | [home.js](../src/home.js) mounts [WorkspaceSuite.vue](../src/WorkspaceSuite.vue). It keeps previously opened views mounted and passes their active state. |
| Extension settings | [The settings entry point](../src/extensions.js) loads [admin components](../src/extensions/) only on the settings page. [ExtensionController](../onespace/lib/Controller/ExtensionController.php) delegates to [the extension services](../onespace/lib/Service/Extensions/). |
| Recent files, favorites, file actions or uploads | [home/](../src/home/) separates file loading and uploads from the table, recent cards and dialogs. |
| Create task in native Files | [file-actions.js](../src/file-actions.js) registers an action with Nextcloud Files. [task-draft.js](../src/shared/task-draft.js) passes the editable name and numeric ID to the task editor in memory. |
| Editor launches, sharing, versions and file state | [EditorSlot.vue](../src/shared/EditorSlot.vue) loads [editors.js](../src/editors.js) on first use. [DocumentWindow.vue](../src/editors/DocumentWindow.vue) owns navigation and [DocumentDesk.vue](../src/editors/DocumentDesk.vue) coordinates the active file. |
| Editor libraries and document actions | [library/](../src/editors/library/) contains template previews, recent files and shared files. The libraries and Home use the same [search field](../src/shared/FileSearch.vue) and [local filter](../src/shared/file-filter.js). [DocumentBar.vue](../src/editors/DocumentBar.vue) presents the document status and actions. [useDocumentSave.js](../src/editors/useDocumentSave.js) handles saving, copying and sharing. |
| Canvas and file formats | [diagrams/](../src/diagrams/), [whiteboards/](../src/whiteboards/) and [photoeditor/](../src/photoeditor/) own their rendering, format readers, history, tools and command validation. |
| Concurrent board edits | [useBoardSync.js](../src/editors/useBoardSync.js) coordinates writes and [merge-board.js](../src/editors/merge-board.js) combines independent changes. [EditorController.php](../onespace/lib/Controller/EditorController.php) resolves the current user's file and delegates storage and ephemeral collaboration to [the editor services](../onespace/lib/Service/Editors/). See [operational notes](editors.md). |
| Home schedule and daily work | [MyDay.vue](../src/tasks/MyDay.vue) uses the task collection owned by [WorkspaceSuite.vue](../src/WorkspaceSuite.vue). [useDaySchedule.js](../src/tasks/useDaySchedule.js) requests events for the selected local day. |
| Booking links and availability | [bookings/](../src/bookings/) contains the list, editor and preview. [availability.js](../src/bookings/availability.js) calculates bookable days. [draft.js](../src/bookings/draft.js) converts Calendar data and [validate-draft.js](../src/bookings/validate-draft.js) checks the editor fields. The public booking page also has a standalone script. |
| Planner navigation | [PlannerWorkspace.vue](../src/PlannerWorkspace.vue) keeps visited task and board views mounted. [PlannerSidebar.vue](../src/planner/PlannerSidebar.vue) uses [usePlannerNavigation.js](../src/planner/usePlannerNavigation.js) to switch views. |
| CalDAV tasks and assigned cards | [tasks/](../src/tasks/) separates DAV and iCalendar data, view filters, task actions, access checks and screen lifecycle. |
| Planner boards, cards or sprints | [planner/](../src/planner/) groups board controls under `board/`, card editing under `cards/` and sprints, reports and poker under `planning/`. Use `components/` for controls shared inside Planner. |
| Cross-feature UI, dates, translations and Nextcloud helpers | [shared/](../src/shared/) contains modules that can run without importing a feature. |

Use PascalCase for Vue components, `useName.js` for Vue composables and kebab-case for other JavaScript modules. Give relative imports their file extension. Keep local helpers with the feature that owns them. Put a helper in `shared/` when features genuinely need the same behaviour.

Feature code imports its own modules or `shared/`. My tasks also consumes the [Planner task adapter](../src/planner/tasks.js). This is the only supported import from one feature into another. The workspace entry files compose the features. [Architecture tests](../tests/architecture.mjs) check static imports for boundary violations, cycles and unreachable modules.

Planner has one app bar entry. Keep the internal keys `tasks` and `planner` distinct for navigation and extensions. [workspace-url.js](../src/shared/workspace-url.js) writes `#/planner/tasks` or `#onespace/planner/tasks` and accepts the old `#/tasks` and `#onespace/tasks` links. Board and card paths stay unchanged. [planner-path.js](../src/shared/planner-path.js) maps task filters, list IDs and board IDs to routes. Keep draft content out of URLs.

Use [the panel contract](extensions.md) for integrations. The provider owns its UI, branding, commands and network requests. OneSpace owns navigation, context and the panel lifecycle. A missing provider should leave the rest of the workspace usable.

## Follow a file into a task

[FileLibrary](../src/home/FileLibrary.vue) filters the current list in memory. [FileLookup](../src/home/FileLookup.vue) queries Nextcloud’s Files provider only on request, in pages of 20. It builds links from validated IDs and paths and discards results when the query or screen changes. Opening any Planner view directly skips the Home list request.

The Files entry point runs only in the integrated Files app. The Home menus use the same draft helper. The shell checks draft fields again on navigation. History contains only the task route. Closing the editor without saving discards the draft.

On save, [ical.js](../src/tasks/ical.js) writes the internal file URL to the standard VTODO `URL` property. [file-url.js](../src/tasks/file-url.js) recognises only canonical file links for the current installation. The editor preserves other imported URLs. A task provides no new file permissions.

Home mounts My day only when enabled. The visible view owns task refreshes. The two views share list revisions and the same conditional writes and undo checks. Task and event discovery can share a PROPFIND in the same tick. The CalDAV server expands recurring events within local midnight boundaries. Changing dates cancels obsolete event requests.

## Follow a Planner change

1. A component such as [CardEditor.vue](../src/planner/cards/CardEditor.vue) collects a draft. Keep input state separate from the loaded board.
2. [createPlanner](../src/planner/store/create-planner.js) composes the board index, filters, dialogs, synchronisation and actions. [api.js](../src/planner/api.js) sends the request.
3. [PlannerController](../onespace/lib/Controller/PlannerController.php) calls [PlannerService](../onespace/lib/Service/PlannerService.php), which coordinates storage and locks.
4. [Planner services](../onespace/lib/Service/Planner/) check access and validate mutations. `Board` dispatches commands, `BoardStructure` manages lists and labels, `Cards` and `CardPatch` handle card data, and `Planning` owns sprints and votes.
5. `BoardView` builds the response for the caller. Use the appropriate summary, detail or assigned-task projection to keep private votes and internal fields out of responses.

Match the PHP namespace and class name to the path under `onespace/lib/`. Register listeners in [Application.php](../onespace/lib/AppInfo/Application.php). Keep storage migrations in `Migration/` and event contracts in `Event/`.

## Change styles and generated files

| Edit | Rebuilt output |
| --- | --- |
| [Frame, app bar and launcher styles](../src/shell/chrome/styles/) | `onespace/css/shell.css` |
| [Header, quick access and theme styles](../src/shell/header/styles/) | `onespace/css/topbar.css` |
| [Native app styles](../src/shell/styles/) | `onespace/css/apps.css` |
| [Native Files layout, recommendations and rows](../src/shell/files/styles/) | `onespace/css/files.css` |
| [Extension settings](../src/extensions/) and [entry point](../src/extensions.js) | `onespace/css/extensions.css` and `onespace/js/extensions.js` |
| [Home styles](../src/home/styles/) | `onespace/css/home.css` |
| [Board and sprint styles](../src/planner/styles/) | `onespace/css/planner.css` |
| [Task views and shared Planner navigation](../src/tasks/styles/) | `onespace/css/tasks.css` |
| [Booking links workspace styles](../src/bookings/styles/) | `onespace/css/bookings.css` |
| [Editor entry point](../src/editors.js), components and imported styles | `onespace/js/editors.js` and `onespace/css/editors.css` on first use of an editor |
| [Files actions](../src/file-actions.js) | `onespace/js/file-actions.js` on native Files pages only |
| [layout.js](../src/layout.js), [home.js](../src/home.js) and their imports | `onespace/js/layout.js` and `onespace/js/home.js` |

Import editor or extension settings styles in the corresponding Vite entry point or component. Register new shell, Home, Planner, task and booking workspace stylesheets once in [scripts/styles.mjs](../scripts/styles.mjs). Their order determines the cascade. The remaining files in `onespace/css/` and `onespace/js/bookings-public.js` are handwritten. Include rebuilt assets in the same change as their sources so an installation from the repository works without Node.js.

## Verify a change

Run `node tests/workspace-ux.mjs` to exercise the workspace in Playwright. The [fixture](../tests/workspace/fixture.mjs) builds the Home and layout entry points once. Each call to `fixture({ width: 390, lang: 'nl', dark: true })` creates a separate browser page with [simulated Nextcloud responses](../tests/workspace/mock-nextcloud.mjs). Close it in a `finally` block.

Keep new workspace scenarios under [tests/workspace/](../tests/workspace/). Register independent scenarios in the [runner](../tests/workspace-ux.mjs). Use the [mobile workflow](../tests/workspace/mobile.mjs) for checks that need to keep drafts and settings across app switches.

Run `node tests/planner-ui-offline.mjs` to check Planner in isolation. The [runner](../tests/planner-ui-offline.mjs) executes [the scenarios](../tests/planner/) in order using one browser session and shared board edits. The [fixture](../tests/planner/fixture.mjs) intercepts all requests, including YouTrack imports. Add `--full` for more layouts and a 1,500-card board. Set `PLANNER_SHOTS` to a directory to capture screenshots.

Run `node tests/editor-library.mjs` after rebuilding the editor assets. The [offline scenarios](../tests/editors/offline/) load the packaged code with simulated Nextcloud responses and check the libraries, file picker and sharing dialog. Set `LIBRARY_SHOTS` to a directory to capture screenshots.

- Run `npm ci` on Node.js 24. Use `npm run format` to apply the repository's JavaScript and Vue formatting rules.
- Add focused tests in [tests/unit/](../tests/unit/) and run `npm run test:unit`. Use a browser test for interactions between components.
- Run `npm run lint` for formatting, ESLint, import boundaries, file sizes and PHP class paths. Split code by responsibility when a limit is reached.
- When a translated string changes, run `npm run i18n -- sync en`, review the catalogue and run `npm run i18n -- check en`.
- Run `npm run package` before `npm test` so browser tests exercise the rebuilt app. Follow the [test guide](installation.md#verify-a-build) for the disposable Nextcloud tests and other browsers.

The project allows 350 nonblank lines per handwritten frontend module, PHP class or stylesheet. ESLint also skips comment-only lines in JavaScript and Vue. For frontend functions the limits are 50 statements, four nested blocks and cyclomatic complexity 25. These are review thresholds. Prefer a cohesive function over a chain of tiny helpers created just to meet a number.
