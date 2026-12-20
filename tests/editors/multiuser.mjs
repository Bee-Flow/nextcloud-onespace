// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { testWorkspace, button, saveAs, waitFor } from './browser.mjs'

const stamp = String(Date.now()).slice(-8)
const surface = (page) => page.locator('.os-whiteboard:visible')
const items = (page) => surface(page).locator('[data-item]')
const members = (page) => page.locator('.oe-bar .oe-people')
const timer = (page) => page.locator('.oe-bar .oe-clock')
const label = async (page, text) => {
  const input = page.getByRole('textbox', { name: 'Edit text' })
  await input.fill(text)
  await input.press('Enter')
}
async function note(page, text, x, y) {
  await surface(page).locator('[data-tool="note"]').click()
  await surface(page).locator('.wb-stage').click({ position: { x, y } })
  await label(page, text)
}
async function change(page, text) {
  await items(page).first().dblclick()
  await label(page, text)
}
async function invite(page, user) {
  await button(page.locator('.oe-bar'), 'Share').click()
  const form = page.getByRole('dialog', { name: 'Share', exact: true })
  await form.getByRole('searchbox', { name: 'Find a person' }).fill(user)
  await form.locator('.oe-results button').filter({ hasText: user }).first().click()
  await form.locator('.oe-recipient select').selectOption({ label: 'Can edit' })
  await button(form, 'Share').click()
  await form.getByText('Shared with ' + user + '.', { exact: true }).waitFor()
  await button(form, 'Close').click()
}
async function together(a, b, id, changes) {
  let pending = 0,
    forwarded = 0
  let release
  const barrier = new Promise((resolve) => {
    release = resolve
  })
  const path = '**/editors/' + id + '/board'
  async function gate(route) {
    pending++
    if (pending >= 2) release()
    await barrier
    await route.continue()
    forwarded++
  }
  const timeout = setTimeout(release, 11000)
  try {
    await Promise.all([a, b].map((page) => page.route(path, gate, { times: 1 })))
    await changes()
    await barrier
    assert.equal(pending, 2, 'Both users should have a concurrent pending edit')
  } finally {
    clearTimeout(timeout)
    release()
    if (pending) await waitFor(async () => forwarded === pending, 'Pending writes forwarded')
  }
}
await testWorkspace(['designer', 'analyst', 'viewer'], async ({ designer, analyst, viewer }) => {
  const [a, b, c] = [designer.page, analyst.page, viewer.page]
  const stem = 'Customer discovery ' + stamp
  const file = stem + '.osboard'
  await designer.visit('whiteboards/new')
  await button(a, 'Add note').click()
  await label(a, 'How can we improve onboarding?')
  const id = await saveAs(designer, 'whiteboards', stem)
  const data = () => designer.items(id)
  await invite(a, 'analyst')
  const access = await designer.share(file, 'viewer', 1)
  await analyst.visit('whiteboards/' + id)
  await items(b).first().waitFor()
  await viewer.visit('whiteboards/' + id)
  await items(c).first().waitFor()
  assert.equal((await c.locator('.oe-identity [role="status"]').innerText()).trim(), 'Read-only')
  assert.equal(await surface(c).locator('[data-tool="note"]').count(), 0)
  for (const page of [a, b, c])
    await waitFor(
      async () => (await members(page).getAttribute('aria-label')) === '3 participants',
      'Everyone sees the other participants',
    )
  console.log('Share dialog added an editor. Three sessions joined with separate edit and view roles.')
  await surface(b)
    .locator('.wb-stage')
    .hover({ position: { x: 540, y: 373 } })
  await surface(a).locator('.wb-peer').filter({ hasText: 'analyst' }).first().waitFor()
  await members(b).click()
  await button(b, 'Hide my cursor').click()
  await b.keyboard.press('Escape')
  await surface(a).locator('.wb-peer').filter({ hasText: 'analyst' }).first().waitFor({ state: 'hidden' })
  await members(b).click()
  await button(b, 'Show my cursor').click()
  await b.keyboard.press('Escape')
  console.log('Live cursor appeared and the participant could hide it')
  await together(a, b, id, async () =>
    Promise.all([note(a, 'Fewer steps', 360, 278), note(b, 'Invite a teammate', 1000, 380)]),
  )
  await waitFor(async () => (await data()).length === 3, 'Independent edits must merge')
  for (const page of [a, b, c]) {
    await waitFor(async () => (await items(page).count()) === 3, 'All canvases caught up')
    const labels = await items(page).allTextContents()
    assert.match(labels.join(), /Fewer steps/)
    assert.match(labels.join(), /Invite\s*a\s*teammate/)
  }
  console.log('Concurrent additions merged automatically and appeared for a read-only viewer')
  await together(a, b, id, async () =>
    Promise.all([change(a, 'Start with a working example'), change(b, 'Offer a guided tour')]),
  )
  const conflict = (page) => button(page.locator('.oe-warning'), 'Keep both')
  await waitFor(
    async () => (await conflict(a).isVisible()) || (await conflict(b).isVisible()),
    'Conflicting edits stop and offer a choice',
  )
  const loser = (await conflict(a).isVisible()) ? a : b
  await button(loser.locator('.oe-warning'), 'Compare').click()
  const comparison = loser.getByRole('dialog', { name: 'Compare changes' })
  await comparison.getByText('Start with a working example', { exact: true }).filter({ visible: true }).last().waitFor()
  await comparison.getByText('Offer a guided tour', { exact: true }).filter({ visible: true }).last().waitFor()
  if (process.env.EDITOR_PROOF)
    await loser.screenshot({ path: process.env.EDITOR_PROOF + '/conflict-review.png', animations: 'disabled' })
  await button(comparison, 'Keep both').click()
  await waitFor(async () => (await data()).length === 4, 'Keep both needs to save both notes')
  const versions = (await data()).map((i) => i.text)
  for (const expected of ['Start with a working example', 'Offer a guided tour']) assert.ok(versions.includes(expected))
  await waitFor(async () => (await items(c).count()) === 4, 'Viewer received conflict resolution')
  console.log('A concurrent edit to the same sticky was resolved with Keep both')
  await timer(a).click()
  await button(a, 'Start timer').click()
  await c.locator('.oe-clock [role=timer]').waitFor()
  await timer(c).click()
  assert.equal(await button(c.locator('.oe-workshop'), 'Pause').count(), 0)
  await members(c).click()
  assert.equal(await button(c, 'Present my view').count(), 0)
  await members(a).click()
  await button(a, 'Present my view').click()
  await button(c.locator('.oe-workshop'), 'Follow').click()
  await waitFor(async () => (await members(c).getAttribute('aria-label')) === 'Following designer', 'Follow indicator')
  await analyst.capture('session')
  await timer(b).click()
  await button(b.locator('.oe-workshop'), 'Pause').click()
  await timer(a).click()
  await button(a.locator('.oe-workshop'), 'Resume').waitFor()
  await button(a.locator('.oe-workshop'), 'Stop').click()
  await timer(c).waitFor({ state: 'hidden' })
  await members(a).click()
  await button(a, 'Stop presenting').click()
  await waitFor(
    async () => (await members(c).getAttribute('aria-label')) === '3 participants',
    'Presenter ended follow',
  )
  console.log('Shared countdown and opt-in presentation respected roles and propagated across browsers')
  await analyst.context.setOffline(true)
  try {
    await note(b, 'Offline prototype', 340, 510)
    await b.locator('.oe-warning').waitFor()
    await note(a, 'Run an interview', 980, 620)
    await waitFor(async () => (await data()).length === 5, 'Online note saved during disconnect')
  } finally {
    await analyst.context.setOffline(false)
  }
  await waitFor(async () => (await data()).length === 6, 'Offline change reconciled', 23000)
  await waitFor(async () => (await items(c).count()) === 6, 'Viewer received offline changes')
  await b.locator('.oe-warning').waitFor({ state: 'hidden' })
  await designer.revoke(access)
  await c.locator('.oe-center[role="alert"]').waitFor()
  assert.equal(await surface(c).count(), 0, 'Revoked person cannot continue seeing the content')
  await a.reload()
  await waitFor(async () => (await items(a).count()) === 6, 'All changes visible after reload')
  console.log('Disconnect, reconciliation, revocation and reload verified')
})
