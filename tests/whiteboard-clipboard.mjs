// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { button, command, fixture, state } from './whiteboard-harness.mjs'
import { createItem } from '../src/whiteboards/model.js'
import { connect } from '../src/whiteboards/connections.js'

const send = (page, type) =>
  page.locator('.wb-stage').evaluate((node, type) => {
    node.focus()
    if (type !== 'paste') window.clip = new Map()
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: {
        setData: (key, value) => window.clip.set(key, value),
        getData: (key) => window.clip.get(key) || '',
      },
    })
    node.dispatchEvent(event)
    return [...window.clip.values()]
  }, type)
const patches = (page) => page.evaluate(() => window.testBoard.events.patches)
const update = (page, patch) => page.evaluate((p) => window.testBoard.api.applyPatch(p), patch)

async function move(browser) {
  const a = createItem('note', { x: -380, y: -100, text: 'Design', votes: { alice: true } })
  const b = createItem('rectangle', { x: 290, y: -10, text: 'Build' })
  const link = connect(a, b)
  const source = JSON.stringify({ version: 1, items: [a, b, link] })
  const page = await fixture(browser, { source })
  await command(page, 'focus', { id: a.id })
  const copied = await send(page, 'cut')
  assert.equal(copied[0], a.text)
  assert.doesNotMatch(copied.join(' '), /alice|Build/)
  assert.equal(await page.locator('.wb-cut').count(), 1)
  await assert.rejects(command(page, 'delete', { id: a.id }))
  await page.keyboard.press('Escape')
  await send(page, 'paste')
  assert.equal((await patches(page)).length, 0)
  assert.deepEqual((await state(page)).items, [a, b, link])
  await send(page, 'cut')
  const live = { ...a, text: 'Design review', votes: { alice: true, bob: true } }
  await update(page, { upserts: [live] })
  await send(page, 'paste')
  const edits = await patches(page)
  assert.equal(edits.length, 1)
  assert.deepEqual(edits[0].deletes, [])
  assert.equal(edits[0].upserts.length, 1)
  const [moved, unchanged, arrow] = (await state(page)).items
  assert.notEqual(moved.x, a.x)
  assert.deepEqual({ ...moved, x: a.x, y: a.y }, live)
  assert.deepEqual(unchanged, b)
  assert.deepEqual(arrow, link)
  await button(page, 'Undo').click()
  assert.deepEqual((await state(page)).items, [live, b, link])
  await button(page, 'Redo').click()
  assert.deepEqual((await state(page)).items[0], moved)
  await send(page, 'paste')
  const again = (await state(page)).items
  assert.equal(again.length, 4)
  assert.notEqual(again[3].id, a.id)
  assert.deepEqual(again[3].votes, {})
  await command(page, 'focus', { id: link.id })
  await send(page, 'cut')
  assert.equal(await page.locator('.wb-cut').count(), 0)
  assert.equal((await state(page)).items.length, 4)
  await page.close()
}

async function frame(browser) {
  const frame = createItem('frame', { x: -290, y: -200, text: 'Explore' })
  const note = createItem('note', { x: -100, y: -90, text: 'Test' })
  const source = JSON.stringify({ version: 1, items: [frame, note] })
  const page = await fixture(browser, { source })
  const select = () => command(page, 'focus', { id: frame.id })
  await select()
  const cycle = async (key, label) => {
    await page.keyboard.press(key)
    assert.match(await page.locator('.wb-sr[aria-live]').innerText(), label)
  }
  await cycle(']', /Test/)
  await cycle('[', /Explore/)
  await send(page, 'cut')
  assert.equal(await page.locator('.wb-cut').count(), 2)
  await button(page, 'Move here').click()
  const [newFrame, newNote] = (await state(page)).items
  assert.equal(newFrame.x - frame.x, newNote.x - note.x)
  assert.equal(newFrame.y - frame.y, newNote.y - note.y)
  assert.equal(newNote.id, note.id)
  await button(page, 'Undo').click()
  const incoming = createItem('note', { x: 97, y: -90, text: 'Late suggestion', votes: { bob: true } })
  for (const action of ['added', 'moved']) {
    if (action === 'moved') await update(page, { upserts: [{ ...incoming, x: 600 }] })
    await select()
    await send(page, 'cut')
    await update(page, { upserts: [incoming] })
    const before = await state(page)
    if (action === 'added') await button(page, 'Move here').click()
    else await send(page, 'paste')
    assert.deepEqual(await state(page), before, 'A suggestion was ' + action + ' into the frame during the cut')
    assert.equal((await patches(page)).length, 2)
    assert.equal(await page.locator('.wb-cut').count(), 0)
    await update(page, { deletes: [incoming.id] })
  }
  for (const change of [{ x: 40 }, { locked: true }, null]) {
    await update(page, { upserts: [note] })
    await select()
    await send(page, 'cut')
    const patch = change ? { upserts: [{ ...note, ...change }] } : { deletes: [note.id] }
    await update(page, patch)
    const before = await state(page)
    await send(page, 'paste')
    assert.deepEqual(await state(page), before)
    assert.equal(await page.locator('.wb-cut').count(), 0)
    assert.equal((await patches(page)).length, 2)
  }
  await page.close()
}
export async function clipboard(browser) {
  await move(browser)
  await frame(browser)
}
