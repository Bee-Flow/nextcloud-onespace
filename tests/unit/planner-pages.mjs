// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readBoards } from '../../src/planner/pages.js'

const board = (n) => ({ id: n.toString(16).padStart(24, '0'), title: 'Sprint ' + n, changed: n === 4 ? 2 : 1 })
test('board pages use stable IDs and display the most recent changes first', async () => {
  const requests = []
  const pages = [
    { boards: [board(1), board(4)], next: board(4).id },
    { boards: [board(10)], next: null },
  ]
  const received = await readBoards(async (path) => {
    requests.push(path)
    return pages.shift()
  }, 'assigned')
  assert.deepEqual(requests, ['boards?assigned=1&limit=12', 'boards?assigned=1&limit=12&after=' + board(4).id])
  assert.deepEqual(received, [board(4), board(1), board(10)])
})
test('old servers and empty pages are supported', async () => {
  assert.deepEqual(await readBoards(async () => ({ boards: [board(4), board(1)] })), [board(4), board(1)])
  assert.deepEqual(await readBoards(async () => ({ boards: [], next: null })), [])
})
test('invalid or repeated cursors cannot cause loops or partial results', async () => {
  for (const next of [board(4).id, 'never', board(1).id]) {
    let count = 0
    await assert.rejects(
      readBoards(async () => {
        assert(++count <= 2)
        return { boards: [board(1)], next }
      }, 'details'),
      /Invalid Planner/,
    )
  }
  await assert.rejects(
    readBoards(async () => ({ boards: [], next: board(1).id })),
    /Invalid Planner/,
  )
  await assert.rejects(
    readBoards(async () => ({ boards: [board(3), board(2)], next: null })),
    /Invalid Planner/,
  )
})
