// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { today } from './boards.mjs'

export async function checkInlineEdits({ page, main, pop, size, nav, byName, requests, search, api }) {
  const { atlas, cards } = api
  // Save small changes directly, without opening the full editor.
  await size(1440)
  const issue = main.locator('.pl-card[data-card="card4"]')
  await issue.locator('.pl-inline-priority').press('ArrowDown')
  await byName(pop, 'Hoog').press('Enter')
  await issue.locator('.pl-inline-priority').getByText('Hoog').waitFor()
  assert(await issue.locator('.pl-inline-priority').evaluate((el) => el === document.activeElement))
  assert.deepEqual(requests.at(-1).data, { id: 'card4', priority: 'high' })
  await issue.locator('.pl-inline-assignees').click()
  await pop.getByRole('searchbox').fill('de Boer')
  await byName(pop, /Lotte/).click()
  await issue.locator('.pl-face').nth(1).waitFor()
  assert.deepEqual(requests.at(-1).data, { id: 'card4', assignees: ['noor', 'lotte'] })
  await nav('Lijst')
  assert.equal(await main.getByLabel('Groeperen op').inputValue(), 'none')
  await size(390)
  const line = main.locator('.pl-item[data-card="card4"]')
  await search.fill('ATL-1')
  assert((await main.locator('.pl-item-key').count()) > 1)
  assert(await main.locator('.pl-item-key').evaluateAll((nodes) => nodes.every((el) => el.offsetWidth > 0)))
  await search.fill('')
  await line.locator('.pl-inline-due').click()
  await pop.getByLabel('Andere datum').fill(today(6))
  const beforeConflict = requests.length
  cards[3].due = today(2)
  atlas.version++
  await page.evaluate(() => window.dispatchEvent(new FocusEvent('focus')))
  await line.locator('time[datetime="' + today(2) + '"]').waitFor()
  await byName(pop, 'Datum opslaan').click()
  await main
    .getByRole('alert')
    .getByText(/De deadline is intussen gewijzigd/)
    .waitFor()
  assert.equal(requests.length, beforeConflict)
  await byName(main, 'Foutmelding sluiten').click()
  await line.locator('.pl-inline-due').click()
  await pop.getByLabel('Andere datum').fill(today(7))
  await byName(pop, 'Datum opslaan').click()
  await line.locator('time[datetime="' + today(7) + '"]').waitFor()
  assert.deepEqual(requests.at(-1).data, { id: 'card4', due: today(7) })
  await line.locator('.pl-inline-sprint').click()
  await byName(pop, 'Bord zonder sprint').click()
  await line.locator('.pl-inline-sprint').getByText('Zonder sprint').waitFor()
  assert.deepEqual(requests.at(-1).data, { id: 'card4', sprint: '', backlog: false })
  const beforePlanning = requests.length
  await line.locator('.pl-inline-list').click()
  cards[3].sprint = 'sprint6'
  cards[3].assignees.push('external-member')
  atlas.version++
  await page.evaluate(() => window.dispatchEvent(new FocusEvent('focus')))
  await line
    .locator('.pl-inline-sprint')
    .getByText(/Sprint 6/)
    .waitFor()
  await byName(pop, 'Backlog').click()
  await main
    .getByRole('alert')
    .getByText(/De kaart is intussen gewijzigd/)
    .waitFor()
  assert.equal(requests.length, beforePlanning)
  await byName(main, 'Foutmelding sluiten').click()
  await line.locator('.pl-inline-assignees').click()
  assert.equal(await byName(pop, 'external-member').getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('Escape')
  await line.locator('.pl-inline-list').click()
  await byName(pop, 'In review').click()
  await line.locator('.pl-inline-list').getByText('In review').waitFor()
  assert.deepEqual(requests.at(-1).data, { id: 'card4', list: 'column2', backlog: false })
  // Keyboard editing must follow a row even if it moves to an offscreen group.
  await main.getByLabel('Groeperen op').selectOption('list')
  const moving = main.locator('.pl-item[data-card="card1"] .pl-inline-list')
  await moving.press('ArrowDown')
  await byName(pop, 'Afgerond').press('Enter')
  await moving.getByText('Afgerond').waitFor()
  assert(
    await moving.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const viewport = el.closest('.pl-scroll').getBoundingClientRect()
      return el === document.activeElement && box.top >= viewport.top && box.bottom <= viewport.bottom + 1
    }),
  )
  await size(1280, false, 500)
  await moving.evaluate((el) => el.scrollIntoView({ block: 'end' }))
  await moving.press('ArrowDown')
  await byName(pop, 'Te doen').press('Enter')
  await moving.getByText('Te doen').waitFor()
  assert(
    await moving.evaluate((el) => {
      const header = el.closest('.pl-scroll').querySelector('.pl-list-labels').getBoundingClientRect()
      const box = el.getBoundingClientRect()
      return el === document.activeElement && box.top >= header.bottom && box.bottom <= window.innerHeight
    }),
    'Keyboard focus must remain visible below the sticky column headings',
  )
  await main.getByLabel('Groeperen op').selectOption('none')
}
