// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effectScope, nextTick, reactive, ref, shallowRef } from 'vue'
import { boardIndex } from '../../src/planner/store/board-index.js'
import { useCardFilters } from '../../src/planner/store/useCardFilters.js'
import { useCardDraft } from '../../src/planner/cards/useCardDraft.js'

const user = { user: 'owner', name: 'Avery' }
const card = (id, fields = {}) => ({
  id,
  title: id,
  description: '',
  type: 'task',
  priority: 'normal',
  number: 1,
  list: 'open',
  assignees: [],
  checks: [],
  comments: [],
  labels: [],
  depends: [],
  ...fields,
})

function fixture(cards) {
  const board = shallowRef({
    role: 'owner',
    title: 'Project Demo',
    lists: [{ id: 'open' }, { id: 'done', done: true }, { id: 'hidden', archived: true }],
    cards,
    labels: [{ id: 'support', title: 'Helpdesk' }],
    people: [],
    members: [],
    sprints: [],
  })
  const index = boardIndex(board, user)
  const today = ref('2026-03-26')
  const filters = useCardFilters(index, user.user, today)
  const plan = reactive({ board, today, uid: user.user, ...index, ...filters })
  return { board, plan }
}

test('Board indexes retain archived links and track changes in effective permissions', () => {
  const { board, plan } = fixture([card('item'), card('old', { list: 'hidden' }), card('deleted', { deleted: true })])
  assert.deepEqual(
    plan.cards.map((c) => c.id),
    ['item'],
  )
  assert.equal(plan.cardById('old').list, 'hidden')
  assert.ok(plan.edit && plan.manage && plan.owner)
  board.value = { ...board.value, role: 'viewer' }
  assert.equal(plan.edit, false)
  assert.equal(plan.manage, false)
  assert.equal(plan.owner, false)
})

test('Filters compose without changing board order or following parent cycles forever', () => {
  const { plan } = fixture([
    card('one', { parent: 'two', due: '2026-03-25', assignees: ['owner'] }),
    card('two', { parent: 'one', due: '2026-03-29', priority: 'high', labels: ['support'] }),
    card('three', { due: '2026-04-02', assignees: ['owner'], depends: ['one'] }),
    card('four', { due: '2026-04-03', comments: [{ text: 'Customer feedback' }] }),
  ])
  const visible = () => plan.visible.map((c) => c.id)
  plan.filters.parent = 'other'
  assert.deepEqual(visible(), [])
  plan.filters.parent = 'one'
  plan.filters.sort = 'priority'
  assert.deepEqual(visible(), ['two', 'one'])
  plan.clear()
  plan.filters.due = 'soon'
  assert.deepEqual(visible(), ['two', 'three'])
  plan.filters.mine = true
  plan.filters.status = 'blocked'
  assert.deepEqual(visible(), ['three'])
  plan.clear()
  plan.filters.query = 'HELPDESK'
  assert.deepEqual(visible(), ['two'])
  plan.filters.query = 'feedback'
  assert.deepEqual(visible(), ['four'])
  plan.clear()
  assert.deepEqual(visible(), ['one', 'two', 'three', 'four'])
})

test('Live updates preserve a local draft and resolve conflicts per field', async (ctx) => {
  const { board, plan } = fixture([card('one')])
  const scope = effectScope()
  ctx.after(() => scope.stop())
  const draft = scope.run(() => useCardDraft(plan, { id: 'one' }))
  draft.data.title = 'Local'
  draft.data.priority = 'urgent'
  draft.step.value = ' First step '
  draft.addStep()
  assert.deepEqual(board.value.cards[0].checks, [])
  board.value = {
    ...board.value,
    cards: [card('one', { title: 'Shared', description: 'New context', priority: 'low' })],
  }
  await nextTick()
  assert.equal(draft.data.description, 'New context')
  assert.equal(draft.data.title, 'Local')
  assert.deepEqual(draft.conflicts.value.sort(), ['priority', 'title'])
  draft.acceptLatest('priority')
  draft.acceptLatest('title', true)
  assert.equal(draft.data.priority, 'low')
  assert.deepEqual(draft.conflicts.value, [])
  assert.deepEqual(draft.changes.value, { title: 'Local', checks: [{ text: 'First step', done: false }] })
})

test('Shortcut counts reflect the current search, board scope and mutually exclusive assignments', () => {
  const { plan } = fixture([
    card('Design', { assignees: ['owner'], due: '2026-03-20' }),
    card('Design check', { due: '2026-03-21', backlog: true, depends: ['Design'] }),
    card('Technical review', { due: '2026-03-23' }),
    card('Design notes', { due: '2026-03-23', status: 'done', depends: ['Design'] }),
  ])
  plan.filters.query = 'design'
  assert.equal(plan.countFor('status', 'blocked', false), 1)
  assert.equal(plan.blocked(plan.cards[3]), false)
  assert.deepEqual(plan.blockers(plan.cards[3]), [plan.cards[0]])
  assert.equal(plan.countFor('due', 'late', true), 1)
  assert.equal(plan.countFor('due', 'late', false), 2)
  plan.filters.mine = true
  assert.equal(plan.countFor('assignee', '-', false), 2)
  assert.equal(plan.countFor('status', 'blocked', false), 0)
  assert.equal(plan.filters.mine, true)
  plan.filters.due = 'today'
  assert.equal(plan.visible.length, 0)
  assert.equal(plan.countFor('due', 'late', false), 1)
  assert.deepEqual(plan.blockers(plan.cards[1]), [plan.cards[0]])
})
