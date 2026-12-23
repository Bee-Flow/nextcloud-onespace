# Diagrams

Use OneSpace to map a service, explain an approval process or document a network. Save an editable `.drawio` file in Nextcloud, download an editable Visio copy, or export individual pages for readers and graph tools.

## Start a diagram

1. Open **Diagrams** and choose **Cloud architecture**, **Flowchart**, **Network**, **Delivery pipeline**, **Swimlanes**, **Organization chart** or a blank canvas. A template fills an empty page. Use **Add page** to try another template in the same file.
2. Open **Library** and search for a system, shape or role. Try `k8s`, `PostgreSQL`, `VPN` or `queue`. The search covers both tabs. Under **Systems**, choose **System card** for an icon with a name and optional subtitle or **Standalone icon** for a symbol with its name underneath.
3. Click a result to insert it or drag it to the desired position. Double-click the object to change its name. **Properties** also lets you replace the icon, change the subtitle, set colors, adjust text and specify exact dimensions.
4. Drag the blue arrow on a selected shape to another shape. You can also choose **Connect**, then pick the two endpoints on the canvas or in the object list. Select the connection to edit its label, endpoints, arrows, line style and straight or orthogonal route. Drag the blue diamond to route the line around another shape. You can also use **Add bend point** in **Properties**, enter exact coordinates, or choose **Restore automatic routing**.
5. Give the diagram a filename, choose a Nextcloud folder and save. Save again after editing. **Export** downloads a file to your device and leaves the Nextcloud save status unchanged.

To reopen a diagram, browse Nextcloud Files or choose a supported local document. Anyone who can view the file can inspect objects and export a copy. Editing an existing file requires write access. If the stored version changes while you work, keep your changes in a new copy. Diagram edits are local to your session until saved. The editor has no live multi-user merge.

## Arrange objects and pages

- Click a shape or connector, or find it in **Properties → Objects** by label, subtitle, icon or ID. This list also reaches overlapping objects. Hold **Shift**, **Ctrl** or **⌘** to change the selection, or drag across an empty area to select shapes.
- Use the eight handles to resize a shape. **Grid and snapping** rounds movements to a ten-unit grid and shows nearby alignment guides. Hold **Alt** while dragging to bypass snapping.
- Select multiple shapes to align them, distribute three or more shapes or choose **Frame selection**. Drag a group by its title or border to move fully enclosed objects with it. Editing the frame's position, aligning it or duplicating it also carries its contents and internal bends. A copy can extend the page to make room. Move a child out of the frame to detach it. **Select contents** selects enclosed objects. Deleting a frame leaves those objects on the page. Deleting a shape also removes its attached connectors.
- Automatic orthogonal connectors look for a short path around intervening shapes and earlier connector labels. Parallel and return connections use separate paths when there is room. Lines can cross frames, swimlanes and other lines. Moving a shape recalculates the path. The editor can wrap a caption between two cards or place it along a clear section of the line. On crowded pages the search stops after a limited number of steps and a line or label can still overlap another object. A straight line or a manual bend takes priority.
- **Auto layout** arranges the whole page left to right, top to bottom or in a grid. It preserves top-level titles and moves frames as units. Diagrams without links use a grid. Cycles, intersecting routes and long labels may need manual adjustments. The page can expand to fit the result. Undo restores the previous size and positions.
- **Pan canvas** or a middle-button drag moves around an enlarged page. Pinch with two fingers or hold **Ctrl** or **⌘** while scrolling to zoom around a point. Use **Zoom to selection** to inspect a small part of a diagram and **Fit page** to return to the overview.
- Click an empty area and open **Properties** to rename or resize a page. **Duplicate page** creates an independent copy. **Delete page** asks before removing a page and is available when more than one page exists.
- On small screens the library and properties panel open over the canvas. Close a panel to work on the drawing. Long labels can wrap or end with an ellipsis. Enlarge the shape or read the full text in **Properties**.

## Keyboard controls

Focus the canvas to use these shortcuts. Use the standard text editing shortcuts while typing in fields.

| Keys | Action |
| --- | --- |
| `[` or `]` | Select the previous or next object |
| **Enter** or **F2** | Edit the selected label |
| **Shift + Enter**, **Enter**, **Esc** | Insert a line break, finish editing or restore the original label |
| **Arrow keys**, **Shift + Arrow keys** | Move selected shapes by one or ten units |
| **C** | Connect shapes. Use the arrow keys or `[` and `]` to highlight a shape. Press **Enter** to confirm each endpoint. **Esc** cancels and keeps the source selected. |
| **V** | Return to the selection tool |
| **Delete** or **Backspace** | Delete selected objects and attached connections |
| **Ctrl/⌘ + A** | Select everything on the page |
| **Ctrl/⌘ + C**, **X**, **V**, **D** | Copy, cut, paste or duplicate shapes, including links between copied shapes. To cut a selected connector, select both of its endpoints too. |
| **Ctrl/⌘ + Z**, **Ctrl/⌘ + Shift + Z** or **Ctrl/⌘ + Y** | Undo or redo |
| **+**, **−**, **0** | Zoom in, zoom out or fit the page |

The editor keeps up to 60 undo steps and an internal clipboard for the current document. Reopening the file starts a new history.

## Files and compatibility

| Format | Open | Export | Scope |
| --- | --- | --- | --- |
| `.drawio` | Yes | Yes | All pages in editable, uncompressed [draw.io XML](https://www.drawio.com/docs/reference/file-format/). The importer also reads compressed pages and a bare `mxGraphModel`. |
| `.xml` | Yes | Via `.drawio` | Draw.io XML only. Use the diagram file picker to select an XML document. |
| `.drawio.svg` | Yes | Yes | The exported SVG contains the current page and embedded editable draw.io data. Opening requires an SVG with diagram XML in its `content` attribute. |
| `.graphml` | Yes | Yes | One flat graph representing the current page, with standard [GraphML](https://www.yworks.com/xml/schema/graphml/1.1/graphml.xsd) scalar keys and data. |
| `.vsdx` | Yes | Yes | **Visio (.vsdx) · all pages** creates a separate drawing with native shapes, labels and attached connectors. |
| `.png` | No | Yes | A raster image of the current page, normally at twice the page dimensions, with a maximum of 4096 pixels per side. |

**Keep the source document.** Opening `.xml`, `.drawio.svg`, `.graphml`, `.vsdx` or a `.drawio` that cannot be reproduced by the editor prepares a separate `.drawio` copy. Review the conversion before sharing it. Only a previously opened, editable native diagram can be saved over the checked source revision.

- Draw.io imports preserve supported shapes, text, attached edges and common styles. HTML labels become plain text. Text from visible child labels stays with its connector. A bend inside a group uses the group's origin. The importer flattens group coordinates and skips hidden elements, unsupported metadata, external images, dangling links and self-links. One intermediate bend point per connector is supported. Automatic detours stay editable and are recalculated by the viewer. More complex paths use automatic routing. Custom stencils, alignment, fonts, exact routes and styling can differ in another editor.
- GraphML exports store IDs, endpoints, direction, labels, icon IDs, subtitles, geometry and style in scalar fields. Graph tools decide which attributes to display. The importer recognizes selected [yEd shape properties](https://www.yworks.com/xml/schema/graphml/1.1/doc/http___www.yworks.com_xml_graphml/element/ShapeNode.html), supplies grid positions for missing coordinates and rejects multiple or nested graphs, layers, ports, hyperedges and self-loops. Custom application metadata is omitted.
- A [Visio drawing](https://learn.microsoft.com/en-us/office/client-developer/visio/introduction-to-the-visio-file-formatvsdx) exported from OneSpace uses editable geometry and text on each page. Icon cards are groups with a local PNG symbol and editable text. The icon itself is a picture. OneSpace also records the built-in symbol ID and one custom bend point to support reopening the copy. Fonts, line routing, text wrapping and arrowheads can differ between readers. Export has been checked with libvisio and by reopening the result in OneSpace. Desktop Microsoft Visio has not been tested.
- Visio import reads pages, common master shapes, dimensions, text, basic fills and strokes, plus attached connectors. Named groups can become single objects. Other groups can be flattened. Custom geometry, rotation, formulas, themes, layers, data links, media, macros and unattached lines can be omitted or approximated. Binary `.vsd`, macro-enabled drawings, stencils and templates are unsupported.
- The source file limit is 12 MiB. Compressed page and Visio XML processing allow 24 MiB of cumulative expansion and 12 MiB per XML part. The archive limit is 1536 entries. A diagram supports 24 pages, 1200 shapes and connectors combined per page, 4000 per document and 12000 units per side. Labels have a 1024-character limit and subtitles a 120-character limit. The editor also checks the size of escaped labels and embedded icon data before accepting changes.
- The browser reads the drawing locally. Imports reject XML document type declarations, entities and stylesheet instructions. The editor renders validated model values, uses bundled icon paths and does not request external diagram resources.

## Bee Flow panel

When the installed panel is active, it can inspect a bounded summary of the visible document. The summary contains page IDs and names for visible tabs, counts, visible selection, editing permissions and at most 40 current-page objects in the viewport, selected objects first. Connectors require both endpoints in view. Search queries, other pages’ objects and active drafts stay outside the summary. During a drag or field edit the panel receives a pending status and no objects, and commands pause. Each label is limited to 160 characters in the summary. A truncation flag indicates omitted data.

The host checks the active document, permission, current revision and referenced IDs before applying a command. The panel accepts an object of arguments encoded in up to 500 JSON characters. Unknown keys, unsupported types, malformed colors and invalid references are rejected. Commands edit the in-memory document. This interface cannot save, share, send, publish or delete a Nextcloud file.

| Command | Arguments and effect |
| --- | --- |
| `diagram.openPage` | `id` opens an existing page. Available in read-only mode. |
| `diagram.select` | `ids` selects distinct visible object IDs. An empty array clears the selection. Available in read-only mode. |
| `diagram.addPage` | `name` creates a blank page. |
| `diagram.template` | `name` is one of `architecture`, `flowchart`, `network`, `delivery`, `swimlane` or `organization`. The current page must be empty. |
| `diagram.addShape` | A supported `type` plus optional label, dimensions and style adds one shape. |
| `diagram.updateShape` | An existing shape `id` and fields to change. |
| `diagram.addConnector` | `from` and `to` are distinct existing shape IDs. Optional fields control the label, route, arrows and stroke. |
| `diagram.updateConnector` | An existing connector `id` and fields to change, including endpoints. |
| `diagram.deleteSelection` | `ids` must match the complete selection. Also removes connectors attached to deleted shapes. |
| `diagram.undo`, `diagram.redo` | An empty argument object moves through the available edit history. |

Shape types are `process`, `terminator`, `decision`, `data`, `database`, `document`, `subprocess`, `preparation`, `delay`, `ellipse`, `cloud`, `server`, `screen`, `actor`, `note`, `text`, `system`, `symbol`, `heading`, `zone` and `lane`. Shape positions use integer `x` and `y` coordinates. Width `w` and height `h` must be at least 24 units. The shape must fit on the page. `fontSize` accepts 8 through 48. `bold` and `dashed` are booleans. `fill`, `color` and `stroke` accept six-digit hex colors such as `#24558e`. Fill also accepts `none`.

Set `icon` on a `system`, `zone` or `symbol` using an ID in the [bundled icon library](../src/diagrams/icons.js), such as `github`, `kubernetes`, `postgresql`, `redis`, `server`, `queue` or `firewall`. Use `detail` for one line of secondary text on a system card or heading. Both shapes and connectors support `label`, `stroke`, `strokeWidth` from 1 through 8 and `dashed`. Connectors accept `route` values `straight` or `orthogonal` and `arrows` values `none`, `end` or `both`. Supply `bendX` and `bendY` as page coordinates to set one intermediate bend point. Set both to `null` to restore automatic routing.

## Icon credits

The library combines original service and infrastructure symbols with 42 [Font Awesome Free 7.3.1](https://fontawesome.com/license/free) brand icons by Fonticons, Inc., used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The brand paths are scaled and colored for identification. The Redis tile uses an original stacked-storage symbol. Product names and marks belong to their respective owners. Their presence does not imply endorsement. Draw.io, Visio, SVG and PNG exports containing Font Awesome marks carry attribution in the image data or metadata.
