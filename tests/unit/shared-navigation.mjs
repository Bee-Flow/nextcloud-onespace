// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'

// The shell imports its icon sprite through Vite. These tests never render icons.
const icons = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.svg?raw')) return { format: 'module', source: 'export default ""', shortCircuit: true }
    return next(url, context)
  },
})
const { createNavigation } = await import('../../src/shell/navigation.js')
icons.deregister()

function fixture(ctx) {
  globalThis.location = new URL('https://cloud.example.test/apps/onespace/')
  ctx.after(() => delete globalThis.location)
  const { promise, resolve } = Promise.withResolvers()
  const frame = { dataset: {}, contentDocument: { body: { classList: { contains: () => true } } } }
  const pane = { frame, ready: promise }
  const session = { allowShell: true, entry: { app: 'home' } }
  const events = []
  const status = {
    token: 0,
    beginSwitch() {
      frame.dataset.requested = 'false'
      status.stopWaiting()
      return ++status.token
    },
    waiting: () => (status.busy = true),
    stopWaiting: () => (status.busy = false),
    blocked: () => events.push('blocked'),
  }
  const navigation = createNavigation({
    state: { current: 'home' },
    apps: new Map([['mail', { id: 'mail', key: 'mail', href: '/apps/mail/' }]]),
    session,
    views: {
      panes: new Map([['mail', pane]]),
      preload: { take() {} },
      reveal(view) {
        events.push('reveal')
        session.entry = view
      },
    },
    status,
    panel: { id: 'assistant', invoke: (action) => events.push(action) },
    routes: { remember: () => events.push('record') },
  })
  const controller = new AbortController()
  const receipt = navigation.openSharedApp('mail', controller.signal)
  assert.ok(status.busy)
  assert.equal(receipt.ready(), false)
  return { navigation, controller, receipt, events, status, frame, resolve }
}

test('Stopping a cold switch clears loading immediately and a late mount cannot navigate', async (ctx) => {
  const { controller, receipt, status, frame, events, resolve } = fixture(ctx)
  controller.abort()
  assert.equal(status.busy, false)
  assert.equal(frame.dataset.requested, 'false')
  assert.equal(receipt.valid(), false)
  resolve()
  await setImmediate()
  assert.deepEqual(events, ['resume'])
})

test('Stopping an old switch leaves a manual request for the same pane in control', async (ctx) => {
  const { controller, navigation, status, frame, events, resolve } = fixture(ctx)
  const manual = navigation.go({ app: 'mail' })
  controller.abort()
  assert.ok(status.busy)
  assert.equal(frame.dataset.requested, 'true')
  resolve()
  await manual
  assert.deepEqual(events, ['reveal', 'record'])
})

test('A completed handoff is ready and no longer owns cancellation', async (ctx) => {
  const { controller, receipt, status, events, resolve } = fixture(ctx)
  resolve()
  await setImmediate()
  assert.ok(receipt.ready())
  assert.equal(status.busy, false)
  controller.abort()
  assert.deepEqual(events, ['reveal', 'record'])
})
