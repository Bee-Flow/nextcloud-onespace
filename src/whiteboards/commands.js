// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { canGrid, grid } from './layout.js'
import { centerItem } from './geometry.js'
import { check, createItem, record } from './model.js'

const fields = ['text', 'x', 'y', 'w', 'h', 'color', 'bold', 'fontSize', 'flipX', 'flipY', 'points']
function summary(item) {
  const { id, type, x, y, w, h, color, text, fontSize, bold, locked, votes } = item
  return {
    id,
    type,
    x,
    y,
    w,
    h,
    color,
    text: text.slice(0, 500).replace(/\p{Cs}$/u, ''),
    fontSize,
    bold,
    locked,
    votes: Object.keys(votes).length,
  }
}

// Keep the integration's view small. Never expose voter IDs or mutable references.
export function boardCommands(props, board, view, cutting) {
  function list({ offset = 0, limit = 20 } = {}) {
    check(Number.isSafeInteger(offset) && offset >= 0 && Number.isInteger(limit) && limit >= 1 && limit <= 50)
    const items = board.sorted.value.slice(offset, offset + limit).map(summary)
    return { total: board.sorted.value.length, offset, items, selected: board.ids.value.slice(0, 50) }
  }
  function visible(item) {
    const { width, height } = view.size
    if (!props.active || !board.ready.value || !width || !height) return false
    const { x, y } = view.screen(item)
    return x < width && y < height && x + item.w * view.camera.zoom > 0 && y + item.h * view.camera.zoom > 0
  }
  function canArrange() {
    const selected = board.selected.value
    return !props.readOnly && selected.length <= 20 && canGrid(selected) && selected.every(visible)
  }
  function flags() {
    return {
      readOnly: props.readOnly,
      ready: board.ready.value,
      pending: Boolean(
        cutting?.value ||
        board.draft.value ||
        board.commenting.value ||
        board.presenting.value ||
        board.panel.value === 'paste',
      ),
      canArrange: canArrange(),
      canUndo: board.canReverse(false),
      canRedo: board.canReverse(true),
    }
  }
  function context() {
    return { ...list(), ...flags(), selectedItems: board.displayedSelection.value.slice(0, 10).map(summary) }
  }
  function visibleContext() {
    // Use the actual viewport. The SVG renderer keeps extra objects just outside
    // this rectangle for smoother panning, which are excluded from the assistant.
    const selected = board.displayedSelection.value.filter(visible)
    const selection = new Set(selected.map((item) => item.id))
    const others = board.sorted.value.filter((item) => !selection.has(item.id) && visible(item))
    return {
      total: selected.length + others.length,
      offset: 0,
      items: [...selected, ...others].slice(0, 20).map(summary),
      selected: [...selection].slice(0, 50),
      selectedItems: selected.slice(0, 10).map(summary),
      ...flags(),
    }
  }
  function add(args) {
    const { type, ...values } = args
    check(type !== 'comment')
    check(Object.keys(values).every((key) => fields.includes(key)))
    const item = createItem(type, values)
    const placed = centerItem(item, view.camera)
    const result = { ...placed, ...values }
    board.insert([result])
    return { id: result.id }
  }
  function change(command, args) {
    const { id, ...values } = args
    const item = board.index.value.get(id)
    check(item)
    if (command === 'board.vote') return { id, voted: board.vote(item) }
    if (item.locked) throw Error(t('Dit object is vergrendeld.'))
    if (command === 'board.delete') {
      board.remove([item])
    } else {
      check(Object.keys(values).every((key) => fields.includes(key)))
      board.commit([{ ...item, ...values }])
    }
    return { id }
  }
  async function execute(command, args = {}) {
    check(board.ready.value && props.active && record(args))
    if (command === 'board.list') return list(args)
    if (cutting?.value) throw Error(t('Plak de selectie of annuleer het knippen.'))
    if (flags().pending) throw Error(t('Rond eerst de tekstbewerking af.'))
    if (command === 'board.focus') {
      board.focus(board.index.value.get(args.id))
      return { id: args.id }
    }
    if (command === 'board.fit') {
      view.fit(board.sorted.value)
      return { zoom: view.camera.zoom }
    }
    board.writable()
    switch (command) {
      case 'board.add':
        return add(args)
      case 'board.update':
      case 'board.delete':
      case 'board.vote':
        return change(command, args)
      case 'board.arrange': {
        check(canArrange() && args.mode === 'grid' && Object.keys(args).length === 1)
        const entries = grid(board.selected.value)
        const changed = board.commit(entries)
        if (changed) view.fit(entries, 1.4, 'selection')
        return { count: entries.length, changed }
      }
      case 'board.template':
        return { ids: board.template(args.name) }
      case 'board.undo':
      case 'board.redo':
        return { changed: board.reverse(command === 'board.redo', true) }
      default:
        throw Error(t('Onbekende whiteboardopdracht.'))
    }
  }
  return { context, visibleContext, execute }
}
