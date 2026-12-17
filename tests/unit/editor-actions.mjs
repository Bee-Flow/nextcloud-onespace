// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computed, effectScope, reactive, ref, shallowRef } from 'vue'
import { bindCard } from '../../src/planner/cards/card-actions.js'
import { taskEdits } from '../../src/tasks/editor-actions.js'

function prepareCard(ctx) {
  const scope = effectScope()
  ctx.after(() => scope.stop())
  const p = {
    active: true,
    current: { name: 'card', params: {} },
    board: {
      id: 'board',
      version: 7,
      labels: [
        { id: 'one', title: 'Review' },
        { id: 'two', title: 'review' },
      ],
    },
  }
  const original = { title: '', description: '', due: '', labels: [], checks: [] }
  const data = reactive(structuredClone(original))
  const changes = computed(() =>
    Object.fromEntries(Object.entries(data).filter(([k, v]) => JSON.stringify(original[k]) !== JSON.stringify(v))),
  )
  const root = { contains: (el) => el?.owner === root, querySelector: () => null }
  const form = shallowRef({ isConnected: true, checkValidity: () => true, closest: () => root })
  const save = ctx.mock.fn(() => true)
  const controls = scope.run(() =>
    bindCard({
      p,
      form,
      data,
      changes,
      save,
      existing: false,
      current: ref(),
      edit: ref(true),
      step: ref(''),
      discussion: ref(null),
      editing: ref(false),
      conflicts: ref([]),
      local: ref(''),
      fields: {},
    }),
  )
  const abort = new AbortController()
  function run(key, value, revision = controls.status()?.revision) {
    const field = {
      owner: root,
      closest: (selector) => (selector === '[data-pl-field]' ? { dataset: { plField: key } } : null),
    }
    return controls.run(revision, key, field, value, abort.signal)
  }
  return { controls, data, p, run, save, abort }
}

test('Successive field changes stage a single card and never save an outdated revision', async (ctx) => {
  const { controls, data, run, save } = prepareCard(ctx)
  const old = controls.status().revision
  assert.equal(await run('title', 'Design'), true)
  assert.equal(await run('description', 'Ignored', old), false)
  assert.equal(await run('description', 'Check the contrast'), true)
  assert.equal(await run('checks', 'Review'), true)
  assert.equal(await run('checks', 'Review'), false)
  assert.equal(await run('labels', 'Review'), false)
  assert.equal(await run('due', '2026-02-29'), false)
  assert.equal(await run('due', '2028-02-29'), true)
  assert.equal(data.description, 'Check the contrast')
  assert.equal(save.mock.callCount(), 0)
  assert.equal(await run('save', '', old), false)
  assert.equal(await run('save'), true)
  assert.equal(save.mock.callCount(), 1)
})

test('Manual input, a different board revision or a cancellation invalidate prepared changes', async (ctx) => {
  const { controls, data, p, run, save } = prepareCard(ctx)
  assert.equal(await run('title', 'Design'), true)
  const old = controls.status().revision
  p.board.version++
  assert.equal(await run('save', '', old), false)
  data.description = 'Unsaved text'
  assert.equal(controls.status().writable, false)
  assert.equal(await run('save'), false)
  const other = prepareCard(ctx)
  other.abort.abort()
  assert.equal(await other.run('title', 'Late'), false)
  assert.equal(other.data.title, '')
  assert.equal(save.mock.callCount(), 0)
})

test('Tasks refuse a stale field, an inverted date range and unsaved keyboard input', async (ctx) => {
  const scope = effectScope()
  ctx.after(() => scope.stop())
  const fields = { title: ref('Draft'), start: ref(''), due: ref(''), description: ref('') }
  const controls = Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [
      key,
      {
        get value() {
          return field.value
        },
      },
    ]),
  )
  const dialog = shallowRef({
    isConnected: true,
    open: true,
    contains: (el) => Object.values(controls).includes(el),
    querySelector: (selector) => controls[selector.match(/"(.+)"/)?.[1]],
  })
  const actions = scope.run(() =>
    taskEdits({ parent: {}, taskAccess: () => ({ canAddChild: false }) }, dialog, fields, {
      tag: ref(''),
      done: ref(false),
      confirm: ref(false),
      source: ref('personal'),
    }),
  )
  const signal = new AbortController().signal
  const run = (key, value, revision = actions.status()?.revision) =>
    actions.run(revision, key, controls[key], value, signal)
  const initial = actions.status().revision
  assert.equal(await run('start', '2027-01-30'), true)
  assert.equal(await run('due', '2027-02-01', initial), false)
  assert.equal(await run('due', '2027-01-29'), false)
  assert.equal(await run('due', '2027-02-01'), true)
  controls.title.composing = true
  assert.equal(actions.status(), undefined)
  controls.title.composing = false
  fields.title.value = 'Manual change'
  assert.equal(actions.status(), undefined)
  assert.equal(await run('title', 'Late'), false)
  assert.equal(fields.title.value, 'Manual change')
})
