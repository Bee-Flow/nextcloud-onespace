[OneSpace](../README.md) / [Installation](installation.md)

# Optional workspace panels

OneSpace supplies navigation and a single optional panel slot. A separate Nextcloud app can provide the panel for selected users. Disabling that app leaves Home, Files, Calendar and Planner (including My tasks) available under their usual permissions.

The repository contains the workspace and the panel interface. An assistant provider is responsible for its own UI, authentication, user consent, tools, data handling and service connections. The Bee Flow assistant and its connector are distributed separately. The identifiers `beeflow_mail` and `beeflow_agenda` in the navigation code support existing mail and calendar apps.

See [Bee Flow inside OneSpace](bee-flow.md) for an example of a provider, its sharing controls and optional editor tools.

## Install Bee Flow from OneSpace

Starting with OneSpace 2.7, a Nextcloud administrator with access to OneSpace can install the optional panel directly from [Bee Flow's GitHub releases](https://github.com/Bee-Flow/Bee-Flow/releases?q=onespace-extension-v). The panel is a separate Nextcloud app called `onespace_beeflow`. It uses its own signing key and does not go through the Nextcloud App Store.

1. In Nextcloud, open **Administration settings → OneSpace → Extensions**. You can also follow **Manage extensions** in OneSpace's **Appearance** dialog.
2. Select **Install** next to **Bee Flow Assistant**. Check the version and source. This step only checks for a release.
3. Choose **Selected groups** for a pilot and review the group names. To grant access more broadly, select **Everyone with access to OneSpace**.
4. Select **Install extension** and confirm your Nextcloud password when asked. Reopen OneSpace or reload the tab.

For the panel to appear, the user must also have access to OneSpace, AppAPI and the Bee Flow service through its connector. You can prepare the extension before the service is ready. Installing the panel does not install a connector or start a service. See the [extension source and setup](https://github.com/Bee-Flow/Bee-Flow/tree/main/nextcloud-onespace-extension) for details.

### Manage an installation

| Action | What changes |
| --- | --- |
| **Check for updates** | Shows the available version. Select **Install update** to replace the files and keep the current access and enabled state. |
| **Manage access** | Changes the groups that may use the panel. Existing OneSpace and service permissions still apply. |
| **Disable** | Hides the panel and blocks its document endpoints. Its files stay in place. |
| **Remove extension** | Removes the managed panel files and its registration. The service, connector and conversations stay in place. OneSpace remembers the installed version to prevent downgrades. |

If a server administrator installed the extension manually or changed its files, OneSpace leaves those files alone. You can still disable an active panel. To switch to managed installation, record the allowed groups, back up the existing files, disable the app and move its directory outside the apps path. Reinstall through OneSpace, then verify access with an allowed account and an excluded account.

### Server requirements

Use Nextcloud 35 with PHP Zip and Sodium, a writable Nextcloud apps directory and HTTPS access to `api.github.com`, `github.com`, `release-assets.githubusercontent.com` and `objects.githubusercontent.com`. Opening or refreshing the settings checks local state only. The server contacts GitHub when the administrator requests a version or downloads an install or update. No GitHub token is required.

If GitHub temporarily limits version checks, a new installation can use the version listed in the OneSpace catalogue. The installer shows a notice and verifies the same signature before installing. Existing installations must wait for a fresh update check. OneSpace never offers a version older than one it previously installed.

To block downloads, set `'onespace.extensions.enabled' => false,` in Nextcloud's `config/config.php`. OneSpace also respects `'has_internet_connection' => false`. Use the same settings page to disable or remove an existing managed extension while downloads are off. For read-only deployments or instances with separate app directories on multiple nodes, distribute the extension as part of your server deployment.

### Package verification

The [catalogue](../onespace/lib/Service/Extensions/Catalog.php) fixes the provider ID, repository, version floor and Ed25519 public key. An administrator cannot enter a custom URL or upload a ZIP. The [release client](../onespace/lib/Service/Extensions/ReleaseFeed.php) looks for tags such as `onespace-extension-v1.2.0`, verifies a detached signature over the ID, version and exact ZIP bytes, then passes the archive to the [package validator](../onespace/lib/Service/Extensions/PanelPackage.php). The extension runs as server code with the web server's privileges. Only install it if you trust the publisher.

OneSpace checks the file list and Nextcloud compatibility in a staging directory. If registration fails, it attempts to restore the previous files and settings. If recovery is incomplete, check the Nextcloud log for the recovery directory before attempting another change. Never delete a recovery directory before verifying the restored version and access.

## Register a provider

1. Register a Nextcloud event listener for [`OCA\OneSpace\Event\RegisterPanelEvent`](../onespace/lib/Event/RegisterPanelEvent.php). Check the event's `user` against the provider's access rules. Skip registration if the user cannot use the service.
2. Call `register` with the provider app ID, the target Nextcloud navigation entry ID, a short route alias, a display name, an icon URL and localised action labels. The first accepted registration stops event propagation. The target must be available to the current user.
3. Ship `js/assistant.js` and `css/integrations.css` in the provider's own app directory. [LayoutListener](../onespace/lib/Listener/LayoutListener.php) checks that the provider is enabled for the user and resolves its installed assets. The [browser loader](../src/shared/workspace-panel.js) checks the navigation entry, same-origin URLs, script path and version before importing the module.

The provider module exports `apiVersion = 1` and a synchronous `connect(host)` function. Return an object implementing `change`, `open`, `draft`, `suspend`, `resume` and `setEnabled`. The [workspace host](../src/shell/panel-host.js) calls these hooks as the user switches apps or changes preferences. A missing module, incompatible API or failing hook leaves native navigation usable.

## Handle contextual actions

The available label keys are `file`, `task`, `card`, `mail` and `spreed`. Omit a key to hide that action. A user action can pass a context kind, a title and an optional link to `draft`. Treat the values as untrusted display data. Check permissions again before reading a resource or performing any action.

A provider runs JavaScript in the signed-in workspace. Install only reviewed providers, respect each user's sharing choices and stop background work when suspended or disabled.

[Panel checks](../tests/unit/workspace-panel.mjs) cover invalid entries and unexpected URLs. [Workspace tests](../tests/workspace-ux.mjs) use a local sample provider and require no assistant service.
