// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { button, command, fixture, state } from './whiteboard-harness.mjs'

const sync = (page, items) => page.evaluate((list) => window.testBoard.api.applyRemote(list), items)
const user = (browser, name) => fixture(browser, { displayName: name, actor: name, facilitated: true })
const external = (page) => page.evaluate(() => window.testBoard.api.visibleContext())

async function linked(page) {
  const first = await command(page, 'add', { type: 'note', text: 'Research', x: -320, y: -95 })
  await page.locator('[data-link]').click()
  await page.getByRole('textbox', { name: 'Edit text' }).fill('Test prototype')
  await page.keyboard.press('Enter')
  const [note, arrow, second] = (await state(page)).items
  assert.equal(note.id, first.id)
  assert.equal(arrow.from, note.id)
  assert.equal(arrow.to, second.id)
  const connector = page.locator('[data-item="' + arrow.id + '"]')
  const before = await connector.boundingBox()
  await command(page, 'update', { id: second.id, x: 200 })
  const after = await connector.boundingBox()
  assert.ok(after.width > before.width + 100)
  await page.locator('.wb-stage').focus()
  await page.keyboard.press('Control+a')
  await page.keyboard.press('Control+d')
  const all = (await state(page)).items
  assert.equal(all.length, 6)
  const copies = all.slice(3)
  const copied = copies.find((item) => item.type === 'arrow')
  assert.ok(copies.find((item) => item.id === copied.from))
  assert.ok(copies.find((item) => item.id === copied.to))
  await command(page, 'delete', { id: first.id })
  assert.equal((await state(page)).items.find((item) => item.id === arrow.id).from, undefined)
  await page.close()
}

async function discussions(browser) {
  const alice = await user(browser, 'Alice')
  const bob = await user(browser, 'Bob')
  const [note] = [await command(alice, 'add', { type: 'note', text: 'Ship candidate' })]
  await button(alice, 'Comment').click()
  await alice.mouse.click(520, 305)
  await alice.getByRole('textbox', { name: 'Comment' }).fill('Who can review?')
  await button(alice, 'Post').click()
  const original = await state(alice)
  const root = original.items.find((item) => item.type === 'comment')
  assert.equal(root.author, 'Alice')
  assert.equal(root.parent, null)
  assert.equal((await external(alice)).total, 1)
  assert.doesNotMatch(JSON.stringify(await external(alice)), /Who can review|Alice/)
  assert.equal((await command(alice, 'list')).items[0].id, note.id)
  for (const action of ['delete', 'update', 'vote', 'focus'])
    await assert.rejects(command(alice, action, { id: root.id }))
  await assert.rejects(command(alice, 'add', { type: 'comment' }))
  assert.equal((await command(alice, 'undo')).changed, false)
  await sync(bob, original.items)
  await button(bob, 'Comment by Alice · A').click()
  for (const [page, text] of [
    [bob, 'I can review today.'],
    [alice, 'Check the last chapter.'],
  ]) {
    await page.getByRole('textbox', { name: 'Reply' }).fill(text)
    await button(page, 'Reply').click()
  }
  const combined = [...(await state(alice)).items, (await state(bob)).items.at(-1)]
  await sync(alice, combined)
  await sync(bob, combined)
  assert.equal(await alice.locator('article.wb-thread').count(), 3)
  assert.equal(await bob.locator('article.wb-thread').count(), 3)
  await button(bob, 'Resolve').click()
  const resolved = (await state(bob)).items.find((item) => item.id === root.id)
  assert.equal(resolved.resolved, true)
  await button(bob, 'Resolved').click()
  await bob.locator('button.wb-thread').click()
  await button(bob, 'Reopen').click()
  assert.equal((await state(bob)).items.find((item) => item.id === root.id).resolved, false)
  await alice.evaluate(() => {
    window.testBoard.props.readOnly = true
  })
  await button(alice, 'Comment by Alice · A 2').click()
  assert.equal(await button(alice, 'Resolve').count(), 0)
  assert.equal(await alice.locator('.wb-reply').count(), 0)
  await alice.close()
  await bob.close()
}

async function stage(page) {
  assert.equal(await button(page, 'Timer').count(), 0)
  await page.locator('.wb-starter').first().click()
  const board = await state(page)
  assert.equal(board.items.filter((item) => item.type === 'frame').length, 4)
  assert.equal(board.items.filter((item) => item.type === 'arrow' && item.from && item.to).length, 3)
  await button(page, 'Frames 4').click()
  assert.equal(await page.locator('.wb-frame-row').count(), 4)
  await button(page, 'Present from frame 2').click()
  assert.match(await page.locator('.wb-show-bar').textContent(), /2 \/ 4/)
  await page.keyboard.press('ArrowRight')
  assert.match(await page.locator('.wb-show-bar').textContent(), /3 \/ 4/)
  await button(page, 'Previous frame').click()
  assert.match(await page.locator('.wb-show-bar').textContent(), /2 \/ 4/)
  await page.keyboard.press('Escape')
  await button(page, 'Minimap').click()
  await page.locator('.wb-map>svg').click()
  await button(page, 'Close').click()
  await page.evaluate(() => window.testBoard.api.follow({ x: 120, y: -250, zoom: 1.75 }))
  const view = await page.locator('.wb-scene > g').evaluate((world) => {
    const { a, e, f } = world.getCTM()
    const { clientWidth, clientHeight } = world.ownerSVGElement
    return { x: (clientWidth / 2 - e) / a, y: (clientHeight / 2 - f) / a, zoom: a }
  })
  assert.deepEqual(view, { x: 120, y: -250, zoom: 1.75 })
  await button(page, 'Zoom in').click()
  assert.equal(await page.evaluate(() => window.testBoard.events.unfollowed), true)
  await page.waitForFunction(() => window.testBoard.events.view?.zoom > 1.75)
  await button(page, 'Templates').click()
  await button(page, 'Start with blank notes').click()
  await page.getByRole('button', { name: /^Brainstorm / }).click()
  const newItems = (await state(page)).items.slice(board.items.length)
  assert.ok(newItems.length > 0)
  assert.ok(newItems.filter((item) => item.type === 'note').every((item) => item.text === ''))
  await page.close()
}

async function following(page) {
  await command(page, 'add', { type: 'note', text: 'Do not move', x: -92, y: -88 })
  const before = await state(page)
  for (const selector of ['[data-item]', '[data-corner="se"]']) {
    await page.evaluate(() => {
      window.testBoard.events.unfollowed = false
      window.testBoard.api.follow({ x: 0, y: 0, zoom: 1 })
    })
    await page.locator(selector).hover()
    await page.mouse.down()
    assert.equal(await page.evaluate(() => window.testBoard.events.unfollowed), true)
    // A late update must not turn a stationary click into a move or resize.
    await page.evaluate(() => window.testBoard.api.follow({ x: 400, y: 12, zoom: 1.25 }))
    await page.mouse.up()
    assert.deepEqual(await state(page), before)
  }
  assert.equal(await page.evaluate(() => window.testBoard.events.patches.length), 1)
  await page.keyboard.press('Escape')
  const shared = { x: -12, y: 42, zoom: 1.5, width: 1280, height: 720 }
  await page.evaluate((position) => {
    window.testBoard.events.unfollowed = false
    window.testBoard.api.follow(position)
  }, shared)
  const current = () => page.evaluate(() => window.testBoard.api.viewport())
  const verify = async () => {
    const area = await current()
    assert.ok(Math.abs(area.x - shared.x) < 0.02 && Math.abs(area.y - shared.y) < 0.02)
    const scale = Math.min(1, area.width / shared.width, area.height / shared.height)
    assert.ok(Math.abs(area.zoom - shared.zoom * scale) < 0.002)
    assert.equal(await page.evaluate(() => window.testBoard.events.unfollowed), false)
  }
  const expanded = await current()
  await button(page, 'Voting').click()
  await page.waitForFunction((width) => window.testBoard.api.viewport().width < width, expanded.width)
  await verify()
  await button(page, 'Close').click()
  await page.waitForFunction((width) => window.testBoard.api.viewport().width === width, expanded.width)
  await verify()
  for (const { width, height } of [
    { width: 390, height: 800 },
    { width: 720, height: 390 },
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction((width) => {
      const current = window.testBoard.api.viewport()
      return current.width <= width && current.width >= width - 210
    }, width)
    await verify()
  }
  await page.evaluate(() => window.testBoard.api.follow(null))
  await page.setViewportSize({ width: 1280, height: 780 })
  await page.waitForFunction(() => window.testBoard.events.view?.width > 800)
  await page.close()
}

export async function workshops(browser) {
  await linked(await user(browser, 'Tess'))
  await discussions(browser)
  await stage(await user(browser, 'Rae'))
  await following(await user(browser, 'Em'))
}
