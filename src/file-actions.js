// SPDX-License-Identifier: AGPL-3.0-or-later
import { editorFor, editorKinds, editorAction } from './shared/editor-types.js'
import { getFileActions, Permission, registerFileAction } from '@nextcloud/files'
import { t } from './shared/i18n.js'
import { moduleId, readInitialState } from './shared/initial-state.js'
import { fileId } from './shared/file-id.js'
import { startFileTask } from './shared/task-draft.js'

const id = 'onespace-create-task'
const glyph =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16M4 11h8m-8 6h6m7-5v10m-5-5h10"/></svg>'

function enabled({ nodes, view }) {
  const [file] = nodes
  return (
    nodes.length === 1 &&
    !!view &&
    view.id !== 'trashbin' &&
    document.body.matches('.wp-modern:is(.wp-shell,.wp-pane)') &&
    !!file.isDavResource &&
    !!(file.permissions & Permission.READ) &&
    !!fileId(file.fileid) &&
    !!file.basename?.trim()
  )
}

// Register with Files itself so the menu works in both native list and grid
// views, including virtualised rows and folders without a preview.
const state = readInitialState('navigation', null)
if (
  state?.current === 'files' &&
  state.enabled &&
  state.links?.[moduleId] &&
  !getFileActions().some((a) => a.id === id)
) {
  for (const kind of editorKinds) {
    const show = (ctx) => enabled(ctx) && ctx.nodes[0].type === 'file' && editorFor(ctx.nodes[0].basename) === kind
    registerFileAction({
      id: 'onespace-open-' + kind,
      displayName: () => editorAction(kind),
      iconSvgInline: () =>
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 16 16 3l5 5L8 21H3ZM13 6l5 5M3 16l5 5"/></svg>',
      order: 20,
      enabled: show,
      async exec(ctx) {
        if (!show(ctx)) return false
        const event = new CustomEvent('wp:navigate', {
          cancelable: true,
          detail: { app: kind, path: fileId(ctx.nodes[0].fileid) },
        })
        return window.dispatchEvent(event) ? false : null
      },
    })
  }
  registerFileAction({
    id,
    displayName: () => t('Taak maken'),
    iconSvgInline: () => glyph,
    order: 25,
    enabled,
    async exec(context) {
      if (!enabled(context)) return false
      const [file] = context.nodes
      return startFileTask(file.basename, file.fileid) ? null : false
    },
  })
}
