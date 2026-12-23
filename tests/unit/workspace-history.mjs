// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHistory } from '../../src/shell/history.js'

const links = { onespace: '/nc/apps/onespace/', help: '/nc/apps/support/assistant' }
const apps = new Map([
  ['home', {}],
  ['help', {}],
  ['planner', {}],
  ['tasks', { parent: 'planner' }],
])

function open(current, url, panel) {
  globalThis.location = new URL(url, 'https://cloud.example.test')
  return createHistory({ current, links }, apps, panel)
}

test('Each native entry point restores the right workspace on Back', () => {
  for (const [current, url, expected] of [
    ['onespace', links.onespace, 'home'],
    ['files', '/nc/apps/files/', 'files'],
    ['beeflow_agenda', '/nc/apps/calendar/', 'calendar'],
    ['beeflow_mail', '/nc/apps/mail/#/agenda/week', 'calendar'],
    ['beeflow_mail', '/nc/apps/mail/#/folder/3', 'mail'],
  ]) {
    assert.equal(open(current, url).rootApp, expected)
  }
})

test('A direct extension route must match both the current app and the registered path', () => {
  const panel = { id: 'help', app: 'support' }
  assert.equal(open('support', links.help, panel).rootApp, 'help')
  assert.equal(open('files', links.help, panel).rootApp, 'files')
  assert.equal(open('support', '/nc/apps/support/other', panel).rootApp, 'support')
})

test('Old task bookmarks open inside Planner without adding a Back step or replaying a draft', (t) => {
  const previous = { window: globalThis.window, history: globalThis.history, location: globalThis.location }
  t.after(() => Object.assign(globalThis, previous))
  for (const [current, base, prefix] of [
    ['onespace', links.onespace, '#/'],
    ['files', '/nc/apps/files/?dir=%2FProjects', '#onespace/'],
  ]) {
    const visits = []
    const urls = []
    globalThis.window = new EventTarget()
    globalThis.history = {
      replaceState: (state, _, url) => urls.push(url),
      pushState: () => assert.fail('Unexpected additional history entry'),
    }
    const root = open(current, base + prefix + 'tasks/nieuw')
    root.start({ go: (view, fromHistory) => visits.push({ view, fromHistory }) })
    assert.deepEqual(visits, [{ view: { app: 'tasks', path: 'nieuw' }, fromHistory: true }])
    assert.deepEqual(urls, [globalThis.location.origin + base + prefix + 'planner/tasks/nieuw'])
  }
})

test('Native Mail and Calendar switches and Back follow the current hash', (t) => {
  const previous = { window: globalThis.window, document: globalThis.document, location: globalThis.location }
  t.after(() => Object.assign(globalThis, previous))
  globalThis.window = new EventTarget()
  const dataset = {}
  globalThis.document = { body: { dataset } }
  const session = {}
  const visits = []
  const routes = open('beeflow_mail', '/nc/apps/mail/#/mail')
  routes.start({
    session,
    go(view) {
      visits.push(view.app)
      session.entry = view
      dataset.wpView = view.app
    },
  })
  for (const [hash, name] of [
    ['#/agenda/week/2026-12-23', 'hashchange'],
    ['#onespace/planner', 'hashchange'],
    ['#/agenda/week/2026-12-23', 'popstate'],
    ['#/mail', 'popstate'],
  ]) {
    globalThis.location.hash = hash
    globalThis.window.dispatchEvent(new Event(name))
  }
  assert.deepEqual(visits, ['mail', 'calendar', 'planner', 'calendar', 'mail'])
})

test('Calendar bookmarks use local calendar roots, validate dates and protect event editors', async () => {
  const { calendarDestination, canLeaveCalendar } = await import('../../src/shell/calendar-route.js')
  open('onespace', links.onespace)
  const info = { key: 'calendar', href: '/nc/index.php/apps/calendar/' }
  assert.equal(calendarDestination(info, 'dag/2026-03-29').pathname, info.href + 'timeGridDay/2026-03-29')
  assert.equal(calendarDestination(info, 'week/2026-12-16').pathname, info.href + 'timeGridWeek/2026-12-16')
  for (const bad of ['week/2026-02-29', 'week/2026-13-02', '../../files', 'dag/2026-02-01/edit', 'bookings/1']) {
    assert.equal(calendarDestination(info, bad), undefined)
  }
  assert.equal(
    calendarDestination({ ...info, href: 'https://other.invalid/apps/calendar/' }, 'dag/2026-03-29'),
    undefined,
  )
  const doc = { location: { pathname: info.href + 'timeGridDay/2026-03-29' }, querySelector: () => null }
  assert.equal(canLeaveCalendar(doc), true)
  doc.location.pathname += '/edit/full/12/next'
  assert.equal(canLeaveCalendar(doc), false)
})
