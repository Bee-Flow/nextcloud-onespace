// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { panelEntry } from '../../src/shared/workspace-panel.js'
import { workspaceUrls } from '../../src/shared/workspace-url.js'

const location = new URL('https://cloud.example/nc/index.php/apps/onespace/')
globalThis.location = location
const id = 'example_app',
  href = '/nc/index.php/apps/example/'
const panel = {
  provider: 'example_panel',
  id,
  name: 'Example',
  alias: 'help',
  icon: '/nc/apps/example/img/app.svg',
  script: '/nc/custom_apps/example_panel/js/assistant.js?v=1.2.0',
}
const state = { panel, links: { [id]: href }, apps: [{ id, app: 'example', href }] }

test('Installed panel metadata is bound to the current user menu', () => {
  assert.equal(panelEntry(state).script, location.origin + panel.script)
  assert.equal(panelEntry(state).href, location.origin + href)
  for (const invalid of [
    null,
    {},
    { ...state, enabled: false },
    { ...state, panel: null },
    { ...state, links: {} },
    { ...state, apps: [] },
    { ...state, links: { [id]: href + 'alternate' } },
  ])
    assert.equal(panelEntry(invalid), null)
})

test('No provider script can be derived from a link, user setting or another app', () => {
  for (const patch of [
    { provider: '../other' },
    { provider: undefined },
    { alias: undefined },
    { name: ' ' },
    { id: 'other' },
    { alias: '../x' },
    { script: href },
    { script: 'data:text/javascript,1' },
    { script: 'https://elsewhere.test' + panel.script },
    { script: 'https://name@cloud.example' + panel.script },
    { script: panel.script.replace('example_panel', 'other_panel') },
    { script: panel.script + '#anything' },
    { script: panel.script + '&foo=42' },
    { icon: 'https://outside.test/icon.png' },
  ])
    assert.equal(panelEntry({ ...state, panel: { ...panel, ...patch } }), null)
})

test('A standalone workspace has no hidden routes for unavailable views', () => {
  const apps = new Map([
    ['home', {}],
    ['calendar', {}],
    ['planner', {}],
  ])
  const urls = workspaceUrls({ initial: location.href, apps, root: 'home', workspace: true })
  for (const hash of [
    '#/calendar/bookings',
    '#/bookings/nieuw',
    '#/planner/tasks',
    '#/tasks/nieuw',
    '#/help',
    '#/example_app',
  ]) {
    assert.equal(urls.read(hash).app, 'home')
  }
  assert.equal(urls.read('#/calendar').app, 'calendar')
})

test('Panel resources require the same protocol as the workspace', () => {
  const url = 'blob:' + location.origin + '/abc'
  for (const patch of [{ icon: url }, { script: 'blob:' + location.origin + panel.script }]) {
    assert.equal(panelEntry({ ...state, panel: { ...panel, ...patch } }), null)
  }
})
