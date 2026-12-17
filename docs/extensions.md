[OneSpace](../README.md) / [Installation](installation.md)

# Optional workspace panels

OneSpace supplies navigation and a single optional panel slot. A separate Nextcloud app can provide the panel for selected users. Disabling that app leaves Home, Files, Calendar, My tasks and Planner available under their usual permissions.

The repository contains the workspace and the panel interface. An assistant provider is responsible for its own UI, authentication, user consent, tools, data handling and service connections. The Bee Flow assistant and its connector are distributed separately. The identifiers `beeflow_mail` and `beeflow_agenda` in the navigation code support existing mail and calendar apps.

See [Bee Flow inside OneSpace](bee-flow.md) for an example of a provider, its sharing controls and optional editor tools.

## Register a provider

1. Register a Nextcloud event listener for [`OCA\OneSpace\Event\RegisterPanelEvent`](../onespace/lib/Event/RegisterPanelEvent.php). Check the event's `user` against the provider's access rules. Skip registration if the user cannot use the service.
2. Call `register` with the provider app ID, the target Nextcloud navigation entry ID, a short route alias, a display name, an icon URL and localised action labels. The first accepted registration stops event propagation. The target must be available to the current user.
3. Ship `js/assistant.js` and `css/integrations.css` in the provider's own app directory. [LayoutListener](../onespace/lib/Listener/LayoutListener.php) checks that the provider is enabled for the user and resolves its installed assets. The [browser loader](../src/shared/workspace-panel.js) checks the navigation entry, same-origin URLs, script path and version before importing the module.

The provider module exports `apiVersion = 1` and a synchronous `connect(host)` function. Return an object implementing `change`, `open`, `draft`, `suspend`, `resume` and `setEnabled`. The [workspace host](../src/shell/panel-host.js) calls these hooks as the user switches apps or changes preferences. A missing module, incompatible API or failing hook leaves native navigation usable.

## Handle contextual actions

The available label keys are `file`, `task`, `card`, `mail` and `spreed`. Omit a key to hide that action. A user action can pass a context kind, a title and an optional link to `draft`. Treat the values as untrusted display data. Check permissions again before reading a resource or performing any action.

A provider runs JavaScript in the signed-in workspace. Install only reviewed providers, respect each user's sharing choices and stop background work when suspended or disabled.

[Panel checks](../tests/unit/workspace-panel.mjs) cover invalid entries and unexpected URLs. [Workspace tests](../tests/workspace-ux.mjs) use a local sample provider and require no assistant service.
