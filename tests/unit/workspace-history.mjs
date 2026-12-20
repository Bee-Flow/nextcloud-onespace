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
