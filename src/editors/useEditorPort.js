// SPDX-License-Identifier: AGPL-3.0-or-later
import { watch } from 'vue'
import { navigation } from '../shared/nextcloud.js'
import { panelEntry } from '../shared/workspace-panel.js'

const commands = {
  diagrams: [
    'diagram.addShape',
    'diagram.addConnector',
    'diagram.updateShape',
    'diagram.updateConnector',
    'diagram.template',
    'diagram.addPage',
    'diagram.openPage',
    'diagram.select',
    'diagram.deleteSelection',
    'diagram.undo',
    'diagram.redo',
  ],
  whiteboards: [
    'board.add',
    'board.update',
    'board.template',
    'board.vote',
    'board.arrange',
    'board.delete',
    'board.focus',
    'board.fit',
    'board.undo',
    'board.redo',
  ],
  photoeditor: [
    'photo.adjust',
    'photo.autoLight',
    'photo.crop',
    'photo.filter',
    'photo.flip',
    'photo.rotate',
    'photo.text',
    'photo.redact',
    'photo.smartFill',
    'photo.undo',
    'photo.redo',
    'photo.reset',
  ],
}
const viewOnly = new Set(['diagram.select', 'diagram.openPage', 'board.focus', 'board.fit'])
function allowed(kind, state) {
  if (state.pending || state.ready === false) return []
  return commands[kind].filter((name) => {
    if (state.readOnly && !viewOnly.has(name)) return false
    if (name.endsWith('.undo')) return state.canUndo
    if (name.endsWith('.redo')) return state.canRedo
    if (name === 'diagram.template') return !state.shapeCount && !state.connectorCount
    if (name === 'diagram.deleteSelection') return !!state.selectionCount
    if (name === 'board.arrange') return !!state.canArrange
    if (name === 'board.delete') return !!state.selected?.length
    return true
  })
}
function targets(state, command, args) {
  if (['board.delete', 'board.update', 'board.vote', 'board.focus'].includes(command)) {
    if (command === 'board.delete' && !state.selected?.includes(args.id)) return false
    return state.items.some((item) => item.id === args.id)
  }
  if (!command.startsWith('diagram.')) return true
  if (command === 'diagram.openPage') return state.pages.some((page) => page.id === args.id)
  const keys = new Set(state.items.map((item) => item.id))
  if (command === 'diagram.addConnector') return keys.has(args.from) && keys.has(args.to)
  if (command === 'diagram.select' || command === 'diagram.deleteSelection')
    return Array.isArray(args.ids) && args.ids.every((id) => keys.has(id))
  if (command.startsWith('diagram.update'))
    return keys.has(args.id) && (!args.from || keys.has(args.from)) && (!args.to || keys.has(args.to))
  return true
}

// Private, same-page capability for the installed panel. No serialised DOM
// attribute, postMessage listener, file contents, storage or sharing commands.
// A stale offer cannot outlive this document, selection or permission state.
export function useEditorPort({ kind, anchor, editor, alive, readOnly, filename, verify, signal }) {
  if (!panelEntry(navigation)) return () => {}
  let running = false,
    revision = 0,
    previous = ''
  const changed = () => {
    revision++
    previous = ''
  }
  watch(alive, changed, { flush: 'sync' })
  watch(
    anchor,
    (element, _, cleanup) => {
      if (!element) return
      function snapshot() {
        if (
          signal.aborted ||
          !alive.value ||
          !editor.value ||
          !element.isConnected ||
          !element.getClientRects().length ||
          !document.body.classList.contains('wp-assistant-ready') ||
          document.hidden ||
          element.closest('[inert]') ||
          document.querySelector('dialog[open],.oe-more[open],.oe-workshop')
        )
          return null
        const state = kind === 'photoeditor' ? editor.value.context() : editor.value.visibleContext?.()
        if (!state || state.ready === false || state.pending) return null
        state.readOnly = !!state.readOnly || readOnly.value
        const value = JSON.stringify([filename.value, state])
        if (value !== previous) {
          revision++
          previous = value
        }
        return {
          revision,
          title: filename.value,
          commands: allowed(kind, state),
          state: JSON.parse(JSON.stringify(state)),
        }
      }
      async function execute(name, json, expected, stop) {
        if (running || stop?.aborted || typeof json !== 'string' || json.length > 500) return false
        const offer = snapshot()
        if (!offer || expected !== offer.revision || !offer.commands.includes(name)) return false
        running = true
        try {
          const args = JSON.parse(json)
          if (!args || Array.isArray(args) || typeof args !== 'object' || !targets(offer.state, name, args))
            return false
          if (!(await verify()) || stop?.aborted || signal.aborted) return false
          const now = snapshot()
          if (!now || now.revision !== expected || !now.commands.includes(name)) return false
          const result = await editor.value.execute(name, args)
          changed()
          return !!result && result.ok !== false && result.changed !== false
        } catch {
          return false
        } finally {
          running = false
        }
      }
      const port = Object.freeze({ version: 1, kind, snapshot, execute })
      Object.defineProperty(element, 'oneSpaceEditor', { value: port, configurable: true })
      cleanup(() => {
        if (element.oneSpaceEditor === port) delete element.oneSpaceEditor
      })
    },
    { flush: 'post' },
  )
  return changed
}
