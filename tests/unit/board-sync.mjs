// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createItem, limit } from '../../src/whiteboards/model.js'
import { boardTiming } from '../../src/editors/board-timing.js'
import { boardWrite, changedItems } from '../../src/editors/board-transfer.js'
import { applyCommit, mergeBoard } from '../../src/editors/merge-board.js'

test('workshop polling adapts to room size and activity without replaying identical cursor positions', () => {
  let time = 100
  const room = boardTiming(() => time)
  const peer = { id: 'abc', x: 45, y: 22 }
  assert.equal(room.received([peer], false), true)
  assert.equal(room.overdue(1, false), false)
  const fast = room.interval(1, false)
  assert.ok(fast > 350 && fast < 1000)
  assert.ok(room.interval(45, false) > fast)
  time += fast
  assert.ok(room.overdue(1, false))
  assert.equal(room.received([{ ...peer }], false), false)
  time += 3500
  assert.ok(room.interval(1, false) > fast)
  assert.equal(room.interval(1, true), fast)
  assert.equal(room.activity(), true)
  assert.equal(room.activity(), false)
  time += 4500
  assert.equal(room.received([peer], true), false)
  assert.equal(room.interval(1, false), fast)
  assert.ok(room.interval(0, false) > 2000)
  const other = { id: 'xyz', x: 122, y: 430 }
  assert.equal(room.received([peer, other], false), true)
  time += 4500
  const reordered = [other, peer]
  assert.equal(room.received(reordered, false), false)
  assert.equal(reordered[0], other)
  assert.ok(room.interval(2, false) > fast)
  assert.equal(room.received([{ ...other, x: 124 }, peer], false), true)
  assert.equal(room.interval(2, false), fast)
})
const a = createItem('note', { id: 'a', text: 'Research', votes: { alice: true } })
const b = createItem('note', { id: 'b', text: 'Deliver' })
const c = createItem('arrow', { id: 'c' })
const withText = { ...a, text: 'Publish' }
test('keeps new objects and independent edits including a remote deletion', () => {
  const ours = applyCommit([a, b], { upserts: [withText, c], deletes: [] })
  const next = mergeBoard([a, b], ours, [a])
  assert.equal(next.pending, true)
  assert.deepEqual(next.items, [withText, c])
  assert.deepEqual(mergeBoard([a, b], next.items, next.items), { conflicts: [], items: next.items, pending: false })
  assert.deepEqual(mergeBoard([a, b], [a], [{ ...a, x: 2 }, b]).items, [{ ...a, x: 2 }])
})
test('converges on a move, a text edit and three different votes', () => {
  const left = { ...a, votes: { bob: true }, x: 235 }
  const right = { ...withText, votes: { alice: true, carol: true } }
  for (const [ours, theirs] of [
    [left, right],
    [right, left],
  ]) {
    assert.deepEqual(mergeBoard([a], [ours], [theirs]).items, [
      { ...withText, votes: { bob: true, carol: true }, x: 235 },
    ])
  }
})
test('conflicts pause writes and only apply a choice to affected objects', () => {
  const ours = [{ ...withText, x: limit }, c]
  const remote = [{ ...a, text: 'Ship' }, b]
  const clash = mergeBoard([a, b], ours, remote)
  assert.deepEqual(clash.conflicts, ['a'])
  assert.deepEqual(clash.items, ours)
  const kept = mergeBoard([a, b], ours, remote, 'both')
  assert.equal(kept.items.length, 3)
  assert.equal(kept.items[0].text, 'Ship')
  const duplicate = kept.items.find((item) => item.text === 'Publish')
  assert.notEqual(duplicate.id, 'a')
  assert.deepEqual(duplicate.votes, {})
  assert.equal(duplicate.x, limit)
  assert.deepEqual(mergeBoard([a, b], ours, remote, 'remote').items, [remote[0], c])
})
test('a joint review requires a decision for each disputed object and treats identical labels independently', () => {
  const mine = [withText, { ...b, text: withText.text }]
  const shared = [
    { ...a, text: 'Remote one' },
    { ...b, text: 'Remote two' },
  ]
  const choices = new Map([[a.id, 'both']])
  const partial = mergeBoard([a, b], mine, shared, choices)
  assert.deepEqual(partial.conflicts, [b.id])
  assert.deepEqual(partial.items, mine)
  choices.set(b.id, 'remote')
  const complete = mergeBoard([a, b], mine, shared, choices)
  assert.equal(complete.conflicts.length, 0)
  assert.deepEqual(
    complete.items.map((item) => item.text),
    ['Remote one', 'Remote two', withText.text],
  )
})
test('conflicting notes stay readable even if another note occupies the adjacent space', () => {
  const right = { ...b, x: a.x + a.w + 20 }
  const result = mergeBoard([a], [withText], [{ ...a, text: 'Test' }, right], 'both')
  const copy = result.items.find((item) => item.text === 'Publish')
  assert.equal(copy.x, a.x)
  assert.equal(copy.y, a.y + a.h + 20)
})
test('locks can be merged with votes in either order without copying the note', () => {
  for (const locked of [false, true]) {
    const original = { ...a, locked }
    const ballot = { ...original, votes: { alice: true, bob: true } }
    const change = { ...original, locked: !locked }
    for (const [ours, theirs] of [
      [ballot, change],
      [change, ballot],
    ]) {
      const result = mergeBoard([original], [ours], [theirs])
      assert.deepEqual(result.conflicts, [])
      assert.deepEqual(result.items, [{ ...change, votes: ballot.votes }])
    }
    for (const concurrent of [
      { ...ballot, text: 'Other label' },
      { ...ballot, x: 348 },
    ]) {
      assert.deepEqual(mergeBoard([original], [concurrent], [change]).conflicts, [a.id])
      assert.deepEqual(mergeBoard([original], [change], [concurrent]).conflicts, [a.id])
    }
  }
})

test('protects against deletion, new locks, overlapping coordinates and colliding ids', () => {
  for (const [base, ours, theirs] of [
    [[a], [], [withText]],
    [[a], [withText], []],
    [[a], [withText], [{ ...a, locked: true }]],
    [[a], [{ ...a, x: 5 }], [{ ...a, y: 7 }]],
    [[], [a], [withText]],
  ])
    assert.equal(mergeBoard(base, ours, theirs).conflicts.length, 1)
  assert.deepEqual(mergeBoard([a], [], []).items, [])
})

test('large boards transfer only changed items and reconstruct the exact snapshot', () => {
  const base = Array.from({ length: 500 }, (_, i) => createItem('note', { id: 'n' + i, text: 'Original ' + i }))
  const next = base.slice(1).map((item) => ({ ...item }))
  next[4].text = 'Updated'
  next.push(c)
  const { changes } = boardWrite(base, next)
  assert.ok(changes.length < JSON.stringify(base).length / 100)
  assert.deepEqual(changedItems(base, changes), next)
  assert.ok(boardWrite(base, [...next].reverse()).content)
  assert.ok(boardWrite(base, []).content)
  assert.ok(
    boardWrite(
      base,
      next.map((item) => ({ ...item, text: 'New' })),
    ).content,
  )
  assert.throws(() =>
    changedItems(base, JSON.stringify({ deletes: [], upserts: [{ ...a, html: 'not a supported field' }] })),
  )
})
