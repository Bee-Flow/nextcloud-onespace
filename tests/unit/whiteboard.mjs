// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  boardBlob,
  createItem,
  maxBytes,
  maxItems,
  parseBoard,
  validateBoard,
  validateItem,
} from '../../src/whiteboards/model.js'
import { connect, copyObjects, detach, resolveLink } from '../../src/whiteboards/connections.js'
import { grid, makeNotes, pasteOptions } from '../../src/whiteboards/layout.js'
import { discussionThreads } from '../../src/whiteboards/useDiscussion.js'
import { createHistory } from '../../src/whiteboards/history.js'
import {
  arrange,
  bounds,
  centerOf,
  drawnItem,
  resized,
  translated,
  withContents,
} from '../../src/whiteboards/geometry.js'
import { arrowPath, freehand, textLayout, textColor } from '../../src/whiteboards/paint.js'
import { importDrawing } from '../../src/whiteboards/excalidraw.js'
import { templates, workshop } from '../../src/whiteboards/templates.js'

const note = createItem('note', { id: 'a', text: 'Start <here> & review "Q1" 😀' })
const other = createItem('text', { id: 'b', text: 'Other' })
const board = (...items) => ({ version: 1, items })
const json = (document) => new Blob([JSON.stringify(document)])
const patch = (...upserts) => ({ upserts, deletes: [] })

test('osboard JSON round-trips text and empty files without accepting malformed data', async () => {
  assert.deepEqual(await parseBoard(null), board())
  assert.deepEqual(await parseBoard(new Blob([])), board())
  assert.deepEqual(await parseBoard(boardBlob([note, other])), board(note, other))
  for (const invalid of [
    {},
    { version: 2, items: [] },
    board(note, note),
    board(null),
    board({ id: 'partial' }),
    { ...board(), script: true },
  ]) {
    await assert.rejects(parseBoard(json(invalid)))
  }
  await assert.rejects(parseBoard(new Blob(['{'])))
  await assert.rejects(parseBoard(new Blob([new Uint8Array([0xff])])))
  await assert.rejects(parseBoard(new Blob([new Uint8Array(maxBytes + 1)])))
  assert.throws(() => validateBoard(board(...Array(maxItems + 1).fill(note))))
  assert.throws(() => boardBlob(Array.from({ length: 1100 }, () => ({ ...note, text: 'a'.repeat(4000) }))))
})

test('item validation protects coordinates, keys, voter maps, presentation fields and size', () => {
  for (const invalid of [
    { type: 'html' },
    { id: '__proto__' },
    { id: 'id/one' },
    { href: 'https://example.invalid' },
    { x: Infinity },
    { y: 1_000_001 },
    { w: 0 },
    { h: -1 },
    { z: 0.1 },
    { fontSize: 500 },
    { locked: 'yes' },
    { color: 'url(https://example.invalid)' },
    { text: 'x'.repeat(4001) },
    { text: [] },
    { text: '\ud800' },
    { votes: JSON.parse('{"__proto__":true}') },
    { votes: { user: false } },
    { votes: [] },
  ])
    assert.throws(() => validateItem({ ...note, ...invalid }))
  for (const points of [
    [],
    [[0, 0]],
    [
      [1, 0],
      [1, 1.1],
    ],
    [
      [0, 0],
      ['0', 1],
    ],
    Array(4097).fill([0, 0]),
  ]) {
    assert.throws(() => createItem('pen', { points }))
  }
  const input = createItem('pen', {
    points: [
      [0, 0],
      [1, 1],
    ],
    votes: { alice: true },
  })
  const safe = validateItem(input)
  input.points[0][0] = 1
  input.votes.alice = false
  assert.deepEqual(safe.points[0], [0, 0])
  assert.deepEqual(safe.votes, { alice: true })
})

test('undo and redo reverse only local properties and preserve other actors’ votes', () => {
  const history = createHistory([note])
  const moved = translated(note, 30, 10)
  history.commit(patch(moved))
  history.applyPatch(patch({ ...moved, text: 'Remote' }, other))
  const restored = { ...note, text: 'Remote' }
  assert.deepEqual(history.undo(), patch(restored))
  assert.deepEqual(history.items, [restored, other])
  const again = { ...moved, text: 'Remote' }
  assert.deepEqual(history.redo(), patch(again))
  history.commit(patch({ ...again, votes: { alice: true } }))
  history.replace([{ ...again, votes: { alice: true, bob: true } }, other])
  assert.deepEqual(history.undo(), patch({ ...again, votes: { bob: true } }))
  assert.deepEqual(history.redo(), patch({ ...again, votes: { alice: true, bob: true } }))
})

test('undo and redo of a vote on a locked note leave the other voters and earlier work alone', () => {
  const locked = { ...note, locked: true }
  const history = createHistory([locked])
  history.commit(patch(other))
  history.commit(patch({ ...locked, votes: { alice: true } }))
  const together = { ...locked, votes: { alice: true, bob: true } }
  history.applyPatch(patch(together))
  const theirs = { ...locked, votes: { bob: true } }
  assert.deepEqual(history.undo(), patch(theirs))
  assert.deepEqual(history.items, [theirs, other])
  assert.deepEqual(history.redo(), patch(together))
  assert.deepEqual(history.items, [together, other])
})

test('one undo stops at a remote lock instead of deleting a previous unrelated insertion', () => {
  const history = createHistory([note])
  history.commit(patch(other))
  history.commit(patch({ ...note, text: 'Changed' }))
  const locked = { ...note, text: 'Changed', locked: true }
  history.applyPatch(patch(locked))
  assert.equal(history.undo(), null)
  assert.deepEqual(history.items, [locked, other])
  assert.equal(history.canUndo, true)
  assert.deepEqual(history.undo().deletes, [other.id])
})

test('stale undo cannot delete someone’s changes or recreate a remotely deleted item', () => {
  const history = createHistory()
  history.commit(patch(note))
  const remote = { ...note, text: 'Remote' }
  history.applyPatch(patch(remote))
  assert.equal(history.undo(), null)
  assert.deepEqual(history.items, [remote])
  history.commit(patch(translated(remote, 2, 3)))
  history.applyPatch(patch(translated(remote, 7, 3)))
  assert.equal(history.undo(), null)
  assert.deepEqual(history.items, [translated(remote, 7, 3)])
  history.commit(patch(note))
  history.applyPatch({ deletes: [note.id] })
  assert.equal(history.undo(), null)
  assert.deepEqual(history.items, [])
})

test('malformed mixed patches are atomic and a fresh action cancels redo', () => {
  const history = createHistory([note])
  assert.throws(() => history.commit({ upserts: [other, { ...note, x: Infinity }], deletes: [] }))
  assert.throws(() => history.applyPatch({ upserts: [other], deletes: ['b'] }))
  assert.throws(() => history.replace([note, note]))
  assert.deepEqual(history.items, [note])
  assert.equal(history.canUndo, false)
  assert.equal(history.commit(patch(note)), null)
  history.commit(patch(other))
  history.undo()
  assert.equal(history.canRedo, true)
  history.commit(patch(translated(note, 1, 1)))
  assert.equal(history.canRedo, false)
})

test('workshop templates create independent, movable frames in one reversible edit', () => {
  for (const name of Object.keys(templates)) {
    const items = workshop(name, { x: 200, y: 90 })
    assert.deepEqual(centerOf(bounds(items)), { x: 200, y: 90 })
    assert.deepEqual(validateBoard(board(...items)).items, items)
    const frames = items.filter((item) => item.type === 'frame')
    const contents = withContents(frames, items)
    assert.ok(
      items.filter((item) => item.type === 'note').every((item) => contents.includes(item) && item.text.length > 0),
    )
    assert.ok(items.some((item) => item.type === 'text' && item.fontSize >= 32))
    for (const frame of frames) assert.ok(withContents([frame], items).length > 1)
    const history = createHistory()
    history.commit(patch(...items))
    history.undo()
    assert.deepEqual(history.items, [])
    history.redo()
    assert.deepEqual(history.items, items)
  }
  assert.throws(() => workshop('__proto__', { x: 0, y: 0 }))
})

test('drawing geometry handles reverse arrows, normalized paths, resize and layout', () => {
  const a = { x: 100, y: 50 }
  const b = { x: 50, y: 10 }
  const arrow = drawnItem(a, b, 'arrow')
  assert.equal(arrow.flipX, true)
  assert.equal(arrow.flipY, true)
  assert.match(arrowPath(arrow), /^M50,40L0,0/)
  assert.match(arrowPath(drawnItem({ x: 0, y: 0 }, { x: 120, y: 0 }, 'arrow')), /^M0,0L120,0/)
  assert.match(arrowPath(drawnItem({ x: 0, y: 0 }, { x: 0, y: 120 }, 'arrow')), /^M0,0L0,120/)
  assert.equal(textColor('#808080'), '#000000')
  const pen = drawnItem(a, b, 'pen', undefined, [a, b])
  assert.deepEqual(pen.points, [
    [1, 1],
    [0, 0],
  ])
  assert.equal(freehand(resized(pen, 'se', 10, 10)), 'M60,50L0,0')
  const box = resized(note, 'nw', 10, 20)
  assert.equal(box.w, note.w - 10)
  assert.equal(box.y, note.y + 20)
  const spaced = arrange([note, translated(note, 5, 0), translated(note, 500, 0)], 'spread')
  assert.equal(spaced[1].x, 250)
  const rows = textLayout({ ...note, text: 'A'.repeat(4000) })
  assert.ok(rows.lines.at(-1).endsWith('…'))
})

test('Excalidraw import discards embeds, deleted entries, file data and links', async () => {
  const input = {
    type: 'excalidraw',
    elements: [
      {
        type: 'rectangle',
        x: 30,
        y: 20,
        width: 50,
        height: 80,
        backgroundColor: '#bbccdd',
        link: 'https://example.invalid',
      },
      { type: 'text', x: 0, y: 0, width: 140, height: 40, text: 'Plain <text>' },
      {
        type: 'line',
        x: 0,
        y: 0,
        points: [
          [0, 0],
          [1, 2],
        ],
      },
      {
        type: 'arrow',
        x: 4,
        y: 5,
        points: [
          [0, 0],
          [30, 40],
        ],
      },
      { type: 'image', fileId: 'image1' },
      { type: 'text', isDeleted: true },
    ],
    files: { image1: { dataURL: 'unsafe' } },
  }
  const { entries, skipped } = await importDrawing(json(input))
  assert.deepEqual(
    entries.map((item) => item.type),
    ['rectangle', 'text', 'pen', 'arrow'],
  )
  assert.equal(skipped, 1)
  assert.equal(entries[0].color, '#bbccdd')
  assert.equal(entries[1].text, 'Plain <text>')
  assert.doesNotMatch(JSON.stringify(entries), /unsafe|example\.invalid/)
  await assert.rejects(importDrawing(json({ type: 'excalidraw', elements: [{ type: 'image' }] })))
  await assert.rejects(
    importDrawing(json({ type: 'excalidraw', elements: [{ type: 'line', x: 1, y: 0, points: [null] }] })),
  )
  await assert.rejects(importDrawing(json({ type: 'other', elements: [] })))
})

test('linked arrows track the outline, disconnect safely and rebind when copied', () => {
  const end = createItem('ellipse', { x: 400, y: 48 })
  const link = connect(note, end)
  const moved = translated(end, 300, 40)
  const index = new Map([
    [note.id, note],
    [end.id, moved],
  ])
  const display = resolveLink(link, index)
  assert.ok(display.w > link.w + 250)
  assert.equal(display.from, note.id)
  assert.equal(display.to, end.id)
  assert.ok(display.x > note.x + note.w)
  const loose = detach(link, index)
  assert.ok(!Object.hasOwn(loose, 'from') && !Object.hasOwn(loose, 'to'))
  const copies = copyObjects([note, end, link], 300, 100)
  assert.equal(copies[2].from, copies[0].id)
  assert.equal(copies[2].to, copies[1].id)
  assert.notEqual(copies[2].from, note.id)
  assert.throws(() => validateItem({ ...link, from: link.id }))
  assert.throws(() => validateItem({ ...link, to: '__proto__' }))
  assert.throws(() => validateItem({ ...note, from: other.id }))
})

test('comment replies survive undo of a locally created parent and have bounded identity fields', () => {
  const root = createItem('comment', {
    text: 'Who owns this?',
    by: 'a',
    at: 10,
    author: 'Alex',
    parent: null,
    resolved: false,
  })
  const reply = createItem('comment', { text: 'I do', by: 'b', at: 11, author: 'Jo', parent: root.id, resolved: false })
  const second = createItem('comment', {
    text: 'Confirmed',
    by: 'c',
    at: 15,
    author: 'Chen',
    parent: root.id,
    resolved: false,
  })
  const history = createHistory()
  history.commit(patch(root))
  assert.equal(history.canReverse(false), false)
  assert.equal(history.undo(true), null)
  history.applyPatch(patch(second, reply))
  assert.equal(history.undo(), null)
  assert.deepEqual(discussionThreads(history.items), [{ root, replies: [reply, second] }])
  assert.equal(discussionThreads([reply])[0].root, reply)
  for (const invalid of [
    { by: '__proto__' },
    { parent: root.id },
    { author: 'a'.repeat(101) },
    { at: -1 },
    { resolved: 1 },
  ]) {
    assert.throws(() => validateItem({ ...root, ...invalid }))
  }
})

test('grid layout handles uneven dimensions and keeps pasted labels in their source order', () => {
  const labels = ['One', 'Two', 'Three', 'Four', 'Five']
  const options = pasteOptions(labels.join('\r\n\r\n'), maxItems)
  const items = makeNotes(options, true, '#aa7755', { x: 23, y: 80 })
  assert.deepEqual(
    items.map((item) => item.text),
    labels,
  )
  assert.deepEqual(centerOf(bounds(items)), { x: 23, y: 80 })
  assert.ok(items.every((item) => item.color === '#aa7755'))
  const varied = grid(items.map((item, index) => ({ ...item, w: 200 + index * 100, h: 160 - index * 10 })))
  for (const a of varied) {
    for (const b of varied) {
      if (a.id !== b.id) assert.ok(a.x + a.w < b.x || a.y + a.h < b.y || b.x + b.w < a.x || b.y + b.h < a.y)
    }
  }
  assert.deepEqual(grid(varied), varied)
  assert.throws(() => grid([{ ...note, locked: true }, other]))
  assert.throws(() => grid([note, createItem('frame')]))
  assert.equal(pasteOptions('a\nb', 1).multiple, false)
  assert.equal(pasteOptions('a'.repeat(4001) + '\nb', maxItems).multiple, false)
  assert.equal(pasteOptions('x\n'.repeat(2001), maxItems).multiple, false)
  assert.equal(pasteOptions('x'.repeat(maxBytes + 1), maxItems), null)
})
