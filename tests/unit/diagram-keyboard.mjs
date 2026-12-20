// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { useEditor } from '../../src/diagrams/editor.js'
import { nextObject, resizeTarget, useGestures } from '../../src/diagrams/gestures.js'
import { createPage } from '../../src/diagrams/model.js'
import { shortcut } from '../../src/diagrams/shortcuts.js'

function setup() {
  const editor = useEditor({ active: true, readOnly: false }, () => {})
  editor.initialize({ pages: [createPage()] })
  return editor
}

test('browsing shapes skips links and the source without changing the selection or document', () => {
  const editor = setup()
  editor.tool = 'connect'
  assert.equal(nextObject(editor, 1), null)
  editor.addShape('process')
  editor.tool = 'connect'
  assert.equal(nextObject(editor, -1), null)
  editor.history()
  editor.template('flowchart')
  const page = editor.page
  assert.equal(nextObject(editor, -1), page.connectors.at(-1))
  editor.select(['a'])
  editor.tool = 'connect'
  const first = nextObject(editor, 1)
  assert.equal(first.id, 'b')
  assert.equal(nextObject(editor, -1, first).id, 'title')
  assert.equal(nextObject(editor, 1, page.shapes.at(-1)), page.shapes[0])
  assert.equal(nextObject(editor, -1, page.shapes[0]), page.shapes.at(-1))
  assert.deepEqual(editor.selection, ['a'])
  assert.equal(editor.page, page)
})

test('connect handles arrow and bracket keys without nudging or deleting the source', () => {
  const editor = setup()
  editor.template('flowchart')
  const page = editor.page
  editor.select(['b'])
  const steps = []
  const canvas = {
    browse: (dir) => steps.push(dir),
    confirmShape: () => steps.push('confirm'),
    cancel: () => steps.push('cancel'),
  }
  const press = (key, extra = {}) =>
    shortcut(editor, canvas, { key, target: { closest: () => false }, preventDefault() {}, ...extra })
  for (const key of ['c', 'ArrowLeft', 'ArrowDown', '[', ']', 'Delete', 'Enter']) press(key)
  press('Enter', { repeat: true })
  press('ArrowRight', { isComposing: true })
  press('Escape')
  assert.deepEqual(steps, [-1, 1, -1, 1, 'confirm', 'cancel'])
  assert.deepEqual(editor.selection, ['b'])
  assert.equal(editor.page, page)
  assert.equal(editor.tool, 'select')
})

test('resize targets accommodate touch without blocking small objects or jumping at grab time', () => {
  const editor = setup()
  editor.template('flowchart')
  editor.select(['b'])
  const base = editor.single
  for (const zoom of [0.2, 0.5, 1, 2]) {
    const target = resizeTarget(base, 'se', zoom)
    assert.ok(target.x >= -base.w / 4 && target.y >= -base.h / 4)
    assert.equal((target.width + target.x) * zoom, 13)
    assert.equal((target.height + target.y) * zoom, 13)
  }
  const svg = {
    value: {
      focus() {},
      getBoundingClientRect: () => ({ top: 0, left: 0, width: 1200, height: 740 }),
      viewBox: { baseVal: editor.page },
      setPointerCapture() {},
      hasPointerCapture: () => false,
    },
  }
  const gestures = useGestures(editor, svg, null)
  const event = {
    pointerId: 1,
    isPrimary: true,
    button: 0,
    clientX: base.x + base.w + 11,
    clientY: base.y + base.h + 11,
    target: { closest: () => ({ dataset: { handle: 'se' } }) },
    altKey: true,
  }
  gestures.start(event)
  const moved = { ...event, clientX: event.clientX + 20, clientY: event.clientY + 10 }
  gestures.progress(moved)
  gestures.end(moved)
  assert.equal(editor.single.w, base.w + 20)
  assert.equal(editor.single.h, base.h + 10)
})
