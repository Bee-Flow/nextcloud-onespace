# Working on OneSpace

Edit the sources for the feature you are changing. The installable Nextcloud app lives in [onespace/](../onespace/). Build tools, tests and frontend source files stay outside that directory.

## Find the right module

| If you are changing | Start here |
| --- | --- |
| The header, launcher, routes, native app panes or optional panel | [layout.js](../src/layout.js) starts [the shell](../src/shell/workspace.js). Each subsystem owns its event handlers and state. |
| Which Vue screen opens for a route | [home.js](../src/home.js) mounts [WorkspaceSuite.vue](../src/WorkspaceSuite.vue). It keeps previously opened views mounted and passes their active state. |
| Extension settings | [The settings entry point](../src/extensions.js) loads [admin components](../src/extensions/) only on the settings page. [ExtensionController](../onespace/lib/Controller/ExtensionController.php) delegates to [the extension services](../onespace/lib/Service/Extensions/). |
| Recent files, favorites, file actions or uploads | [home/](../src/home/) separates file loading and uploads from the table, recent cards and dialogs. |
| Booking links and availability | [bookings/](../src/bookings/) contains the list, editor, preview, schedule and booking rules. The public booking page also has a standalone script. |
| CalDAV tasks and assigned cards | [tasks/](../src/tasks/) separates DAV and iCalendar data, view filters, task actions, access checks and screen lifecycle. |
| Planner boards, cards or sprints | [planner/](../src/planner/) groups board controls under `board/`, card editing under `cards/` and sprints, reports and poker under `planning/`. Use `components/` for controls shared inside Planner. |
| Cross-feature UI, dates, translations and Nextcloud helpers | [shared/](../src/shared/) contains modules that can run without importing a feature. |

Use PascalCase for Vue components, `useName.js` for Vue composables and kebab-case for other JavaScript modules. Give relative imports their file extension. Keep local helpers with the feature that owns them. Put a helper in `shared/` when features genuinely need the same behaviour.

Feature code imports its own modules or `shared/`. My Tasks also consumes the [Planner task adapter](../src/planner/tasks.js). This is the only supported import from one feature into another. The workspace entry files compose the features. [Architecture tests](../tests/architecture.mjs) check static imports for boundary violations, cycles and unreachable modules.

Use [the panel contract](extensions.md) for integrations. The provider owns its UI, branding, commands and network requests. OneSpace owns navigation, context and the panel lifecycle. A missing provider should leave the rest of the workspace usable.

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
| [Shell styles](../src/shell/styles/) | `onespace/css/apps.css` |
| [Extension settings](../src/extensions/) and [entry point](../src/extensions.js) | `onespace/css/extensions.css` and `onespace/js/extensions.js` |
| [Home styles](../src/home/styles/) | `onespace/css/home.css` |
| [Planner styles](../src/planner/styles/) | `onespace/css/planner.css` |
| [layout.js](../src/layout.js), [home.js](../src/home.js) and their imports | `onespace/js/layout.js` and `onespace/js/home.js` |

Register a new stylesheet once in [scripts/styles.mjs](../scripts/styles.mjs). Its position determines the cascade. Other files in `onespace/css/` and `onespace/js/bookings-public.js` are handwritten. Include rebuilt assets in the same change as their sources so an installation from the repository works without Node.js.

## Verify a change

- Run `npm ci` on Node.js 22. Use `npm run format` to apply the repository's JavaScript and Vue formatting rules.
- Add focused tests in [tests/unit/](../tests/unit/) and run `npm run test:unit`. Use a browser test for interactions between components.
- Run `npm run lint` for formatting, ESLint, import boundaries, file sizes and PHP class paths. Split code by responsibility when a limit is reached.
- When a translated string changes, run `npm run i18n -- sync en`, review the catalogue and run `npm run i18n -- check en`.
- Run `npm run package` before `npm test` so browser tests exercise the rebuilt app. Follow the [test guide](installation.md#verify-a-build) for the disposable Nextcloud tests and other browsers.

The project allows 350 nonblank lines per handwritten frontend module, PHP class or stylesheet. ESLint also skips comment-only lines in JavaScript and Vue. For frontend functions the limits are 50 statements, four nested blocks and cyclomatic complexity 25. These are review thresholds. Prefer a cohesive function over a chain of tiny helpers created just to meet a number.
