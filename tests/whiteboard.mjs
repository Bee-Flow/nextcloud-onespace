// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { clipboard } from './whiteboard-clipboard.mjs'
import { results } from './whiteboard-results.mjs'
import { layout } from './whiteboard-layout.mjs'
import { drafts } from './whiteboard-drafts.mjs'
import { workshops } from './whiteboard-workshop.mjs'
import { launch, engine } from './launch.mjs'
import { button, command, errors, fixture, state } from './whiteboard-harness.mjs'

const browser = await launch()
const events = (page) => page.evaluate(() => window.testBoard.events)
const entry = (page, id) => page.locator('[data-item="' + id + '"]')
const drag = async (page, x, y, dx, dy) => {
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 5 })
  await page.mouse.up()
}
const input = (page) => page.getByRole('textbox', { name: 'Edit text' })
async function note(page, text) {
  await button(page, 'Add note').click()
  await input(page).fill(text)
  await page.keyboard.press('Enter')
  return (await state(page)).items[0]
}

async function editing() {
  const page = await fixture(browser)
  const first = await note(page, 'Plan release')
  assert.equal(first.text, 'Plan release')
  await entry(page, first.id).dblclick()
  assert.equal(await input(page).inputValue(), 'Plan release')
  await input(page).fill('Cancelled edit')
  await page.keyboard.press('Escape')
  assert.deepEqual((await state(page)).items, [first])
  await drag(page, 640, 390, 60, 30)
  const moved = (await state(page)).items[0]
  assert.equal(moved.x, first.x + 60)
  assert.equal(moved.y, first.y + 30)
  const handle = await page.locator('[data-corner=se]').boundingBox()
  await drag(page, handle.x + handle.width / 2, handle.y + handle.height / 2, 25, 40)
  const resized = (await state(page)).items[0]
  assert.equal(resized.w, first.w + 25)
  assert.equal(resized.h, first.h + 40)
  await button(page, 'Color').click()
  await button(page, 'Color #bcf1d7').click()
  assert.equal((await state(page)).items[0].color, '#bcf1d7')
  await button(page, 'Bold').click()
  await button(page, 'Vote').click()
  const changed = (await state(page)).items[0]
  assert.equal(changed.bold, true)
  assert.deepEqual(changed.votes, { alice: true })
  await page.keyboard.press('Control+d')
  const duplicate = (await state(page)).items[1]
  assert.equal(duplicate.text, first.text)
  assert.notEqual(duplicate.id, first.id)
  assert.deepEqual(duplicate.votes, {})
  await page.keyboard.press('Delete')
  assert.equal((await state(page)).items.length, 1)
  await page.keyboard.press('Control+z')
  assert.equal((await state(page)).items.length, 2)
  await page.keyboard.press('Control+Shift+z')
  assert.equal((await state(page)).items.length, 1)
  await page.keyboard.press('n')
  await page.mouse.click(360, 380)
  await input(page).fill('Second note')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Control+a')
  await button(page, 'Align top').click()
  const aligned = (await state(page)).items
  assert.equal(aligned[0].y, aligned[1].y)
  await button(page, 'More options').click()
  await button(page, 'Lock').click()
  await page.keyboard.press('Delete')
  assert.ok((await state(page)).items.every((item) => item.locked))
  await button(page, 'Unlock').click()
  assert.ok((await state(page)).items.every((item) => !item.locked))
  await button(page, 'Zoom in').click()
  assert.match(await page.getByRole('button', { name: /^Reset to 100%/ }).innerText(), /125%/)
  await page.getByRole('button', { name: /^Reset to 100%/ }).click()
  await button(page, 'Pan').click()
  await drag(page, 600, 300, 60, 48)
  assert.equal((await state(page)).items[0].x, moved.x)
  assert.ok((await events(page)).pointer)
  await page.close()
}

async function drawing() {
  const page = await fixture(browser, { dark: true })
  await button(page, 'Rectangle').click()
  await drag(page, 200, 220, 180, 120)
  await button(page, 'Rectangle').click()
  await button(page, 'Ellipse').click()
  await drag(page, 440, 220, 180, 120)
  await button(page, 'Arrow').click()
  await drag(page, 405, 260, -90, 120)
  await button(page, 'Pen').click()
  await drag(page, 620, 450, 150, -30)
  await button(page, 'Frame').click()
  await drag(page, 150, 150, 750, 450)
  await input(page).fill('Feedback')
  await page.keyboard.press('Enter')
  const before = (await state(page)).items
  assert.deepEqual(
    before.map((item) => item.type),
    ['rectangle', 'ellipse', 'arrow', 'pen', 'frame'],
  )
  assert.equal(before[2].flipX, true)
  assert.ok(before[3].points.length > 2)
  await drag(page, 220, 175, 40, 30)
  const after = (await state(page)).items
  assert.ok(after.every((item, index) => item.x === before[index].x + 40 && item.y === before[index].y + 30))
  await button(page, 'Search board').click()
  await page.getByRole('searchbox').fill('Feedback')
  await page.locator('.wb-results button').click()
  assert.deepEqual((await command(page, 'list')).selected, [before.at(-1).id])
  await page.close()
}

async function collaboration() {
  const alice = await fixture(browser)
  const bob = await fixture(browser, { actor: 'bob' })
  const first = await note(alice, 'Original')
  await bob.evaluate((patch) => window.testBoard.api.applyPatch(patch), (await events(alice)).patches[0])
  assert.deepEqual((await state(bob)).items, [first])
  assert.deepEqual((await events(bob)).patches, [])
  await command(bob, 'update', { id: first.id, text: 'Bob' })
  await inputDuringRemoteChange(alice, bob, first)
  const before = await events(alice)
  assert.equal(before.patches.length, 2)
  await alice.evaluate(() => {
    window.testBoard.api.saved()
    window.testBoard.props.peers = [
      { id: 'one', name: 'Bob', x: 0, y: 0, color: '#334477' },
      { id: 'two', name: 'Guest', x: null, y: null },
    ]
  })
  assert.equal((await events(alice)).dirty.at(-1), false)
  assert.equal(await alice.locator('.wb-peer').count(), 1)
  assert.equal(await alice.locator('.wb-peer').textContent(), 'Bob')
  const { id } = await command(alice, 'add', { type: 'note', text: 'Assistant', x: 400, y: 200 })
  assert.deepEqual(await command(alice, 'vote', { id }), { id, voted: true })
  assert.equal((await command(alice, 'list', { offset: 2, limit: 1 })).items[0].votes, 1)
  await assert.rejects(command(alice, 'add', { type: 'note', votes: { bob: true } }))
  await assert.rejects(command(alice, 'update', { id, color: 'url(example.invalid)' }))
  await assert.rejects(command(alice, 'delete', { id: 'missing' }))
  await command(alice, 'delete', { id })
  assert.equal((await command(alice, 'undo')).changed, true)
  assert.equal((await command(alice, 'redo')).changed, true)
  assert.equal((await command(alice, 'list')).total, 2)
  await alice.close()
  await bob.close()
}
async function inputDuringRemoteChange(alice, bob, first) {
  await entry(alice, first.id).dblclick()
  await input(alice).fill('Alice')
  await assert.rejects(command(alice, 'delete', { id: first.id }))
  await alice.evaluate((items) => window.testBoard.api.applyRemote(items), (await state(bob)).items)
  await alice.keyboard.press('Enter')
  const result = (await state(alice)).items
  assert.deepEqual(
    result.map((item) => item.text),
    ['Bob', 'Alice'],
  )
  assert.notEqual(result[0].id, result[1].id)
}
async function assistantContext() {
  const page = await fixture(browser)
  const first = await note(page, 'Visible')
  const outside = await command(page, 'add', { type: 'note', x: 650, y: 0, text: 'Outside' })
  const read = () => page.evaluate(() => window.testBoard.api.visibleContext())
  const before = await read()
  assert.equal(before.total, 1)
  assert.deepEqual(before.selected, [])
  assert.deepEqual(before.selectedItems, [])
  assert.doesNotMatch(JSON.stringify(before), /Outside/)
  assert.equal((await command(page, 'list')).total, 2)
  const last = await command(page, 'add', { type: 'note', x: 280, y: 0, text: 'Selected' })
  assert.deepEqual(
    (await read()).items.map((item) => item.id),
    [last.id, first.id],
  )
  await page.locator('.wb-stage').focus()
  await page.keyboard.press('Control+a')
  const selected = await read()
  assert.ok(!selected.selected.includes(outside.id))
  assert.equal(selected.selectedItems.length, 2)
  await page.evaluate(() => {
    window.testBoard.props.active = false
  })
  assert.equal((await read()).total, 0)
  await assert.rejects(command(page, 'list'))
  await page.close()
}
async function transfer() {
  const page = await fixture(browser)
  await button(page, 'Choose template').click()
  await page.getByText('Retrospective', { exact: true }).click()
  const saved = await state(page)
  assert.equal(saved.items.filter((item) => item.type === 'frame').length, 3)
  assert.equal(saved.items.filter((item) => item.type === 'note').length, 9)
  assert.equal((await events(page)).patches.length, 1)
  await button(page, 'Undo').click()
  assert.equal((await state(page)).items.length, 0)
  await button(page, 'Templates').click()
  const drawing = {
    type: 'excalidraw',
    elements: [
      {
        type: 'text',
        x: 0,
        y: 0,
        width: 500,
        height: 90,
        text: '<script>unsafe</script> & review' + String.fromCharCode(1),
      },
      { type: 'image', fileId: 'secret' },
    ],
  }
  await page.locator('.wb-samples input[type=file]').setInputFiles({
    name: 'Demo.excalidraw',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(drawing)),
  })
  await page.locator('[data-item]').waitFor()
  assert.equal((await state(page)).items.length, 1)
  for (const type of ['SVG', 'PNG']) {
    await button(page, 'Export').click()
    const download = page.waitForEvent('download')
    await button(page, 'Board as ' + type).click()
    const result = await download
    assert.equal(result.suggestedFilename(), 'Planning.' + type.toLowerCase())
    const data = await readFile(await result.path())
    if (type === 'SVG') {
      assert.match(data.toString(), /&lt;script&gt;/)
      assert.doesNotMatch(data.toString(), /<script>|secret|Source Sans 3/)
      assert.ok(!data.toString().includes(String.fromCharCode(1)))
    } else assert.equal(data.subarray(1, 4).toString(), 'PNG')
  }
  await page.close()
  return saved
}

async function readonly(saved) {
  const page = await fixture(browser, { width: 360, height: 720, readOnly: true, source: JSON.stringify(saved) })
  assert.deepEqual(await state(page), saved)
  assert.equal(await button(page, 'Sticky note').count(), 0)
  await command(page, 'focus', { id: saved.items[1].id })
  await page.keyboard.press('Delete')
  await page.keyboard.press('n')
  await page.mouse.dblclick(180, 360)
  assert.equal(await input(page).count(), 0)
  await assert.rejects(command(page, 'update', { id: saved.items[1].id, text: 'Forbidden' }))
  await assert.rejects(command(page, 'template', { name: 'retro' }))
  await assert.rejects(command(page, 'vote', { id: saved.items[1].id }))
  assert.deepEqual((await events(page)).patches, [])
  await page.close()
  const bad = await fixture(browser, { source: '{"version":4,"items":[]}' })
  assert.equal((await events(bad)).ready, false)
  assert.equal((await events(bad)).errors.length, 1)
  await assert.rejects(state(bad))
  await bad.close()
}

async function mobile() {
  const page = await fixture(browser, { width: 360, height: 740, dark: true })
  await note(page, 'Quick test')
  await button(page, 'Edit text').click()
  await input(page).fill('Small screen')
  await page.keyboard.press('Enter')
  await button(page, 'Vote').click()
  const controls = await page
    .locator('.wb-box')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()))
  assert.ok(controls.every((rect) => rect.x >= 0 && rect.right <= 360 && rect.y >= 0 && rect.bottom <= 740))
  await button(page, 'Fit to screen').click()
  await button(page, 'Keyboard shortcuts').click()
  await button(page, 'Close').click()
  await page.close()
}

try {
  await editing()
  await drawing()
  await collaboration()
  await assistantContext()
  await readonly(await transfer())
  await mobile()
  await workshops(browser)
  await drafts(browser)
  await layout(browser)
  await clipboard(browser)
  await results(browser)
  assert.deepEqual(errors, [])
  console.log(
    '✓ ' + engine + ' · Whiteboard gestures, commands, concurrent edits, import, export, read-only and mobile',
  )
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
