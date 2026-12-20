// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reactive } from 'vue'
import { diagramContext, executeDiagram } from '../../src/diagrams/commands.js'
import { useEditor } from '../../src/diagrams/editor.js'
import { createPage } from '../../src/diagrams/model.js'
import { drawio } from '../../src/diagrams/write.js'

function setup() {
  const events = []
  const props = reactive({ active: true, readOnly: false })
  const editor = useEditor(props, (...event) => events.push(event))
  editor.initialize({ pages: [createPage()] })
  const execute = (command, args) => executeDiagram(editor, 'diagram.' + command, args)
  return { editor, execute, events, props }
}

test('editor groups typing, tracks the saved checkpoint and discards redo on a branch', async () => {
  const { editor, events, execute } = setup()
  assert.deepEqual(events, [['ready']])
  const { id } = await execute('addShape', { type: 'process', label: 'Draft' })
  editor.saved()
  for (const label of ['D', 'De', 'Design']) editor.label(editor.single, label)
  assert.equal(editor.single.label, 'Design')
  assert.equal((await execute('undo')).ok, true)
  assert.equal(editor.single.label, 'Draft')
  assert.deepEqual(events.at(-1), ['dirty', false])
  assert.equal((await execute('redo')).ok, true)
  assert.deepEqual(events.at(-1), ['dirty', true])
  editor.history()
  await execute('updateShape', { id, label: 'Test', x: 35, y: 55 })
  assert.equal(editor.canRedo, false)
  assert.equal(editor.single.label, 'Test')
})

test('bridge edits a page in small guarded steps with no implicit deletion', async () => {
  const { editor, execute } = setup()
  const a = await execute('addShape', { type: 'process', label: 'Task', fill: '#abcdef', x: 20, y: 80 })
  const b = await execute('addShape', { type: 'decision', label: 'Done?', x: 280, y: 80 })
  const link = await execute('addConnector', { from: a.id, to: b.id, route: 'straight', arrows: 'both' })
  assert.equal(link.ok, true)
  assert.equal((await execute('updateConnector', { id: link.id, label: 'Sent' })).ok, true)
  assert.equal((await execute('template', { name: 'swimlane' })).ok, false)
  assert.equal((await execute('select', { ids: [a.id] })).ok, true)
  assert.equal((await execute('deleteSelection', { ids: [b.id] })).ok, false)
  assert.equal((await execute('deleteSelection', { ids: [a.id] })).ok, true)
  assert.equal(editor.page.shapes.length, 1)
  assert.equal(editor.page.connectors.length, 0)
  await execute('undo')
  assert.equal(editor.page.connectors.length, 1)
  const next = await execute('addPage', { name: 'Next' })
  assert.equal(next.ok, true)
  assert.equal((await execute('template', { name: 'network' })).ok, true)
  assert.equal((await execute('openPage', { id: 'p1' })).ok, true)
  assert.equal(editor.page.shapes.length, 2)
  assert.equal((await execute('openPage', { id: next.pageId })).ok, true)
  assert.equal(editor.page.name, 'Next')
})

test('bridge rejects unsupported keys, unsafe colors, invalid references, malformed commands and out-of-bounds updates', async () => {
  const { editor, execute } = setup()
  const { id } = await execute('addShape', { type: 'process' })
  const prior = drawio(editor.pages)
  for (const [command, args] of [
    ['read', { offset: -1 }],
    ['openPage', { id: 'unknown' }],
    ['select', { ids: [id, id] }],
    ['select', { ids: 'a' }],
    ['addShape', { type: 'constructor' }],
    ['addShape', { type: 'process', fill: 'url(https://example.invalid)' }],
    ['addShape', { type: 'process', label: '\0' }],
    ['addShape', { type: 'process', label: 'x'.repeat(1025) }],
    ['addShape', { type: 'text', x: NaN }],
    ['addShape', { type: 'process', fontSize: 999 }],
    ['addShape', JSON.parse('{"type":"process","__proto__":{"unsafe":true}}')],
    ['updateShape', { id, x: 1199 }],
    ['updateShape', { id, stroke: 'red' }],
    ['updateShape', { id, href: 'file:///etc/hosts' }],
    ['updateConnector', { id, to: id }],
    ['addConnector', { from: id, to: id }],
    ['addConnector', { from: id, to: 'missing' }],
    ['deleteSelection', {}],
    ['undo', { overwrite: true }],
    ['addPage', { name: '  ' }],
    ['save', {}],
    ['__proto__', {}],
    ['read', null],
    ['select', []],
  ])
    assert.equal((await execute(command, args)).ok, false, command)
  assert.equal((await executeDiagram(editor, 'other.read')).ok, false)
  assert.equal(drawio(editor.pages), prior)
})

test('read-only access permits navigation and selection and blocks all mutations', async () => {
  const { editor, props, execute } = setup()
  await execute('template', { name: 'flowchart' })
  props.readOnly = true
  const prior = drawio(editor.pages)
  assert.equal((await execute('read')).readOnly, true)
  assert.equal((await execute('select', { ids: ['a'] })).ok, true)
  assert.equal((await execute('openPage', { id: 'p1' })).ok, true)
  for (const [command, args] of [
    ['undo', {}],
    ['addPage', { name: 'Page' }],
    ['addShape', { type: 'text' }],
    ['updateShape', { id: 'a', label: 'x' }],
    ['deleteSelection', { ids: ['a'] }],
  ]) {
    assert.equal((await execute(command, args)).ok, false)
  }
  assert.equal(editor.remove(), false)
  assert.equal(drawio(editor.pages), prior)
})

test('context truncates text and selection and never exposes a mutable object from the live model', async () => {
  const { editor, execute } = setup()
  for (let i = 0; i < 45; i++) await execute('addShape', { type: 'process', label: 'Example'.repeat(80) })
  const context = diagramContext(editor)
  assert.equal(context.items.length, 40)
  assert.equal(context.items[0].id, editor.single.id)
  assert.equal(context.items[0].label.length, 160)
  assert.equal(context.items[0].labelTruncated, true)
  assert.equal(context.truncated, true)
  context.items[0].label = 'tampered'
  assert.notEqual(editor.single.label, 'tampered')
  const second = await execute('read', { offset: 40 })
  assert.equal(second.items.length, 5)
  assert.equal(second.truncated, false)
  editor.select(editor.page.shapes.map((item) => item.id))
  assert.equal(diagramContext(editor).selection.length, 40)
  assert.equal(diagramContext(editor).selectionCount, 45)
})

test('system cards validate icon ownership, subtitles and geometry before changing the model', async () => {
  const { execute, editor } = setup()
  const { id } = await execute('addShape', { type: 'system', icon: 'docker', detail: 'Registry', x: 150, y: 50 })
  assert.equal(editor.single.label, 'Docker')
  for (const fields of [
    { icon: 'image' },
    { icon: 'data:text/html,test' },
    { icon: '__proto__' },
    { detail: 'x\ny' },
    { detail: 'x'.repeat(121) },
    { type: 'decision', icon: 'docker' },
  ]) {
    assert.equal((await execute('updateShape', { id, ...fields })).ok, false)
  }
  assert.equal((await execute('addShape', { type: 'system', x: 1199 })).ok, false)
  assert.equal((await execute('addShape', { type: 'heading', icon: 'github' })).ok, false)
  assert.equal((await execute('addShape', { type: 'symbol', icon: '' })).ok, false)
  assert.equal((await execute('addShape', { type: 'zone', detail: 'Hidden' })).ok, false)
  assert.equal(editor.page.shapes.length, 1)
  assert.equal((await execute('updateShape', { id, icon: 'github', detail: 'Source' })).ok, true)
  assert.equal(editor.single.icon, 'github')
  assert.equal(editor.single.detail, 'Source')
  assert.equal((await execute('updateShape', { id, type: 'process' })).ok, true)
  assert.equal(editor.single.icon, '')
  assert.equal(editor.single.detail, '')
})

test('nested groups move together, page duplication is independent, and frame selection is undoable', async () => {
  const { execute, editor } = setup()
  await execute('template', { name: 'network' })
  const start = editor.page
  editor.select(['private'])
  editor.nudge({ x: 10, y: 15 })
  for (const node of editor.page.shapes) {
    const original = start.shapes.find((item) => item.id === node.id)
    const moved = !['internet', 'branch', 'work', 'title'].includes(node.id)
    assert.equal(node.x, original.x + (moved ? 10 : 0))
    assert.equal(node.y, original.y + (moved ? 15 : 0))
  }
  editor.history()
  assert.equal(editor.page, start)
  editor.duplicatePage()
  assert.notEqual(editor.page.id, start.id)
  editor.select(['a', 'b'])
  editor.frame()
  assert.equal(editor.single.type, 'zone')
  assert.equal(editor.pages[0].shapes.length, start.shapes.length)
  editor.history()
  assert.deepEqual(editor.page.shapes, start.shapes)
  editor.history()
  assert.equal(editor.page, start)
})

test('manual connector routes require complete, in-bounds waypoints, move with both endpoints and reset as a pair', async () => {
  const { execute, editor } = setup()
  const a = await execute('addShape', { type: 'process', x: 10, y: 30 })
  const b = await execute('addShape', { type: 'process', x: 520, y: 30 })
  for (const fields of [
    { bendX: 300 },
    { bendY: 10 },
    { bendX: -1, bendY: 10 },
    { bendX: 300, bendY: 801 },
    { bendX: 3.5, bendY: 0 },
  ]) {
    assert.equal((await execute('addConnector', { from: a.id, to: b.id, ...fields })).ok, false)
  }
  const link = await execute('addConnector', { from: a.id, to: b.id, bendX: 300, bendY: 380 })
  assert.equal(link.ok, true)
  editor.select([a.id, b.id])
  editor.nudge({ x: 10, y: 20 })
  const bend = editor.page.connectors[0]
  assert.equal(bend.bendX, 310)
  assert.equal(bend.bendY, 400)
  assert.equal((await execute('updateConnector', { id: link.id, bendX: null })).ok, false)
  assert.equal((await execute('updateConnector', { id: link.id, bendX: null, bendY: null })).ok, true)
  assert.equal(editor.single.bendX, null)
  assert.equal(editor.single.bendY, null)
})
