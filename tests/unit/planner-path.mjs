// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { taskViewKey, taskViewPath, resumeTaskPath } from '../../src/shared/planner-path.js'

test('Planner personal links round-trip views, assigned board filters and collection IDs', () => {
  for (const key of [
    'day',
    'all',
    'important',
    'planned',
    'assigned',
    'done',
    'dav:sales team + € 25% #1',
    'plan:atlas-2015',
  ]) {
    assert.equal(taskViewKey(taskViewPath(key)), key)
  }
  assert.equal(taskViewPath('all'), '')
  assert.equal(taskViewKey('today'), 'day')
})

test('Planner resume never replays creation, malformed identifiers or arbitrary paths', () => {
  for (const value of [
    'nieuw',
    'list/',
    'list/%',
    'list/..',
    'list/%00',
    'list/a%2Fb',
    'list/a%5Cb',
    'board/1/kaart/id',
    'https://other.invalid',
  ]) {
    assert.equal(resumeTaskPath(value), '')
  }
})
