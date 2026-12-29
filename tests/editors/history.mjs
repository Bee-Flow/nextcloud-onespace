// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { createItem } from '../../src/whiteboards/model.js'
import { testWorkspace, button, saveAs } from './browser.mjs'

const stamp = Date.now()
const board = (text) => JSON.stringify({ version: 1, items: [createItem('note', { id: 'check', text })] })
const item = (page) => page.locator('.os-whiteboard [data-item="check"]')
async function history(page) {
  await page.locator('.oe-bar .oe-more summary').click()
  await button(page, 'Version history').click()
  const modal = page.getByRole('dialog', { name: 'Version history' })
  await modal.waitFor()
  return modal
}
await testWorkspace(['designer', 'guest'], async ({ designer, guest }) => {
  const name = 'Checkpoint ' + stamp + '.osboard'
  const { page, context } = designer
  const id = await designer.create(name, board('First'))
  const original = await (await designer.open(id)).json()
  const read = async (target) => JSON.parse((await (await designer.open(target, { snapshot: true })).json()).content)
  await designer.visit('whiteboards/' + id)
  const first = await history(page)
  await first.getByText('This file has no earlier versions yet.', { exact: false }).waitFor()
  await button(first, 'Close').click()
  // Storage version IDs have a resolution of one second.
  await new Promise((resolve) => setTimeout(resolve, 1100))
  assert.equal((await designer.save(id, original.revision, board('Second'))).status(), 200)
  await item(page).filter({ hasText: 'Second' }).waitFor()
  const dialog = await history(page)
  const link = dialog.getByRole('link')
  await link.waitFor()
  assert.equal(await link.count(), 1)
  assert.equal(await link.getAttribute('target'), '_blank')
  const url = await link.getAttribute('href')
  assert.ok(url.endsWith('/whiteboards/' + id + '/versions/' + original.modified))
  const opened = context.waitForEvent('page', { timeout: 8500 })
  await link.click()
  const tab = await opened
  tab.setDefaultTimeout(9000)
  await item(tab).filter({ hasText: 'First' }).waitFor()
  await tab.locator('.oe-identity').getByText('Copy of an earlier version').waitFor()
  const copy = await saveAs({ ...designer, page: tab }, 'whiteboards', 'Separate draft ' + stamp, 'Save a copy')
  assert.notEqual(copy, id)
  assert.equal((await read(copy)).items[0].text, 'First')
  assert.equal((await read(id)).items[0].text, 'Second')
  await tab.close()
  await button(dialog, 'Close').click()
  assert.match(await item(page).textContent(), /Second/)
  const route = 'whiteboards/' + id + '/versions/' + original.modified
  await guest.visit(route)
  await guest.page.locator('.oe-center[role="alert"]').waitFor()
  assert.equal(await item(guest.page).count(), 0)
  await guest.visit(route + '/other')
  await guest.page.locator('.oe-center[role="alert"]').waitFor()
  console.log(
    'Version history opened an independent draft, saved a new file and protected the original and non-members',
  )
})
