// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createItem } from '../src/whiteboards/model.js'
import { button, command, fixture, state } from './whiteboard-harness.mjs'

const frame = createItem('frame', { id: 'topic', text: 'Research', x: -500, y: -320, w: 560, h: 580 })
const entry = (text, x, y, votes = {}) => createItem('note', { text, x, y, votes })
const a = entry('Review the pilot', -470, -230, { participantA: true, participantB: true })
const b = entry('Record a demo', -220, -230, { participantB: true, participantC: true })
const c = entry('=SUM(1,2)', -470, 0, { participantA: true })
const d = entry('Send invitations', -220, 0)
const outside = entry('Outside the scope', 220, 0, { participantD: true })
const discussion = createItem('comment', {
  text: 'Posted feedback',
  author: 'A private author',
  by: 'participantA',
  at: 10,
  parent: null,
  resolved: true,
})
const source = JSON.stringify({ version: 1, items: [frame, a, b, c, d, outside, discussion] })
const tasks = (page) => page.evaluate(() => window.testBoard.events.tasks)
const prop = (page, key, value) =>
  page.evaluate(
    ([k, v]) => {
      window.testBoard.props[k] = v
    },
    [key, value],
  )
const show = async (page) => {
  await button(page, 'Voting').click()
  const panel = page.getByRole('complementary', { name: 'Voting results' })
  await panel.waitFor()
  return panel
}
async function download(page, panel) {
  const done = page.waitForEvent('download')
  await button(panel, 'Results as CSV').click()
  const result = await done
  assert.equal(result.suggestedFilename(), 'voting-results.csv')
  return readFile(await result.path(), 'utf8')
}
async function voting(page) {
  await button(page, 'Comment').click()
  await page.mouse.click(615, 472)
  await page.getByRole('textbox', { name: 'Comment' }).fill('My private draft')
  await button(page, 'Close').click()
  const panel = await show(page)
  const rows = panel.locator('.wb-ballots li')
  const filter = panel.getByRole('combobox', { name: 'Filter by frame' })
  const total = () => panel.locator('.wb-totals b').allTextContents()
  const ranks = () => panel.locator('.wb-rank b').allTextContents()
  assert.deepEqual(await total(), ['5', '6', '0'])
  await filter.selectOption(frame.id)
  assert.deepEqual(await total(), ['4', '5', '0'])
  assert.deepEqual(await ranks(), ['1', '1', '3', '—'])
  const demo = button(panel, 'Vote for Record a demo · 2')
  const badge = page.locator('[data-item="' + b.id + '"]')
  assert.equal(await badge.getAttribute('aria-description'), 'Votes: 2')
  await demo.press('Enter')
  assert.equal(await badge.getAttribute('aria-description'), 'Votes: 3, including yours')
  assert.equal(await rows.first().locator('.wb-jump').innerText(), b.text)
  const remove = button(panel, 'Remove vote for Record a demo · 3')
  assert.equal(await remove.evaluate((node) => document.activeElement === node), true)
  await remove.press('Space')
  assert.equal(await badge.getAttribute('aria-description'), 'Votes: 2')
  assert.equal(await demo.evaluate((node) => document.activeElement === node), true)
  await button(panel, 'Vote for Send invitations · 0').click()
  assert.equal(await button(panel, 'Remove vote for Send invitations · 1').getAttribute('aria-pressed'), 'true')
  assert.deepEqual(await ranks(), ['1', '1', '3', '3'])
  assert.deepEqual(await total(), ['4', '6', '1'])
  await button(panel, 'Remove vote for Send invitations · 1').click()
  await page.evaluate((entry) => window.testBoard.api.applyPatch({ upserts: [entry] }), {
    ...b,
    votes: { ...b.votes, participantD: true },
  })
  assert.equal(await rows.first().locator('.wb-jump').innerText(), b.text)
  assert.deepEqual(await ranks(), ['1', '2', '3', '—'])
  await button(panel, 'With votes').click()
  assert.equal(await rows.count(), 3)
  const query = panel.getByRole('searchbox', { name: 'Find an idea' })
  await query.fill('sum')
  assert.deepEqual(await ranks(), ['3'])
  const csv = await download(page, panel)
  assert.equal(csv, '\uFEFF"Rank","Idea","Votes"\r\n"3","\'=SUM(1,2)","1"\r\n')
  assert.doesNotMatch(csv, /participant|Outside the scope|private|feedback|pilot/)
  await query.fill('')
  await filter.selectOption({ label: 'Outside frames' })
  assert.equal(await rows.count(), 1)
  await filter.selectOption(frame.id)
  await page.evaluate((id) => window.testBoard.api.applyPatch({ deletes: [id] }), frame.id)
  assert.equal(await rows.count(), 0)
  assert.equal(await button(panel, 'Results as CSV').isDisabled(), true)
  await filter.selectOption('')
  await button(panel, 'Go to Review the pilot').click()
  assert.deepEqual((await command(page, 'list')).selected, [a.id])
  assert.equal(await panel.count(), 0)
  await page.close()
}
async function handoff(page) {
  await command(page, 'focus', { id: a.id })
  await button(page, 'More options').click()
  assert.equal(await button(page, 'Create task').count(), 0)
  await prop(page, 'canCreateTask', true)
  const create = button(page, 'Create task')
  await create.evaluate((node) => node.click())
  assert.deepEqual(await tasks(page), [])
  await button(page, 'More options').click()
  await create.press('Enter')
  assert.deepEqual(await tasks(page), [a.text])
  const panel = await show(page)
  const fromResult = button(panel, 'Create task from Record a demo')
  await fromResult.evaluate((node) => node.click())
  assert.deepEqual(await tasks(page), [a.text])
  await fromResult.click()
  assert.deepEqual(await tasks(page), [a.text, b.text])
  await prop(page, 'active', false)
  await fromResult.click()
  assert.deepEqual(await tasks(page), [a.text, b.text])
  await prop(page, 'active', true)
  await prop(page, 'canCreateTask', false)
  assert.equal(await fromResult.count(), 0)
  assert.equal(await page.evaluate(() => window.testBoard.events.patches.length), 0)
  assert.deepEqual(await state(page), JSON.parse(source))
  await assert.rejects(command(page, 'task', { id: a.id }))
  await page.close()
}
async function narrowHandoff(page) {
  const panel = await show(page)
  const create = button(panel, 'Create task from Record a demo')
  assert.equal(await create.isVisible(), true)
  assert.equal(await create.innerText(), 'Create task')
  assert.equal(
    await panel.evaluate((node) =>
      [node, node.querySelector('.wb-ballots')].every((el) => el.scrollWidth <= el.clientWidth),
    ),
    true,
  )
  await create.click()
  assert.deepEqual(await tasks(page), [b.text])
  assert.deepEqual(await state(page), JSON.parse(source))
  await page.close()
}
async function viewer(page) {
  await command(page, 'focus', { id: frame.id })
  const panel = await show(page)
  assert.equal(await panel.getByRole('combobox').inputValue(), frame.id)
  assert.equal(await panel.locator('button.wb-score').count(), 0)
  assert.equal(await panel.getByRole('button', { name: /Create task/ }).count(), 0)
  assert.doesNotMatch(await download(page, panel), /Outside the scope|participant|private|feedback/)
  await button(panel, 'Go to Review the pilot').click()
  assert.deepEqual((await command(page, 'list')).selected, [a.id])
  assert.deepEqual(await state(page), JSON.parse(source))
  await page.close()
}
async function longList(browser) {
  const items = Array.from({ length: 57 }, (_, i) => entry('Idea ' + (i + 1), (i % 10) * 200, Math.floor(i / 10) * 200))
  const page = await fixture(browser, { width: 360, height: 565, source: JSON.stringify({ version: 1, items }) })
  const panel = await show(page)
  const rows = panel.locator('.wb-ballots li')
  assert.equal(await rows.count(), 50)
  assert.equal(await rows.first().getAttribute('aria-setsize'), '57')
  const csv = await download(page, panel)
  assert.equal(csv.trim().split('\r\n').length, 58)
  assert.match(csv, /Idea 57/)
  await button(panel, 'Show more').press('Enter')
  assert.equal(await rows.count(), 57)
  assert.equal(await button(panel, 'Go to Idea 51').evaluate((node) => document.activeElement === node), true)
  const query = panel.getByRole('searchbox', { name: 'Find an idea' })
  await query.fill('Idea 57')
  assert.equal(await rows.count(), 1)
  await query.fill('')
  assert.equal(await rows.count(), 50)
  await page.close()
}
export async function results(browser) {
  await narrowHandoff(await fixture(browser, { source, width: 320, height: 585, canCreateTask: true }))
  await longList(browser)
  await voting(await fixture(browser, { source, canCreateTask: true }))
  await handoff(await fixture(browser, { source }))
  await viewer(
    await fixture(browser, { source, width: 320, height: 585, dark: true, readOnly: true, canCreateTask: true }),
  )
}
