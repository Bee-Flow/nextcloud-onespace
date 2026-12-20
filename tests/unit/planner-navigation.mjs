// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { shallowRef } from 'vue'
import { boardDirectory } from '../../src/planner/store/board-directory.js'
import { boardRoute, preferredBoard } from '../../src/planner/store/board-routes.js'

const first = { id: '1'.repeat(24), title: 'Release train', version: 1, role: 'editor' }
const second = { id: '2'.repeat(24), title: 'Design', version: 1, role: 'viewer' }
const error = (status) => Object.assign(new Error('HTTP ' + status), { status })

function fixture(boards = [first, second]) {
  const summaryList = shallowRef([])
  const reads = []
  return {
    summaryList,
    reads,
    directory: boardDirectory(summaryList, async () => {
      reads.push('list')
      return boards
    }),
    recent: second.id,
    shortcut: true,
    current: () => true,
    forget: () => reads.push('forget'),
    async getBoard(id) {
      reads.push(id)
      const board = boards.find((item) => item.id === id)
      if (!board) throw error(403)
      return { board }
    },
  }
}

test('Board and sprint shortcuts are distinct from explicit links and creation dialogs', () => {
  assert.deepEqual(boardRoute('boards'), { shortcut: true, tab: 'bord' })
  assert.deepEqual(boardRoute('sprints'), { shortcut: true, tab: 'sprints' })
  assert.deepEqual(boardRoute('poker'), { tab: 'poker' })
  assert.deepEqual(boardRoute('nieuw'), { dialog: 'new' })
  assert.deepEqual(boardRoute('import'), { dialog: 'import' })
  for (const tab of ['kaart', 'bord', 'sprints', 'poker', 'backlog', 'tijdlijn', 'inzicht']) {
    assert.deepEqual(boardRoute(first.id + '/' + tab + '/card'), { target: first.id, tab, detail: 'card' })
  }
  assert.equal(boardRoute('boards/bord').target, 'boards')
  assert.equal(boardRoute('../sprints').target, '')
})

test('Sidebar, picker and board navigation share a single summary read, unrelated to assignments', async () => {
  const state = fixture()
  const pending = state.directory.read()
  assert.equal(state.directory.boardsLoading.value, true)
  assert.equal(state.directory.read(true), pending)
  await pending
  assert.deepEqual(state.reads, ['list'])
  assert.deepEqual(state.summaryList.value, [first, second])
  assert.equal(state.directory.boardsLoading.value, false)
  assert.equal(await preferredBoard(state), second)
  assert.deepEqual(state.reads, ['list', second.id])
})

test('A direct recent-board read is sufficient, and archived or missing preferences fall back safely', async () => {
  const recent = fixture()
  assert.equal(await preferredBoard(recent), second)
  assert.deepEqual(recent.reads, [second.id])
  const removed = fixture([first])
  assert.equal(await preferredBoard(removed), first)
  assert.deepEqual(removed.reads, [second.id, 'forget', 'list', first.id])
  const archived = fixture([{ ...second, archived: true }, first])
  assert.equal(await preferredBoard(archived), first)
  assert.deepEqual(archived.reads, [second.id, 'list', first.id])
  for (const boards of [[], [{ ...second, deleted: true }], [{ ...second, archived: true }]]) {
    assert.equal(await preferredBoard(fixture(boards)), null)
  }
})

test('A revoked cached selection is retried once against a fresh directory, never in a loop', async () => {
  const state = fixture([first])
  await state.directory.read()
  state.summaryList.value = [second, first]
  assert.equal(await preferredBoard(state), first)
  assert.deepEqual(state.reads, ['list', second.id, 'forget', 'list', first.id])
  assert.deepEqual(state.summaryList.value, [first])

  const denied = fixture()
  await denied.directory.read()
  denied.getBoard = async (id) => {
    denied.reads.push(id)
    throw error(404)
  }
  assert.equal(await preferredBoard(denied), null)
  assert.deepEqual(denied.reads, ['list', second.id, 'forget', 'list', first.id])
  assert.deepEqual(denied.summaryList.value, [])
})

test('Stale loads after leaving Planner cannot replace a newer read or reintroduce a revoked board', async () => {
  const overview = shallowRef([first])
  const stale = Promise.withResolvers()
  const fresh = Promise.withResolvers()
  const requests = [stale, fresh]
  const directory = boardDirectory(overview, () => requests.shift().promise)
  const old = directory.read()
  await Promise.resolve()
  directory.invalidate()
  assert.deepEqual(overview.value, [])
  const current = directory.read()
  fresh.resolve([second])
  assert.equal(await current, true)
  stale.resolve([first])
  assert.equal(await old, false)
  assert.deepEqual(overview.value, [second])
})

test('A failed summary read clears private metadata and retries without resetting the task view', async () => {
  const overview = shallowRef([first])
  let allowed = false
  const directory = boardDirectory(overview, async () => {
    if (!allowed) throw error(403)
    return [second]
  })
  await assert.rejects(directory.read(), { status: 403 })
  assert.deepEqual(overview.value, [])
  assert.equal(directory.boardsFailed.value, true)
  allowed = true
  assert.equal(await directory.read(), true)
  assert.equal(directory.boardsFailed.value, false)
  assert.deepEqual(overview.value, [second])
})

test('A current edit survives a slower summary page, but the latest access level and membership win', async () => {
  const overview = shallowRef([first])
  const response = Promise.withResolvers()
  const directory = boardDirectory(overview, () => response.promise)
  const pending = directory.read()
  await Promise.resolve()
  const updated = { ...first, version: 3, title: 'Release plan' }
  overview.value = [updated, second]
  response.resolve([{ ...first, role: 'viewer' }])
  await pending
  assert.deepEqual(overview.value, [{ ...updated, role: 'viewer' }])
})
