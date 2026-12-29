[OneSpace](../README.md) / [Working in OneSpace](workspace.md)

# Photo editor

Open **Photo editor** in OneSpace. Try the sample landscape, open a photo from Nextcloud Files or choose a file from your device. Editing and rendering happen in the browser. A local photo stays on your device until you save it to Nextcloud.

With the OneSpace layout enabled in **Photos**, open a photo and select the **Edit** pencil. The editor opens the photo currently on screen, even after you browse to another image. Choose **Save a copy** to keep your original unchanged.

## Remove an object or fill a black rectangle

1. Open **Retouch**. **Rectangle** and **Smart fill** are selected when you start.
2. Drag around the entire object with a small margin. Release to see the fill. Leave some background outside the selection.
3. Switch between **Before** and **After**. Use the eye button to hide the selection edge and inspect the join at **1:1**.
4. Choose **After** and **Apply Smart fill**. Use **Undo** to reverse the edit, or **Save a copy** to keep it in Files and start a fresh undo history.

If you already drew a rectangle in **Redact**, choose **Smart fill** there. For the most recently applied black rectangle, use **Fill last redaction**. **Cancel** keeps that rectangle covered. Reopening an exported file flattens the rectangle into the image, so select it again with **Retouch**.

Smart fill estimates the background from nearby pixels on this device. It works best on flat colors and gradients. Busy textures, lettering and faces may look smooth or incomplete. The tool cannot recover hidden information. Use **Redact** when protecting private details. [Compare the original and the preview](screenshots.md#diagrams-whiteboards-and-photo-editor).

## Select and refine

| Tool | How to use it |
| --- | --- |
| **Rectangle** | Drag a box or expand **Selection in pixels** and enter its size and position. |
| **Magic lasso** | Trace the edge of a subject and release. Adjust **Edge snap** to follow nearby contrast. Set it to zero for a freehand lasso. |
| **Magic wand** | Click a color and adjust **Tolerance**. Clear **Contiguous pixels only** to include matching areas elsewhere in the image. |
| **Brush** | Click a spot or paint a stroke. Adjust the brush size to control its width. |

Choose a new selection, add with **+** or subtract with **−**. Hold **Shift** or **Alt** while drawing for the same add and subtract actions. Use **Invert** to select everything outside the current area. For example, trace a subject with **Magic lasso**, invert the selection and select **Erase** to make its background transparent. Save as PNG to retain transparency.

**Blur** softens detail, **Pixelate** groups pixels into blocks and **Color** paints the selected area with a solid color. These effects change the photo beneath captions and redactions. Use **Before** and **After** to review a pending retouch. **Compare** in the top toolbar compares lighting and filters.

## Prepare a photo for sharing

1. **Crop** to set the composition. Rotate or flip first, then choose a ratio. Use **Swap** for portrait orientation. Drag the corners or enter exact dimensions and offsets. Choose **Crop** to apply.
2. **Adjust** the light and color. Start with **Auto light**, then fine-tune by dragging a slider or entering a value from −100 to 100. Use the reset arrow beside a changed value to restore that slider to zero. A change of 50 in **Exposure** doubles the channel values before clipping.
3. **Filters** previews six looks using your current adjustments. **Original** removes the filter and keeps the sliders. Choose **Compare** and drag the divider to review the changes. Select either label to see that version across the entire photo. Both views keep the crop, retouching, text and redactions in place.
4. **Text** adds a single caption or watermark. Choose white or black, adjust size and opacity, then click or drag on the image to position the line. Select **Add text** to apply. Long lines are condensed to fit the available width.
5. **Redact** covers private details with opaque black rectangles. Drag across the area or enter its position and size. Include a small margin around the sensitive content. Select **Redact** to apply each rectangle. Masks cover any captions that overlap them.
6. Review at **1:1**. Save a copy in Files or choose **Export** for a local download. Check the resulting file before sharing it.

**Auto light** samples the photo with any applied retouching inside the current crop, skipping masks, captions and transparent areas. It sets exposure, contrast, highlights and shadows in one undoable step. It keeps your filter, warmth and saturation. Running it again on the same crop gives the same settings. The graph on wider screens shows red, green and blue levels from dark to bright.

**Share only the edited copy.** The original file, its previews and any previous versions can still contain the information you covered. Review permissions on the destination folder too. Applying a mask replaces its pixels in the exported image before any resizing or compression.

While a redaction is pending, the preview covers the selection and comparison, filters and export are unavailable. If your editing rights change, the selection stays covered in the open editor. Once you can edit again, choose **Redact** to apply it or **Cancel** to reveal the selected area. After applying, switching filters, choosing **Original** or resetting the adjustment sliders keeps every mask in place.

## Saving and downloading

| Action | Result |
| --- | --- |
| Save a copy in Files | A full-resolution PNG of the current composition. Editing continues in the new copy with a fresh undo history. The original stays in its own file. |
| **Export → PNG** | Lossless browser output with transparency. |
| **Export → JPEG** | A compressed photo with a white background in transparent areas. |
| **Export → WebP** | A compressed image with transparency when your browser supports WebP encoding. |

Use the download panel to choose a percentage or enter a smaller width or height. The other dimension follows the current aspect ratio. JPEG and WebP also have a quality control. These settings apply to the download only. Downloading leaves the Nextcloud save status unchanged.

Exports contain flattened pixels and omit the original camera, GPS and EXIF metadata. The browser may add technical details such as pixel density. The editor keeps up to 60 undo steps in the current session. Reopening a saved image starts fresh with the flattened result. To move an applied caption or mask, undo the edit and place it again. **Reset** in the top toolbar restores the photo as opened, including any details you previously covered.

## Navigation and shortcuts

| Control | Action |
| --- | --- |
| **Left**, **Right**, **Home**, **End** on the photo toolbar | Move between tools. Press **Enter** or **Space** to select a tool. **Tab** leaves the toolbar. |
| Scroll over the photo or use **+** and **−** | Zoom around the pointer or the center. |
| Drag a zoomed photo | Pan. With a selection tool active, choose the **Pan photo** hand beside the zoom controls, or hold **Space** while dragging. Select the hand again to resume drawing. |
| **0** or **1** with the image focused | Fit to view or show actual size. |
| **Arrow keys** with the image focused | Move a selection or caption, or pan. Hold **Shift** for larger steps. |
| **B** | Toggle color comparison with the editor focused. |
| **Left**, **Right**, **Home**, **End** on the comparison divider | Move the divider or show one version. **Enter** centers it. |
| **Esc** | Leave comparison or discard a pending selection or caption. |
| **Enter** with the image focused | Apply the current retouch after its preview is ready. |
| **Enter** in a number field | Apply the typed value. |
| **Ctrl/Cmd + Z**, **Ctrl/Cmd + Shift + Z** | Undo or redo when focus is outside a text or number field. |

When zoomed in, use **Pan photo** beside the zoom controls to move the image without drawing. Tap it again to resume selecting. On a phone, scroll the controls below the photo to reach additional settings. Apply or cancel a preview selection before switching tools or saving.

## Supported files and limits

- Open still JPEG, PNG and WebP files up to 32 MiB, 24 million pixels and 8192 pixels on either side. Device memory, browser decoders and server storage limits can further restrict large files.
- Convert HEIC, RAW, SVG, GIF and animated images to a supported still image first. The browser applies embedded orientation when decoding.
- Processing uses standard browser canvas color and precision. This workflow does not preserve RAW data, HDR ranges, embedded color profiles or editable layers. Small previews and compressed downloads can differ slightly from the full-size PNG.
- A photo supports up to 80 retouches, captions and redactions combined. Each caption fits one line of up to 120 UTF-16 code units.
- One selection supports 32 strokes. The editor processes large selections at up to 2 million pixels and keeps up to 16 million replacement pixels across the edit history. If you reach that limit, save a PNG copy to continue with a fresh history.

## Optional Bee Flow integration

The editor works without Bee Flow. The editor's command interface exposes the current dimensions, adjustments, filter, counts of captions, retouches and redactions, a local edit identifier, and editing and history flags. The host supplies the filename as the title and controls access to the interface. Photo bytes and caption contents stay out of this context.

All coordinates are integer pixels measured from the top left of the current image after any applied crops or turns. The editor rejects changes while loading, inactive, read-only, exporting, or waiting for the user to apply or cancel a selection. Unknown commands, extra arguments, invalid values and out-of-bounds rectangles are rejected.

| Command | Arguments |
| --- | --- |
| `photo.adjust` | One or more of `exposure`, `contrast`, `highlights`, `shadows`, `saturation`, `warmth`. Absolute integers from −100 to 100. |
| `photo.autoLight` | No arguments. Use the same local light correction as the **Auto light** button. |
| `photo.filter` | `name` is `original`, `vivid`, `warm`, `cool`, `mono` or `fade`. |
| `photo.rotate` | `degrees` is 90 clockwise, −90 counterclockwise or 180. |
| `photo.flip` | `axis` is `horizontal` or `vertical`. |
| `photo.smartFill` | `x`, `y`, `width`, `height`. Fill a rectangle from visible surrounding pixels. Requires OneSpace 2.8.1 and extension 1.3.1 or later. An overlapping redaction blocks this action. Review it in **Redact**. |
| `photo.crop`, `photo.redact` | `x`, `y`, `width`, `height`. Width and height must be positive. |
| `photo.text` | `text`, `x`, `y`, `size` in pixels from 1 to 2048 and within the image. Optional `color` is `#ffffff` or `#000000` and `opacity` ranges from 1 to 100. |
| `photo.undo`, `photo.redo`, `photo.reset` | No arguments. Undo and reset can reveal covered content. |

These commands change the in-memory edit. The editor command interface has no open, download, save, upload or share command.
