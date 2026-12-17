// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupTasks, taskFamily } from '../../src/tasks/task-groups.js'

test('A matching id in a different list or Planner cannot become a task parent', () => {
  const parent = { id: 'a', sourceKey: 'personal' }
  const child = { id: 'b', parent: 'a', sourceKey: 'personal' }
  const other = { id: 'a', sourceKey: 'work' }
  const card = { id: 'a', boardId: 'b', sourceKey: 'personal' }
  const family = taskFamily([parent, child, other, card])
  assert.equal(family.parentOf(child), parent)
  assert.deepEqual(family.childrenOf(parent), [child])
  assert.deepEqual(family.childrenOf(other), [])
  assert.deepEqual(family.childrenOf(card), [])
  assert.equal(family.parentOf({ ...card, parent: 'a' }), null)
})

test('Delimiters in user-provided ids do not combine unrelated lists', () => {
  const parent = { id: 'a|b', sourceKey: 'work' }
  const child = { id: 'c', parent: 'a|b', sourceKey: 'work' }
  const other = { id: 'b', sourceKey: 'work|a' }
  const family = taskFamily([parent, child, other])
  assert.equal(family.parentOf(child), parent)
  assert.deepEqual(family.childrenOf(other), [])
})

test('Group by source uses stable ids, even if names match', () => {
  const groups = groupTasks(
    [
      { source: 'Inbox', sourceKey: 'a' },
      { source: 'Inbox', sourceKey: 'b' },
    ],
    'source',
    '2026-01-01',
  )
  assert.equal(groups.length, 2)
  assert.notEqual(groups[0].key, groups[1].key)
})

test('Due buckets use calendar days across a year boundary and place completed tasks last', () => {
  const tasks = [
    { due: '2027-01-08' },
    { due: '2027-01-07' },
    { due: '2026-12-30' },
    { due: '2026-12-31' },
    { due: '2027-01-01' },
    {},
    { due: '2026-12-28', done: true },
  ]
  assert.deepEqual(
    groupTasks(tasks, 'due', '2026-12-31').map((group) => group.items[0]),
    [tasks[2], tasks[3], tasks[4], tasks[1], tasks[0], tasks[5], tasks[6]],
  )
})
