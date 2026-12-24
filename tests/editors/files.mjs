// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { checkRetouchCopy } from './retouch.mjs'
import { testWorkspace, button, windowOf, saveAs, waitFor } from './browser.mjs'

const stamp = String(Date.now()).slice(-8)
await testWorkspace(['designer'], async ({ designer }) => {
  const { page, visit, client, dav, headers, capture } = designer
  await visit('diagrams')
  await page.locator('.oe-titleblock h1').waitFor()
  assert.equal(await page.locator('.oe-titleblock p').count(), 0)
  await button(page, 'Flowchart').click()
  const node = page.locator('.od-sheet [data-item="b"]')
  await node.dblclick()
  const input = page.locator('.od-edit-label')
  await input.fill('Review amount')
  await input.press('Enter')
  await capture('diagram-flow')
  const filename = 'Invoice ' + stamp
  const id = await saveAs(designer, 'diagrams', filename)
  const path = dav(filename + '.graphml')
  const source = await (await client.get(path, { headers })).text()
  assert.match(source, /^<graphml xmlns=/)
  assert.match(source, /Review amount/)
  console.log('Editable .graphml saved to Nextcloud Files')
  const busy = [423, 409]
  await page.route('**/editors/' + id + '/open', (route) => route.fulfill({ status: busy.shift(), json: [] }), {
    times: 2,
  })
  await page.reload()
  await node.waitFor()
  assert.equal(busy.length, 0, 'Retry a transient server lock and a concurrent change on initial open')
  assert.match(await node.textContent(), /Review amount/)
  await node.dblclick()
  await input.fill('Review total')
  await input.press('Enter')
  await button(windowOf(page).locator('.oe-bar'), 'Save').click()
  await page.locator('.oe-identity').getByText('Saved', { exact: true }).waitFor()
  assert.match(await (await client.get(path, { headers })).text(), /Review total/)
  await node.dblclick()
  await input.fill('Keep this draft')
  await input.press('Enter')
  await button(page, 'Back to Diagrams').click()
  await button(page, 'Keep editing').or(button(page, 'Continue editing')).click()
  await page.waitForURL('**/#/diagrams/' + id)
  assert.match(await node.textContent(), /Keep this draft/)
  const next = source.replaceAll('Review amount', 'Server change')
  assert.ok((await client.put(path, { data: next, headers })).ok())
  await button(windowOf(page).locator('.oe-bar'), 'Save').click()
  await page.locator('.oe-warning').waitFor()
  assert.equal(await (await client.get(path, { headers })).text(), next)
  await button(page, 'Back to Diagrams').click()
  await button(page, 'Discard changes').click()
  await button(page, 'Open from Files').click()
  await page
    .locator('.oe-picker')
    .getByText(filename + '.graphml', { exact: true })
    .click()
  await node.waitFor()
  assert.match(await node.textContent(), /Server change/)
  console.log('Readback, save, discard, stale write protection and file picker')
  await visit('photoeditor')
  await button(page, 'Try a sample image').click()
  const exposure = page.getByRole('slider', { name: 'Exposure', exact: true })
  await exposure.press('ArrowRight')
  assert.equal(await page.getByRole('spinbutton', { name: 'Exposure value', exact: true }).inputValue(), '1')
  const image = 'Sunset ' + stamp
  const photo = await saveAs(designer, 'photoeditor', image, 'Save a copy')
  const original = await (await client.get(dav(image + '.png'), { headers })).body()
  assert.equal(original.toString('hex', 0, 8), '89504e470d0a1a0a')
  await page.reload()
  await exposure.press('ArrowRight')
  await capture('photo-sample')
  const edited = await saveAs(designer, 'photoeditor', image + ' final', 'Save a copy')
  assert.notEqual(photo, edited)
  assert.ok(original.equals(await (await client.get(dav(image + '.png'), { headers })).body()))
  assert.ok(!original.equals(await (await client.get(dav(image + ' final.png'), { headers })).body()))
  await exposure.press('ArrowRight')
  const third = await saveAs(designer, 'photoeditor', image + ' third', 'Save a copy')
  assert.notEqual(third, edited)
  assert.ok(original.equals(await (await client.get(dav(image + '.png'), { headers })).body()))
  console.log('Repeated adjustments saved as separate PNG files, original bytes unchanged')
  await checkRetouchCopy(designer, stamp)
  await visit('whiteboards/new')
  await button(page, 'Add note').click()
  await page.getByRole('textbox', { name: 'Edit text' }).fill('Confirm the launch date')
  await page.keyboard.press('Enter')
  const board = 'Launch ' + stamp
  await saveAs(designer, 'whiteboards', board)
  const getBoard = async (polling = false) => {
    const response = await client.get(dav(board + '.osboard'), { headers })
    // Auto-save holds a short DAV lock. Never parse an error response as a board.
    if (polling && [409, 423].includes(response.status())) return null
    assert.equal(response.status(), 200, 'Reading the saved board')
    return response.json()
  }
  assert.equal((await getBoard()).items[0].text, 'Confirm the launch date')
  await page.locator('.os-whiteboard [data-item]').first().dblclick()
  await page.getByRole('textbox', { name: 'Edit text' }).fill('Define success metrics')
  await page.keyboard.press('Enter')
  await waitFor(
    async () => (await getBoard(true))?.items[0].text === 'Define success metrics',
    'Board should auto-save',
  )
  await page.reload()
  await page.locator('.os-whiteboard [data-item]').first().waitFor()
  assert.equal((await getBoard()).items.length, 1)
  console.log('Board first save, automatic update and reload')
})
