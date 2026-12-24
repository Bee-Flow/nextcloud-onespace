// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reactive, shallowRef } from 'vue'
import { bindCardMove } from '../../src/planner/board/card-move.js'

function fixture(boardId = 'plan') {
  const area = { value: { isConnected: true } }
  const a = { id: 'a', list: 'left' }
  const b = { id: 'b', list: 'left' }
  const c = { id: 'c', list: 'right' }
  const d = { id: 'd', list: 'right' }
  const e = { id: 'e', list: 'right' }
  const lanes = shallowRef([
    { id: 'left', cards: [a, b], total: 2 },
    { id: 'right', title: 'Review', done: false, cards: [c, d, e], total: 3 },
  ])
  const batch = { items: (lane) => lane.cards.slice(0, 2), next: (lane) => lane.cards[2]?.id || '' }
  const p = reactive({
    board: { id: boardId, version: 1 },
    cards: [a, b, c, d, e],
    active: true,
    view: 'bord',
    edit: true,
    filters: {},
  })
  const requests = []
  function move({ item, to, before }) {
    const id = item.dataset.card
    const list = to.dataset.column
    requests.push({ id, list, before })
    p.board.version++
    const cards = p.cards.filter((card) => card.id !== id)
    cards.splice(before ? cards.findIndex((card) => card.id === before) : cards.length, 0, { id, list })
    p.cards = cards
    return { id }
  }
  const { vMoveTarget, oneSpaceMove: api } = bindCardMove({ p, area, lanes, batch, move })
  const nodes = {}
  for (const lane of lanes.value) {
    const stack = {
      dataset: { column: lane.id, next: batch.next(lane) },
      matches: (selector) => selector === '.pl-stack[data-column]',
      closest: (selector) => (selector === '.pl-board' ? area.value : null),
    }
    nodes[lane.id] = stack
    vMoveTarget.mounted(stack, { value: lane })
    for (const card of batch.items(lane)) {
      const item = {
        parentElement: stack,
        dataset: { card: card.id },
        matches: (selector) => selector === '.pl-card[data-card]',
        closest: () => null,
      }
      nodes[card.id] = item
      vMoveTarget.mounted(item, { value: card })
    }
  }
  return { p, lanes, area, api, requests, vMoveTarget, ...nodes }
}

test('Moves before a card, within a lane or at the loaded batch boundary', async () => {
  for (const [item, list, before, expected] of [
    ['a', 'right', 'd', 'd'],
    ['b', 'left', 'a', 'a'],
    ['a', 'left', null, ''],
    ['a', 'right', null, 'e'],
  ]) {
    const f = fixture()
    const args = [f[item], f[list], before && f[before]]
    assert.equal(f.api.canMove(...args), true)
    assert.equal(await f.api.move(...args, f.api.revision), true)
    assert.deepEqual(f.requests, [{ id: item, list, before: expected }])
  }
})

test('Rejects no-ops, clones, foreign anchors, changed revisions and locked boards before dispatch', async () => {
  const { api, p, a, b, left, right, c, d, requests, area, lanes } = fixture()
  for (const args of [
    [a, left, a],
    [a, left, b],
    [b, left],
    [d, right],
    [a, right, b],
    [{ ...a }, right],
    [a, { ...right }],
    [a, right, { ...c }],
  ]) {
    assert.equal(api.canMove(...args), false)
    assert.equal(await api.move(args[0], args[1], args[2], api.revision), false)
  }
  for (const [obj, key, value] of [
    [p, 'active', false],
    [p, 'edit', false],
    [p, 'busy', true],
    [p, 'current', {}],
    [p, 'offline', true],
    [p, 'dragging', true],
    [p.filters, 'sort', 'title'],
    [area.value, 'isConnected', false],
    [lanes.value[1], 'limit', 3],
    [right.dataset, 'next', ''],
    [a.dataset, 'card', 'b'],
    [lanes, 'value', lanes.value.map((lane) => ({ ...lane }))],
  ]) {
    const original = obj[key]
    assert.equal(api.canMove(a, right), true)
    const revision = api.revision
    obj[key] = value
    assert.equal(await api.move(a, right, null, revision), false)
    obj[key] = original
  }
  assert.deepEqual(requests, [])
})

test('A successful response without the requested order does not confirm a move', async () => {
  const { api, p, a, right, c } = fixture()
  const pending = api.move(a, right, c, api.revision)
  p.cards.reverse()
  assert.equal(await pending, false)
})

test('Reused nodes require a new offer after a lane changes its completion rule', async () => {
  const { api, p, a, right, c, requests, lanes, vMoveTarget } = fixture()
  const offered = api.revision
  assert.ok(typeof offered === 'string' && offered.length)
  assert.equal(api.canMove(a, right, c), true)
  assert.equal(await api.move(a, right, c), false)
  p.board.version++
  lanes.value = lanes.value.map((lane) => ({
    ...lane,
    done: lane.id === 'right',
    cards: lane.cards.map((card) => ({ ...card })),
  }))
  assert.equal(api.canMove(a, right, c), false)
  const left = a.parentElement
  vMoveTarget.updated(left, { value: lanes.value[0] })
  vMoveTarget.updated(right, { value: lanes.value[1] })
  assert.equal(api.canMove(a, right, c), false)
  vMoveTarget.updated(a, { value: lanes.value[0].cards[0] })
  vMoveTarget.updated(c, { value: lanes.value[1].cards[0] })
  assert.equal(api.canMove(a, right, c), true)
  assert.notEqual(api.revision, offered)
  assert.equal(await api.move(a, right, c, offered), false)
  assert.deepEqual(requests, [])
  assert.equal(await api.move(a, right, c, api.revision), true)
  assert.deepEqual(requests, [{ id: 'a', list: 'right', before: 'c' }])
})

test('A matching version from a different board cannot authorize a move', async () => {
  const { api, p, a, right, requests } = fixture()
  const offered = api.revision
  const other = fixture('other')
  assert.notEqual(other.api.revision, offered)
  assert.equal(await other.api.move(other.a, other.right, null, offered), false)
  p.board = other.p.board
  assert.equal(api.revision, null)
  assert.equal(api.canMove(a, right), false)
  assert.equal(await api.move(a, right, null, offered), false)
  assert.equal(await api.move(a, right, null, other.api.revision), false)
  assert.deepEqual([...requests, ...other.requests], [])
})
