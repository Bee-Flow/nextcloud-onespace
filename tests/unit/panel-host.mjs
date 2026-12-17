// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPanelHost } from '../../src/shell/panel-host.js'
import { requestDraft } from '../../src/shared/workspace-panel.js'

function fixture(ctx) {
  const tokens = new Set()
  globalThis.window = new EventTarget()
  globalThis.document = {
    body: {
      classList: {
        contains: (key) => tokens.has(key),
        toggle(key, value) {
          if (value) tokens.add(key)
          else tokens.delete(key)
        },
      },
    },
  }
  ctx.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  const hooks = Object.fromEntries(
    ['open', 'change', 'draft', 'suspend', 'resume', 'setEnabled'].map((key) => [key, ctx.mock.fn()]),
  )
  const session = { activeKey: 'home', allowShell: true }
  const preload = { configure: ctx.mock.fn() }
  const host = createPanelHost({
    state: { user: 'owner', current: 'home' },
    session,
    views: { panes: new Map(), preload },
    adapter: Promise.resolve(() => hooks),
    panelId: 'example',
    rootApp: 'home',
  })
  return { host, hooks, session, preload, tokens }
}

test('A registered panel receives drafts only on an active, uncovered page while enabled', async (ctx) => {
  const { host, hooks, session, preload, tokens } = fixture(ctx)
  await host.ready
  assert.ok(host.active)
  assert.ok(tokens.has('wp-assistant-ready'))
  requestDraft('task', 'Read this')
  assert.equal(hooks.draft.mock.calls[0].arguments[0].title, 'Read this')
  session.activeKey = 'calendar'
  requestDraft('task', 'A different page')
  session.activeKey = 'home'
  tokens.add('wp-assistant-cover')
  requestDraft('task', 'Covered page')
  tokens.delete('wp-assistant-cover')
  host.preference({ enabled: false })
  requestDraft('task', 'Disabled')
  assert.equal(hooks.draft.mock.callCount(), 1)
  assert.equal(host.active, false)
  assert.equal(tokens.has('wp-assistant-ready'), false)
  assert.equal(preload.configure.mock.calls[0].arguments[0], false)
  host.preference({ enabled: true, preload: false })
  assert.equal(host.invoke('open'), true)
  assert.equal(hooks.open.mock.callCount(), 1)
})

test('A failing optional hook disconnects the panel and leaves the shell usable', async (ctx) => {
  ctx.mock.method(console, 'warn', () => {})
  const { host, hooks, tokens } = fixture(ctx)
  await host.ready
  hooks.open.mock.mockImplementation(() => {
    throw Error('Disconnected')
  })
  assert.equal(host.invoke('open'), false)
  assert.equal(host.active, false)
  assert.equal(tokens.has('wp-assistant-ready'), false)
  assert.equal(hooks.setEnabled.mock.calls[0].arguments[0], false)
  assert.equal(host.invoke('change', 'calendar'), false)
  assert.equal(console.warn.mock.callCount(), 1)
})
