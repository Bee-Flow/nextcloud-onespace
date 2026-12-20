// SPDX-License-Identifier: AGPL-3.0-or-later
import { shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { copyObjects, connected } from './connections.js'
import { bounds, centerOf, clamp, translated, withContents } from './geometry.js'
import { makeNotes, pasteOptions } from './layout.js'
import { limit, maxItems, newId } from './model.js'
import { midpoint } from './workspace.js'

const format = 'application/x-onespace-whiteboard'
const geometry = ['type', 'x', 'y', 'w', 'h', 'flipX', 'flipY', 'from', 'to']
const samePosition = (a, b) =>
  b &&
  !b.locked &&
  geometry.every((key) => a[key] === b[key]) &&
  (a.points === b.points || JSON.stringify(a.points) === JSON.stringify(b.points))

export function useBoardClipboard(props, board, view) {
  const clipboard = shallowRef(null)
  const cutting = shallowRef(null)
  let token
  let copied = []
  watch(board.panel, (panel) => {
    if (panel !== 'paste') clipboard.value = null
  })
  // Keep the original objects on the board until paste. Other participants
  // never see a deletion, and an interrupted clipboard operation loses nothing.
  function cancelCut() {
    if (!cutting.value) return false
    cutting.value = null
    copied = []
    return true
  }
  watch(() => [props.active, props.readOnly], cancelCut)
  function copy(event) {
    if (!board.selected.value.length || !event.clipboardData || !props.active) return
    event.preventDefault()
    const entries = withContents(board.displayedSelection.value, board.sorted.value)
    const cut = event.type === 'cut' && !props.readOnly
    const originals = new Map(entries.map(({ id }) => [id, board.index.value.get(id)]))
    if (cut && entries.some((item) => item.locked)) {
      board.notice(t('De selectie bevat vergrendelde objecten. Er is niets geknipt.'))
      return
    }
    if (cut && entries.some((item) => connected(item) && !originals.has(item.from) && !originals.has(item.to))) {
      board.notice(t('Selecteer ook een verbonden object om de pijl te verplaatsen.'))
      return
    }
    const next = newId()
    event.clipboardData.setData('text/plain', entries.map((item) => item.text).join('\n'))
    event.clipboardData.setData(format, next)
    copied = entries
    token = next
    cutting.value = cut ? originals : null
  }
  function offset(items, here) {
    const mid = centerOf(bounds(items))
    const target = view.world(midpoint(view.workspace()))
    // A focused object sits slightly below the middle to clear the selection bar.
    if (here && Math.hypot(target.x - mid.x, target.y - mid.y) * view.camera.zoom > 32) {
      return { dx: target.x - mid.x, dy: target.y - mid.y }
    }
    return { dx: 30, dy: 30 }
  }
  function duplicate(items, here = false) {
    if (!items.length) return
    const { dx, dy } = offset(items, here)
    board.insert(copyObjects(items, dx, dy))
  }
  function changedCut() {
    cancelCut()
    board.notice(t('De selectie is ondertussen gewijzigd. Probeer opnieuw.'))
  }
  function moveHere() {
    const snapshot = cutting.value
    if (!snapshot || board.draft.value || props.readOnly || !props.active) return
    const latest = []
    for (const [id, original] of snapshot) {
      const current = board.index.value.get(id)
      if (!samePosition(original, current)) return changedCut()
      latest.push(current)
    }
    // A colleague may have added or moved an idea into the frame while
    // we were panning. Let the user review the new selection before moving it.
    if (withContents(latest, board.sorted.value).some(({ id }) => !snapshot.has(id))) return changedCut()
    const delta = offset(copied, true)
    const xs = latest.map((item) => item.x)
    const ys = latest.map((item) => item.y)
    const dx = clamp(delta.dx, -limit - Math.min(...xs), limit - Math.max(...xs))
    const dy = clamp(delta.dy, -limit - Math.min(...ys), limit - Math.max(...ys))
    const moved = latest.map((item) => translated(item, dx, dy))
    if (!board.commit(moved)) return
    cutting.value = null
    board.select(moved)
    view.stage.value.focus({ preventScroll: true })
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
      if (cutting.value) moveHere()
      else duplicate(copied, true)
      return
    }
    const text = event.clipboardData?.getData('text/plain')
    if (!text) return
    event.preventDefault()
    cancelCut()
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
  return { copy, paste, duplicate, insertNotes, clipboard, cutting, cancelCut, moveHere }
}
