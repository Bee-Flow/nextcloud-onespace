// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { button, command, fixture, state } from './whiteboard-harness.mjs'
import { createItem } from '../src/whiteboards/model.js'

const clipboard = (page, source) =>
  page.locator('.wb-stage').evaluate((node, source) => {
    node.focus()
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: { getData: (type) => (type === 'text/plain' ? source : '') },
    })
    node.dispatchEvent(event)
  }, source)
const view = (page) => page.evaluate(() => window.testBoard.api.visibleContext())
const selectAll = async (page) => {
  await page.locator('.wb-stage').focus()
  await page.keyboard.press('Control+a')
}
async function paste(page) {
  const options = page.locator('.wb-paste-choice')
  const rows = ['Improve search', 'Delegate approval', '<script>survey()</script>', 'Update training']
  const content = rows.join('\r\n\r\n')
  await clipboard(page, content)
  assert.equal(await options.count(), 2)
  assert.equal((await view(page)).pending, true)
  assert.equal((await state(page)).items.length, 0)
  assert.equal(await page.locator('.wb-pasted-lines script').count(), 0)
  await page.keyboard.press('Escape')
  await options.first().waitFor({ state: 'hidden' })
  assert.equal((await state(page)).items.length, 0)
  await clipboard(page, content)
  await options.first().click()
  assert.equal((await state(page)).items[0].text, content)
  await button(page, 'Undo').click()
  await clipboard(page, content)
  await options.last().click()
  const items = (await state(page)).items
  assert.deepEqual(
    items.map((item) => item.text),
    rows,
  )
  assert.equal(items[0].x, items[2].x)
  assert.equal(items[0].y, items[1].y)
  assert.ok(items[3].x >= items[0].x + items[0].w)
  assert.ok(items[3].y >= items[0].y + items[0].h)
  assert.equal((await view(page)).canArrange, true)
  await button(page, 'Undo').click()
  assert.equal((await state(page)).items.length, 0)
  await clipboard(page, 'Single paragraph')
  assert.equal((await state(page)).items[0].text, 'Single paragraph')
  await clipboard(page, 'a'.repeat(2500) + '\n' + 'b'.repeat(2500))
  assert.equal(await options.first().isDisabled(), true)
  await options.last().click()
  assert.equal((await state(page)).items.length, 3)
  await page.close()
}
async function organize(page) {
  const first = await command(page, 'add', { type: 'note', text: 'Start', x: 10, y: 15 })
  const second = await command(page, 'add', { type: 'rectangle', text: 'Finish', x: 30, y: 20 })
  const before = await state(page)
  await selectAll(page)
  assert.equal((await view(page)).canArrange, true)
  await assert.rejects(command(page, 'arrange', { mode: 'grid', id: first.id }))
  await assert.rejects(command(page, 'arrange', { mode: 'unknown' }))
  assert.deepEqual(await command(page, 'arrange', { mode: 'grid' }), { changed: true, count: 2 })
  const after = await state(page)
  assert.ok(after.items[1].x > after.items[0].x + after.items[0].w)
  assert.equal(after.items[1].id, second.id)
  assert.equal((await command(page, 'arrange', { mode: 'grid' })).changed, false)
  await button(page, 'Undo').click()
  assert.deepEqual(await state(page), before)
  await button(page, 'Arrange in grid').click()
  assert.deepEqual(await state(page), after)
  await button(page, 'More options').click()
  await button(page, 'Lock').click()
  assert.equal((await view(page)).canArrange, false)
  await assert.rejects(command(page, 'arrange', { mode: 'grid' }))
  await button(page, 'Unlock').click()
  await command(page, 'add', { type: 'note', text: 'Off-screen', x: 5000, y: 5000 })
  await selectAll(page)
  assert.equal((await view(page)).selected.length, 2)
  assert.equal((await view(page)).canArrange, false)
  await assert.rejects(command(page, 'arrange', { mode: 'grid' }))
  await command(page, 'fit')
  assert.equal((await view(page)).canArrange, true)
  await command(page, 'add', { type: 'frame', text: 'Next step' })
  await selectAll(page)
  assert.equal((await view(page)).canArrange, false)
  await page.close()
}
async function viewerJump(browser) {
  const idea = createItem('note', { x: 4800, y: 120, text: 'Prepare a pilot' })
  const distant = createItem('note', { x: -4800, y: -120, text: 'Other topic' })
  const source = JSON.stringify({ version: 1, items: [idea, distant] })
  const page = await fixture(browser, { source, readOnly: true })
  const viewport = () => page.evaluate(() => window.testBoard.api.viewport())
  const overview = await viewport()
  await button(page, 'Voting').click()
  await page.waitForFunction((width) => window.testBoard.api.viewport().width < width, overview.width)
  await button(page, 'Go to Prepare a pilot').click()
  await page.waitForFunction((width) => window.testBoard.api.viewport().width === width, overview.width)
  const focused = await viewport()
  assert.ok(Math.abs(focused.x - (idea.x + idea.w / 2)) < 0.1)
  assert.ok(Math.abs(focused.y - (idea.y + idea.h / 2)) < 0.1)
  assert.ok(focused.zoom >= 1)
  assert.deepEqual(
    (await view(page)).items.map((item) => item.id),
    [idea.id],
  )
  await button(page, 'Zoom in').click()
  const manual = await viewport()
  assert.ok(manual.zoom > focused.zoom)
  await button(page, 'Voting').click()
  await button(page, 'Close').click()
  assert.deepEqual(await viewport(), manual)
  assert.deepEqual(await state(page), JSON.parse(source))
  await page.close()
}
export async function layout(browser) {
  await viewerJump(browser)
  await paste(await fixture(browser, { width: 360, height: 640 }))
  await organize(await fixture(browser))
  await compactTools(await fixture(browser, { width: 280, height: 640 }))
}

async function verifyControls(page, selector) {
  const hidden = await page.locator(selector).evaluateAll((buttons) =>
    buttons.flatMap((button) => {
      if (!button.getClientRects().length || button.disabled) return []
      const { x, y, width, height } = button.getBoundingClientRect()
      const target = document.elementFromPoint(x + width / 2, y + height / 2)
      return button.contains(target) ? [] : [button.getAttribute('aria-label') || button.innerText]
    }),
  )
  assert.deepEqual(hidden, [])
}
async function compactTools(page) {
  const toolbar = '.wb-history button,.wb-secondary button,.wb-tools button,.wb-zoom button'
  await verifyControls(page, toolbar)
  await button(page, 'Timer').click()
  const duration = page.locator('.wb-timer [aria-live="polite"]')
  assert.equal(await duration.textContent(), '5 min')
  await button(page, 'Add a minute').click()
  assert.equal(await duration.textContent(), '6 min')
  await button(page, 'Subtract a minute').click()
  assert.equal(await duration.textContent(), '5 min')
  await button(page, 'Start').click()
  await verifyControls(page, toolbar)
  await button(page, 'Rectangle').click()
  await verifyControls(page, '.wb-tool-options button,.wb-tools button')
  await button(page, 'Diamond').click()
  await page.keyboard.press('Escape')
  await command(page, 'template', { name: 'journey' })
  await page.setViewportSize({ width: 640, height: 262 })
  await button(page, 'Frames 4').click()
  await button(page, 'Present from frame 4').click()
  await verifyControls(page, '.wb-show-bar button')
  await page.keyboard.press('Escape')
  await button(page, 'Minimap').click()
  await verifyControls(page, '.wb-map button')
  await button(page, 'Close').click()
  await verifyControls(page, toolbar)
  await page.close()
}
