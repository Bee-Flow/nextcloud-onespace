[OneSpace](../README.md) / [Working in OneSpace](workspace.md)

# Working with the editors

Choose **All apps** and open [Diagrams](diagrams.md), [Photo editor](photo-editor.md) or [Whiteboards](whiteboards.md). Each library offers examples, recently used files and files shared with you. Save a local document in Files to make it available on another device.

Select **Recent** or **Shared with me** and press **/** to filter the displayed files by name or folder. Press **Escape** to clear the filter. Choose **Open from Files** to browse the rest of your folders.

Use **New diagram** or **New whiteboard** to start with a blank canvas. On narrow screens, choose **Show more** beside **Templates** to reveal the remaining examples.

| Editor | What opens | What Save does |
| --- | --- | --- |
| Diagrams | GraphML, legacy diagram XML, editable SVG and Visio .vsdx | Saves all pages in an editable .graphml file. Only a native diagram that can be read back faithfully can replace the existing file. Use Export to make a .vsdx copy. |
| Photo editor | JPEG, PNG and WebP | Renders a new PNG in the folder you choose. The source and its access permissions stay intact. Review your destination folder before sharing a redacted photo. |
| Whiteboards | OneSpace .osboard files. Use Templates to bring in supported Excalidraw content. | Creates a board in Files, then synchronizes subsequent edits to that board. Local copies and unsaved boards have no live participants. |

Use the file menu in Files for supported extensions. For general XML, open the file from the Diagrams library. A filename can be used only once in a folder. To make a checkpoint, choose **Save a copy** and give the file a different name. You will work in the new copy from then on.

## Invite people

1. Save your document. Choose **Share** and search for a local user. Use the arrow keys to browse results and press **Enter** to select a person. Check the account ID if names match. Choose **Can view** or **Can edit**, then confirm with **Share**.
2. **Copy link** gives you a workspace URL. It grants no permissions. The recipient needs access to OneSpace and the same Nextcloud file.
3. Manage groups, change permissions or revoke a share in Files. If you cannot invite someone from the editor, ask the file owner to review the share there. The editor respects the server's sharing policy.

A board is shared work. Posted comments and votes become part of the file. **Present my view** allows others to follow your viewport. Following is opt-in. You can hide your pointer. Presence information expires after you leave.

## Recover a change

- **Compare** shows both versions when two people edit the same object. Choose whether to keep both or use the shared version for each conflict. Independent edits remain. **Save a copy** keeps your local work in a separate file.
- If the connection drops, leave the editor open. It retries and reconciles automatically. When prompted, sign back in to the original account in a separate tab and select **Try again**. A different signed-in user cannot submit the first account's draft.
- If your access changes to view-only during an edit, shared writes stop. Where available, save a private copy. If access is revoked entirely, the editor hides the file. Keep the tab open during a temporary photo permission change.
- With Nextcloud Versions enabled, open **More options → Version history** and choose a date. The earlier document opens in a separate tab as an unsaved copy. Save it under a new name. The original, its collaborators and the current session remain in place. Available versions depend on retention and storage settings.

Unsaved changes are in memory. An open tab can outlive a network interruption, but a crash, closing a tab or clearing the session can lose work. Diagram and photo editors do not merge parallel edits. When a diagram changes elsewhere, save your version as a separate copy.

## Before a team rollout

1. Install the package on a test instance of Nextcloud 35. Enable it for a pilot group. Verify access for an owner, an editor, a viewer and a person outside the share. Keep Nextcloud transactional file locking enabled. Test any external storage or encryption backend separately.
2. Use a distributed cache shared by the web workers for presence and the workshop countdown. Test locking and cache availability across hosts. Without these live controls, a board can still synchronize through Files. An unsaved board's timer is local.
3. Check web server and PHP upload and request size limits. Allow for JSON escaping in addition to the file size. Limits are 4 MiB and 2,000 objects per board, 12 MiB for diagram imports, and 32 MiB, 8,192 pixels per edge and 24 megapixels for photos. See the format guides for conversion details.
4. Test recovery from a simultaneous edit, a disconnected user and a revoked share. Verify your backup, restore and version retention policy. Monitor PHP capacity, storage latency, lock contention and file version growth during a representative team workshop. The roster displays up to 100 account entries. This cap does not guarantee a particular deployment's capacity.
5. The optional [Bee Flow extension](bee-flow.md#work-in-an-editor) has its own access controls. Verify the panel under each policy with a test account. The three editors work without that service.

## How synchronization works

Nextcloud Files holds the authoritative file. Each revision check reads the current document and hashes its contents, even when the size and ETag are unchanged. This costs a storage read on each poll. When the digest matches the browser's revision, the response omits the document. Writes check the digest while holding an application lock and a storage lock. A stale revision or a busy file causes a refresh. The editor can merge changes to different objects, independent properties, votes and replies. It pauses on incompatible edits. Board saves use Files hooks, including versioning when enabled.

Background reads adapt to activity, presentation mode and participant count. They pause in hidden tabs without pending edits. Small changes use a bounded delta over HTTP. The server validates and stores the complete resulting board. The short-lived change index stores revision digests and changed object identifiers. If the index cannot connect the browser's revision to the current file, the browser receives a complete snapshot. The separate presence cache keeps names, pointers and any voluntarily presented viewport for up to 18 seconds per heartbeat. A timer has its own lifetime.

To reproduce the integrated checks, build the app and run `npm run test:editors` with Docker and the Playwright browser installed. This creates disposable Nextcloud, PostgreSQL and Redis containers and uses synthetic users. See [Verify a build](installation.md#verify-a-build).
