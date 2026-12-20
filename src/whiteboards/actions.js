// SPDX-License-Identifier: AGPL-3.0-or-later
import { shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { arrange, bounds, centerOf, translated, withContents } from './geometry.js'
import { connected, copyObjects, detach } from './connections.js'
import { grid, makeNotes, pasteOptions } from './layout.js'
import { maxItems, newId } from './model.js'

export function boardActions(props, board, view) {
  const format = 'application/x-onespace-whiteboard'
  const clipboard = shallowRef(null)
  watch(board.panel, (panel) => {
    if (panel !== 'paste') clipboard.value = null
  })
  let token
  let copied = []
  const movable = () => board.selected.value.filter((item) => !item.locked)
  const expanded = () => withContents(movable(), board.artwork.value).filter((item) => !item.locked)
  function change(values) {
    const entries = movable()
    if (values.color) {
      for (const item of entries) board.palette.value[item.type] = values.color
    }
    board.commit(entries.map((item) => ({ ...item, ...values })))
  }
  function remove() {
    board.remove(movable())
  }
  function shift(dx, dy) {
    board.commit(expanded().map((item) => translated(item, dx, dy)))
  }
  function copy(event) {
    if (!board.selected.value.length || !event.clipboardData) return
    event.preventDefault()
    copied = withContents(board.displayedSelection.value, board.sorted.value)
    token = newId()
    event.clipboardData.setData('text/plain', copied.map((item) => item.text).join('\n'))
    event.clipboardData.setData(format, token)
    if (event.type === 'cut' && !props.readOnly) remove()
  }
  function duplicate(items, here = false) {
    if (!items.length) return
    const mid = centerOf(bounds(items))
    const center = here && (Math.abs(view.camera.x - mid.x) > 2 || Math.abs(view.camera.y - mid.y) > 2)
    const dx = center ? view.camera.x - mid.x : 30
    const dy = center ? view.camera.y - mid.y : 30
    board.insert(copyObjects(items, dx, dy))
  }
  function insertNotes(split = false) {
    const items = makeNotes(clipboard.value, split, board.palette.value.note, view.camera)
    board.insert(items)
    clipboard.value = null
    if (split) view.fit(items, 1, 'selection')
  }
  function paste(event) {
    if (board.draft.value || props.readOnly || !props.active) return
    if (token && event.clipboardData?.getData(format) === token) {
      event.preventDefault()
      duplicate(copied, true)
      return
    }
    const text = event.clipboardData?.getData('text/plain')
    if (!text) return
    event.preventDefault()
    const options = pasteOptions(text, maxItems - board.items.value.length)
    if (!options || (!options.single && !options.multiple)) {
      const full = !options || board.items.value.length + options.lines.length > maxItems
      board.notice(
        full
          ? t('Het whiteboard is te groot. Verwijder enkele objecten.')
          : t('Deze tekst is te lang voor één notitie.'),
      )
      return
    }
    if (!options.lines.length) return
    clipboard.value = options
    if (options.lines.length >= 2) board.panel.value = 'paste'
    else insertNotes()
  }
  function order(front) {
    const values = board.items.value.map((item) => item.z)
    const entries = movable()
    const first = front ? Math.max(...values) + 1 : Math.min(...values) - entries.length
    board.commit(entries.map((item, index) => ({ ...item, z: first + index })))
  }
  function toggleLock() {
    const selection = board.selected.value
    const locked = !selection.every((item) => item.locked)
    board.commit(selection.map((item) => ({ ...item, locked })))
  }
  function run(action, value) {
    const selected = board.selected.value
    const entry = selected[0]
    const actions = {
      edit: () => board.edit(entry),
      detach: () => connected(entry) && board.commit([detach(entry, board.index.value)]),
      duplicate: () => duplicate(withContents(board.displayedSelection.value, board.sorted.value)),
      vote: () => board.vote(entry),
      delete: remove,
      font: () => change({ fontSize: value }),
      bold: () => change({ bold: !entry.bold }),
      color: () => change({ color: value }),
      lock: toggleLock,
      align: () => board.commit(arrange(movable(), value)),
      grid: () => {
        const items = grid(selected)
        if (board.commit(items)) view.fit(items, 1.4, 'selection')
      },
      front: () => order(true),
      back: () => order(false),
    }
    board.panel.value = ''
    board.safely(() => actions[action]())
    view.stage.value.focus({ preventScroll: true })
  }
  return { run, shift, paste, copy, insertNotes, clipboard }
}
