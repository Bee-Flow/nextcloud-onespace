// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { engine } from '../launch.mjs'
import { card } from './boards.mjs'

export async function checkBoardSwitching({
  page,
  main,
  pop,
  editor,
  shot,
  size,
  mount,
  nav,
  tabs,
  byName,
  checkLayout,
  full,
  requests,
  right,
  api,
}) {
  const { atlas } = api
  await size(1440, true)
  // Select another board using search and keyboard. A viewer cannot mutate.
  await main.locator('.pl-title').click()
  await pop.getByText('Team communicatie').waitFor()
  await shot('boards')
  const picker = pop.getByLabel('Borden zoeken')
  await picker.fill('Communicatie')
  await picker.press('Enter')
  await main.getByText('Je kunt dit bord alleen bekijken.').waitFor()
  assert.equal(await main.locator('.pl-new,.pl-lane-add').count(), 0)
  assert.equal(await main.locator('.pl-inline:enabled').count(), 0)
  await nav('Tijdlijn')
  const dates = main.locator('.pl-chart-grid button:not(.pl-time-bar)')
  assert.equal(await dates.count(), 28)
  assert.equal(await dates.evaluateAll((items) => items.every((date) => date.disabled && date.tabIndex === -1)), true)
  await nav('Lijst')
  assert.equal(await main.locator('.pl-item .pl-inline:disabled').count(), 5)
  await byName(main, 'Opgeslagen filters').click()
  assert.equal(await byName(pop, 'Mobiel').count(), 0)
  await page.keyboard.press('Escape')
  await nav('Backlog')
  assert.equal(await main.locator('button.pl-row-status').count(), 0)
  await main.locator('.pl-row-title').first().click()
  await editor.getByText('Concept voor de teamdag', { exact: true }).waitFor()
  assert.equal(await editor.locator('[data-pl-field=save]').count(), 0)
  await editor.locator('.pl-dialog-head .pl-icon').last().click()
  assert.deepEqual(
    requests.map((r) => r.action),
    [
      'card.update',
      'card.update',
      'card.create',
      'card.create',
      ...(engine === 'chromium' ? ['card.move'] : []),
      ...Array(7).fill('card.update'),
    ],
  )
  await mount(true)
  await size(390)
  await page.emulateMedia({ colorScheme: 'dark' })
  await shot('mobile-dark-en')
  await byName(tabs, 'List').click()
  await shot('list-dark-en')
  await byName(tabs, 'Board').click()
  await byName(main, 'Next column').click()
  await main.locator('.pl-lane-picker').getByText('Bezig').waitFor()
  await size(1440, true)
  await shot('docked-dark-en')
  if (full) {
    // Full-board counts, search and batching must not depend on mounted cards.
    atlas.title = 'Planning en projectafstemming voor de introductie van het nieuwe klantportaal'
    atlas.sprints[0].title = 'Sprint met een lange naam voor gezamenlijke kwaliteitscontrole'
    atlas.cards = Array.from({ length: 1500 }, (_, i) =>
      card('Kaart ' + (i + 1), i % 4, { id: 'item' + i, number: i + 1, parent: '' }),
    )
    atlas.count = atlas.cards.length
    atlas.version++
    await mount(true)
    await size(1440, true)
    assert.equal(await main.locator('.pl-card').count(), 64)
    await shot('capacity')
    await main.locator('.pl-tools input').fill('Kaart 1500')
    assert.equal(await main.locator('.pl-card').count(), 1)
    // Narrow the board after searching. The match in the last lane must stay visible.
    await size(1024, true)
    await main.locator('.pl-lane-picker').getByText('Afgerond').waitFor()
    assert((await right(main.locator('.pl-card'))) <= (await right(main)))
    await shot('capacity-result')
    await nav('List')
    assert.equal(await main.locator('.pl-item').count(), 1)
    await main.locator('.pl-tools input').fill('')
    assert.equal(await main.locator('.pl-item').count(), 40)
    await main.locator('.pl-tools input').fill('Kaart 1500')
    await nav('Board')
    await main.locator('.pl-card').waitFor()
    await checkLayout('Large board')
  }
}
