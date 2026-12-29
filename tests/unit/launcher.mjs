// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { searchApps } from '../../src/shell/chrome/search.js'

const apps = new Map(
  [
    { id: 'planner', name: 'Planner' },
    { id: 'tasks', name: 'My tasks', parent: 'planner' },
    { id: 'photoeditor', name: 'Photo editor' },
    { id: 'photos', name: 'Photos' },
    { id: 'calendar', name: 'Calendar' },
    { id: 'bookings', name: 'Booking links', parent: 'calendar' },
    { id: 'custom', name: 'Café notes' },
  ].map((app) => [app.id, app]),
)

test('The launcher keeps catalogue order and uses one pin per parent', () => {
  assert.deepEqual([...searchApps(apps, '  ').keys()], ['planner', 'photoeditor', 'photos', 'calendar', 'custom'])
  assert.equal(searchApps(apps, '').get('planner').id, 'planner')
  assert.equal(searchApps(apps, 'Mijn taken').get('planner').id, 'tasks')
  assert.equal(searchApps(apps, 'Booking links').get('calendar').id, 'bookings')
})

test('Enter opens a matching app name before keyword matches', () => {
  assert.deepEqual([...searchApps(apps, '  PHOTOS ').keys()], ['photos', 'photoeditor'])
  assert.deepEqual([...searchApps(apps, 'Photo').keys()], ['photoeditor', 'photos'])
})

test('Booking aliases and app-qualified searches go directly to the available destination', () => {
  const dutch = new Map(apps)
  dutch.set('calendar', { id: 'calendar', name: 'Agenda' })
  dutch.set('bookings', { id: 'bookings', name: 'Afspraaklinks', parent: 'calendar' })
  for (const catalogue of [apps, dutch]) {
    for (const query of ['bookings', 'boekingen', 'Booking links', 'afspraaklinks']) {
      assert.equal(searchApps(catalogue, query).get('calendar')?.id, 'bookings', query)
    }
    assert.equal(searchApps(catalogue, 'calendar').get('calendar')?.id, 'calendar')
    assert.equal(searchApps(catalogue, 'agenda').get('calendar')?.id, 'calendar')
  }
  assert.equal(searchApps(apps, 'calendar booking links').get('calendar')?.id, 'bookings')
  assert.equal(searchApps(dutch, 'agenda afspraaklinks').get('calendar')?.id, 'bookings')
  assert.equal(searchApps(apps, 'planner my tasks').get('planner')?.id, 'tasks')
  dutch.delete('bookings')
  assert.equal(searchApps(dutch, 'boekingen').size, 0)
})

test('App search handles multiple terms, accents and no matches', () => {
  assert.deepEqual([...searchApps(apps, 'notes    cafe').keys()], ['custom'])
  assert.deepEqual([...searchApps(apps, 'poker planning').keys()], ['planner'])
  assert.equal(searchApps(apps, 'pizza').size, 0)
})
