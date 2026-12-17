// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { reactive, ref, shallowRef } from 'vue'
import { useTaskAccess } from '../../src/tasks/useTaskAccess.js'

function workspace() {
  const row = { key: 'todo-1', sourceKey: 'work', etag: 'a' }
  const work = { key: 'work', add: true }
  const props = reactive({ active: true })
  const data = {
    tasks: shallowRef([row]),
    loading: ref(false),
    refreshing: ref(false),
    busy: reactive(new Set()),
    errors: reactive({}),
  }
  const view = {
    screen: ref('all'),
    query: ref(''),
    list: ref(null),
    assignedSource: ref('work'),
    sourceMap: shallowRef(new Map([['work', work]])),
  }
  const state = {
    connected: true,
    editor: shallowRef(null),
    saving: ref(false),
    issue: ref(''),
    newTitle: ref(''),
  }
  return { ...useTaskAccess(props, data, view, state), props, data, view, state, row, work }
}

test('Title-only actions need a writable target and must preserve existing drafts', () => {
  const { canAddByTitle, props, data, view, state, work } = workspace()
  assert.equal(canAddByTitle.value, true)
  props.draft = { title: 'Draft' }
  assert.equal(canAddByTitle.value, false)
  props.draft = null
  state.newTitle.value = 'Typing'
  assert.equal(canAddByTitle.value, false)
  state.newTitle.value = ''
  view.screen.value = 'today'
  assert.equal(canAddByTitle.value, false)
  view.screen.value = 'work'
  view.list.value = work
  assert.equal(canAddByTitle.value, true)
  data.refreshing.value = true
  assert.equal(canAddByTitle.value, false)
  data.refreshing.value = false
  view.sourceMap.value = new Map()
  assert.equal(canAddByTitle.value, false)
})

test('An open editor rechecks the exact mounted row, list and permissions at execution', () => {
  const { taskAccess, data, props, state, view, row, work } = workspace()
  state.editor.value = { item: row }
  assert.deepEqual(taskAccess('work'), { canAddChild: true })
  view.sourceMap.value = new Map([
    ['private', { key: 'private', add: true }],
    ['work', { ...work, add: false }],
  ])
  assert.equal(taskAccess('private'), undefined)
  assert.deepEqual(taskAccess('work'), { canAddChild: false })
  state.editor.value = { parent: row }
  assert.equal(taskAccess('work'), undefined)
  state.editor.value = { item: row }
  view.sourceMap.value = new Map([['work', { ...work, readOnly: true }]])
  assert.equal(taskAccess('work'), undefined)
  view.sourceMap.value = new Map([['work', work]])
  data.busy.add(row.key)
  assert.equal(taskAccess('work'), undefined)
  data.busy.delete(row.key)
  props.active = false
  assert.equal(taskAccess('work'), undefined)
  props.active = true
  assert.deepEqual(taskAccess('work'), { canAddChild: true })
  data.tasks.value = [{ ...row }]
  assert.equal(taskAccess('work'), undefined)
})
