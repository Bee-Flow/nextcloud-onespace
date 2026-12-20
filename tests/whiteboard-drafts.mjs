// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { button, command, fixture, state } from './whiteboard-harness.mjs'

const readOnly = (page, value) =>
  page.evaluate((flag) => {
    window.testBoard.props.readOnly = flag
  }, value)
const remote = (page, items) => page.evaluate((list) => window.testBoard.api.applyRemote(list), items)
const draft = (page) => page.evaluate(() => window.testBoard.events.draft)
const copy = (page) => page.evaluate(async () => JSON.parse(await (await window.testBoard.api.serializeCopy()).text()))
const accept = (page) => page.evaluate(() => window.testBoard.api.acceptCopy())
const box = (page, name) => page.getByRole('textbox', { name, exact: true })
async function labels(page) {
  const { id } = await command(page, 'add', { type: 'note', text: 'Original' })
  const note = (await state(page)).items[0]
  const input = box(page, 'Edit text')
  await button(page, 'Edit text').click()
  await input.fill('My first draft')
  await readOnly(page, true)
  assert.equal(await draft(page), true)
  assert.equal(await input.isEditable(), false)
  assert.equal(await input.inputValue(), 'My first draft')
  const moved = { ...note, x: note.x + 60, votes: { colleague: true } }
  await remote(page, [moved])
  await readOnly(page, false)
  await input.press('Enter')
  assert.equal(await draft(page), false)
  const edited = { ...moved, text: 'My first draft' }
  assert.deepEqual((await state(page)).items, [edited])
  await command(page, 'focus', { id })
  await button(page, 'Edit text').click()
  await input.fill('My final draft')
  await readOnly(page, true)
  const other = { ...moved, text: 'Other proposal' }
  await remote(page, [other])
  // A failed copy does not change the live document or consume the draft.
  assert.equal((await copy(page)).items[1].text, 'My final draft')
  assert.deepEqual((await state(page)).items, [other])
  assert.equal(await input.inputValue(), 'My final draft')
  const projection = await copy(page)
  assert.deepEqual(await accept(page), projection.items)
  assert.equal(await draft(page), false)
  assert.equal(await input.count(), 0)
  assert.deepEqual(projection.items[0], other)
  assert.deepEqual(projection.items[1].votes, {})
  assert.equal(projection.items[1].text, 'My final draft')
  assert.equal(await page.evaluate(() => window.testBoard.events.patches.length), 2)
  await readOnly(page, false)
  await button(page, 'Edit text').click()
  await input.fill('Manual save')
  await page.evaluate(() => window.addEventListener('keydown', (event) => event.preventDefault()))
  await input.press('Control+s')
  assert.equal(await input.count(), 0)
  assert.equal((await state(page)).items[1].text, 'Manual save')
  await page.close()
}
async function comments(page) {
  await button(page, 'Comment').click()
  await page.mouse.click(460, 310)
  const input = box(page, 'Comment')
  await input.fill('Internal draft')
  await readOnly(page, true)
  assert.equal(await input.isEditable(), false)
  const projection = await copy(page)
  assert.deepEqual(projection.items, [])
  assert.deepEqual(await accept(page), [])
  assert.equal(await draft(page), true)
  await button(page, 'Close').click()
  await readOnly(page, false)
  await button(page, 'Comments').click()
  await page.locator('.wb-draft-list button').click()
  assert.equal(await input.inputValue(), 'Internal draft')
  await input.fill('Ready to discuss')
  await button(page, 'Post').click()
  assert.equal(await draft(page), false)
  const [root] = (await state(page)).items
  const reply = box(page, 'Reply')
  await reply.fill('Private answer')
  await remote(page, [{ ...root, resolved: true }])
  assert.equal(await reply.isEditable(), false)
  assert.equal(await reply.inputValue(), 'Private answer')
  await remote(page, [])
  assert.equal(await input.inputValue(), 'Private answer')
  await input.press('Control+Enter')
  assert.equal((await state(page)).items.length, 0)
  await page.locator('.wb-reply .wb-primary').click()
  const [replacement] = (await state(page)).items
  assert.equal(replacement.text, 'Private answer')
  assert.equal(replacement.parent, null)
  assert.equal(replacement.x, root.x)
  assert.equal(replacement.y, root.y)
  assert.equal(await draft(page), false)
  await page.close()
}
async function commentLayout(page) {
  const { width, height } = page.viewportSize()
  await button(page, 'Comment').click()
  await page.mouse.click(width - 49, height - 157)
  const editor = box(page, 'Comment')
  await editor.fill('Visible discussion')
  const pane = page.locator('.wb-comments')
  const marker = page.locator('.wb-pin')
  const assertClear = async () => {
    const popup = await pane.boundingBox()
    const pin = await marker.boundingBox()
    assert.ok(pin && pin.x >= 0 && pin.y >= 0 && pin.x + pin.width < width)
    if (width < 620) assert.ok(pin.y + pin.height < popup.y)
    else assert.ok(pin.x + pin.width < popup.x)
  }
  await assertClear()
  await button(page, 'Post').click()
  await assertClear()
  await button(page, 'Close').click()
  assert.equal((await state(page)).items[0].text, 'Visible discussion')
  await page.close()
}
async function timer(page) {
  await command(page, 'add', { type: 'frame', text: 'Workshop' })
  await button(page, 'Timer').click()
  await button(page, 'Start').click()
  const running = page.getByRole('button', { name: /^Timer \d+:/ })
  await running.waitFor()
  await button(page, 'Present').click()
  await page.keyboard.press('Escape')
  await running.waitFor()
  await page.evaluate(() => {
    window.testBoard.props.facilitated = true
  })
  assert.equal(await running.count(), 0)
  await page.evaluate(() => {
    window.testBoard.props.facilitated = false
  })
  await button(page, 'Timer').waitFor()
  await page.close()
}
export async function drafts(browser) {
  await labels(await fixture(browser))
  await comments(await fixture(browser))
  await commentLayout(await fixture(browser))
  await commentLayout(await fixture(browser, { width: 390, height: 720 }))
  await timer(await fixture(browser))
}
