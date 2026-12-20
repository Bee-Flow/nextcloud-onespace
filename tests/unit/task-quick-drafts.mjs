// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ref } from 'vue'
import { useQuickDrafts } from '../../src/tasks/useQuickDrafts.js'

function fixture() {
  const view = { screen: ref('day'), assignedSource: ref('private'), defaults: ref({ due: '2026-12-22' }) }
  return { ...view, ...useQuickDrafts(view) }
}

test('Switching list or date during a write cannot move a draft or refocus the old view', () => {
  const { assignedSource, defaults, newTitle, captureDraft } = fixture()
  newTitle.value = 'Call the doctor'
  const finish = captureDraft()
  assignedSource.value = 'team'
  assert.equal(newTitle.value, '')
  newTitle.value = 'Review report'
  assert.equal(finish({ sourceKey: 'private' }), false)
  assert.equal(newTitle.value, 'Review report')
  defaults.value.due = '2026-12-23'
  assert.equal(newTitle.value, '')
  defaults.value.due = '2026-12-22'
  assert.equal(newTitle.value, 'Review report')
  assignedSource.value = 'private'
  assert.equal(newTitle.value, '')
})

test('A later draft with the same title survives the preceding write', () => {
  const { newTitle, captureDraft } = fixture()
  newTitle.value = 'Test run'
  const finish = captureDraft()
  newTitle.value = ''
  newTitle.value = 'Test run'
  assert.ok(finish())
  assert.equal(newTitle.value, 'Test run')
})

test('Creating the first list preserves the next quick entry and its date', () => {
  const { assignedSource, newTitle, captureDraft } = fixture()
  assignedSource.value = ''
  newTitle.value = 'Plan launch'
  const finish = captureDraft()
  newTitle.value = 'Review launch plan'
  assignedSource.value = 'new-list'
  assert.ok(finish({ sourceKey: 'new-list' }))
  assert.equal(newTitle.value, 'Review launch plan')
})
