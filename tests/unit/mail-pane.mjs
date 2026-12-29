// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalogue } from '../../src/shell/catalogue.js'
import { createHistory } from '../../src/shell/history.js'
import { selectMail } from '../../src/shell/mail.js'

const onespace = '/nc/index.php/apps/onespace/'
const integrated = onespace + 'mail'
const links = { onespace, mail: '/nc/apps/mail/', calendar: '/nc/apps/calendar/' }
globalThis.location = new URL(onespace, 'https://cloud.example.test')

test('Mail and Calendar share one pane, prefer the built-in route and keep native fallbacks', () => {
  const legacy = { ...links, beeflow_mail: '/nc/apps/beeflow_mail/' }
  const apps = catalogue({
    links: { ...legacy, onespace_mail: integrated },
    apps: [{ id: 'onespace_mail', href: integrated }],
  })
  assert.equal(apps.has('onespace_mail'), false)
  assert.equal(apps.get('mail').href, integrated + '#/mail')
  assert.equal(apps.get('calendar').href, integrated + '#/agenda')
  for (const id of ['mail', 'calendar']) {
    assert.equal(apps.get(id).key, 'onespace_mail')
    assert.equal(catalogue({ links: legacy }).get(id).key, 'beeflow_mail')
    assert.equal(catalogue({ links }).get(id).href, links[id])
  }
})

test('Direct built-in bookmarks respect Calendar availability', () => {
  const state = { current: 'onespace_mail', links: { onespace, onespace_mail: integrated } }
  const apps = catalogue(state)
  assert.equal(apps.has('calendar'), false)
  assert.equal(apps.has('bookings'), false)
  globalThis.location = new URL(integrated + '#/agenda/week/2026-12-29', globalThis.location)
  assert.equal(createHistory(state, apps).rootApp, 'mail')
  state.links.calendar = links.calendar
  assert.equal(createHistory(state, catalogue(state)).rootApp, 'calendar')
  globalThis.location.hash = '#/mail/message/123'
  assert.equal(createHistory(state, catalogue(state)).rootApp, 'mail')
})

test('Reused Mail panes only accept explicit numeric message links', () => {
  const replace = []
  const win = {
    document: { querySelector: () => null },
    location: { href: new URL(integrated, globalThis.location).href, replace: (hash) => replace.push(hash) },
  }
  for (const path of ['message/42', 'message/42/edit', 'message/?id=42', '../files', ''])
    selectMail(win, { app: 'mail', path })
  assert.deepEqual(replace, [new URL(integrated + '#/mail/message/42', globalThis.location).href])
})

test('Calendar has a standalone pane and shares Mail when both are available', () => {
  const calendar = onespace + 'calendar'
  const state = {
    current: 'onespace_calendar',
    links: { onespace, onespace_calendar: calendar },
    apps: [{ id: 'onespace_calendar', href: calendar }],
  }
  globalThis.location = new URL(calendar + '#/agenda/week/2026-12-29', globalThis.location)
  const standalone = catalogue(state)
  assert.equal(standalone.has('onespace_calendar'), false)
  assert.equal(standalone.has('mail'), false)
  assert.equal(standalone.get('calendar').key, 'onespace_calendar')
  assert.equal(standalone.get('calendar').href, calendar + '#/agenda')
  assert.equal(createHistory(state, standalone).rootApp, 'calendar')
  state.links.onespace_mail = integrated
  const joint = catalogue(state)
  assert.equal(joint.get('calendar').key, 'onespace_mail')
  assert.equal(joint.get('calendar').href, integrated + '#/agenda')
  assert.equal(createHistory(state, joint).rootApp, 'calendar')
  globalThis.location = new URL(integrated + '#/agenda/week/2026-12-29', globalThis.location)
  assert.equal(createHistory({ ...state, current: 'onespace_mail' }, joint).rootApp, 'calendar')
})

test('An explicitly disabled integrated Calendar keeps the native Calendar link', () => {
  const state = { current: 'onespace_mail', links: { ...links, onespace_mail: integrated, onespace_calendar: '' } }
  const apps = catalogue(state)
  assert.equal(apps.get('calendar').key, 'calendar')
  assert.equal(apps.get('calendar').href, links.calendar)
  globalThis.location = new URL(integrated + '#/agenda', globalThis.location)
  assert.equal(createHistory(state, apps).rootApp, 'mail')
})
