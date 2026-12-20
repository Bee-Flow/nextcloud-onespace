// SPDX-License-Identifier: AGPL-3.0-or-later
import { arrange, translated, withContents } from './geometry.js'
import { connected, detach } from './connections.js'
import { grid } from './layout.js'
import { useBoardClipboard } from './clipboard.js'

export function boardActions(props, board, view) {
  const clipboard = useBoardClipboard(props, board, view)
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
      duplicate: () => clipboard.duplicate(withContents(board.displayedSelection.value, board.sorted.value)),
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
  return { run, shift, ...clipboard }
}
