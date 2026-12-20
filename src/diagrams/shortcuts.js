// SPDX-License-Identifier: AGPL-3.0-or-later
import { cycle } from './gestures.js'
import { items } from './model.js'

function moveKey(editor, event) {
  const n = event.shiftKey ? 10 : 1
  const deltas = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }
  if (!Object.hasOwn(deltas, event.key)) return false
  if (!editor.selected.some((item) => item.type)) return false
  const [x, y] = deltas[event.key]
  editor.nudge({ x, y })
  return true
}

function command(editor, event, key) {
  const actions = {
    a: () => editor.select(items(editor.page).map((item) => item.id)),
    d: () => editor.paste(true),
    c: () => editor.copy(),
    x: () => {
      editor.copy()
      editor.remove()
    },
    v: () => editor.paste(),
    y: () => editor.history(true),
    z: () => editor.history(event.shiftKey),
  }
  if (!Object.hasOwn(actions, key)) return
  if (!editor.editable && key !== 'a') return
  actions[key]()
  event.preventDefault()
}

export function shortcut(editor, canvas, event) {
  if (event.defaultPrevented || event.isComposing || event.target.closest('input,textarea,select,[contenteditable]'))
    return
  const key = event.key.toLowerCase()
  if (key === 'escape') {
    canvas.cancel()
    editor.tool = 'select'
    editor.select([])
    return
  }
  if (event.altKey) return
  if (event.ctrlKey || event.metaKey) {
    command(editor, event, key)
    return
  }
  if (event.target.closest('button')) return
  if (key === '[' || key === ']') cycle(editor, key === '[' ? -1 : 1)
  else if (key === '0') canvas.fit()
  else if (key === '+' || key === '=') canvas.zoomBy(1.2)
  else if (key === '-') canvas.zoomBy(1 / 1.2)
  else if (!editor.editable) return
  else if (key === 'enter' || key === 'f2') canvas.edit()
  else if (key === 'delete' || key === 'backspace') editor.remove()
  else if (key === 'c') editor.tool = 'connect'
  else if (key === 'v') editor.tool = 'select'
  else if (!moveKey(editor, event)) return
  event.preventDefault()
}
