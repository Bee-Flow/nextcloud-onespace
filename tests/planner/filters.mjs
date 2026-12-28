// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function checkFilters({
  page,
  main,
  pop,
  editor,
  shot,
  size,
  nav,
  tabs,
  byName,
  checkLayout,
  full,
  requests,
  search,
}) {
  // Visible navigation on a phone, including views and off-screen lanes.
  await size(390)
  await search.fill('Contrast van de navigatie')
  await main.locator('.pl-lane-picker').getByText('In review').waitFor()
  assert(await search.evaluate((n) => n === document.activeElement))
  await shot('mobile-result')
  await search.press('Escape')
  await main.locator('.pl-lane-picker').getByText('Te doen').waitFor()
  await byName(main, 'Volgende kolom').click()
  await main.locator('.pl-lane-picker').getByText('Bezig').waitFor()
  await main.locator('.pl-lane-picker').click()
  await shot('columns')
  await byName(pop, /Afgerond/).click()
  await main.locator('.pl-lane-picker').getByText('Afgerond').waitFor()
  await byName(main, 'Vorige kolom').click()
  await main.locator('.pl-lane-picker').getByText('In review').waitFor()
  await byName(tabs, 'Bord').press('End')
  assert(await byName(tabs, 'Meer weergaven').evaluate((n) => n === document.activeElement))
  await page.keyboard.press('Home')
  assert(await byName(tabs, 'Bord').evaluate((n) => n === document.activeElement))
  // Search and remove one condition without losing the others.
  await nav('Inzichten')
  await byName(main.locator('.pl-attention'), /Nieuwe aanmeldflow ontwerpen Blokkeert 1 kaart/).click()
  await editor.waitFor()
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(), 'Nieuwe aanmeldflow ontwerpen')
  await byName(editor, 'Annuleren').click()
  await main.locator('.pl-attention .pl-link').first().click()
  assert.equal(await main.getByLabel('Groeperen op').inputValue(), 'none')
  const deadlines = await main.locator('.pl-item time').evaluateAll((nodes) => nodes.map((el) => el.dateTime))
  assert(deadlines.length > 2)
  assert.deepEqual(deadlines, [...deadlines].sort())
  await byName(main, 'Alle filters wissen').click()
  assert.equal(await main.getByLabel('Groeperen op').inputValue(), 'list')
  await nav('Inzichten')
  await main.locator('.pl-metric').filter({ hasText: 'Te laat' }).click()
  await main.locator('.pl-item[data-card="card1"]').waitFor()
  assert.equal(await main.locator('.pl-item').count(), 1)
  await nav('Tijdlijn')
  const dateButton = main.locator('.pl-chart-grid button').first()
  assert.match(await dateButton.getAttribute('aria-label'), /^Nieuwe kaart op /)
  assert.equal(await dateButton.getAttribute('aria-label'), await dateButton.getAttribute('title'))
  const missingDates = await main
    .locator('.pl-chart-grid button:not(.pl-time-bar)')
    .evaluateAll((buttons) =>
      buttons
        .filter((button) => !button.getAttribute('aria-label')?.includes(button.innerText.replace(/\s+/g, ' ')))
        .map((button) => button.innerText),
    )
  assert.deepEqual(missingDates, [], 'Timeline button names must include the visible weekday and date')
  await byName(main, 'Volgende periode').click()
  await main.getByText('Geen kaarten in deze periode.').waitFor()
  await main.locator('.pl-filter-results').getByText('Alle datums · 1 kaart').waitFor()
  await byName(main.locator('.pl-filter-results'), 'Lijst').click()
  await main.locator('.pl-item[data-card="card1"]').waitFor()
  assert.equal(await main.locator('.pl-item').count(), 1)
  await byName(main, 'Alle filters wissen').click()
  await size(1440, false)
  await shot('list-desktop')
  await main.getByLabel('Groeperen op').selectOption('priority')
  assert.equal(await main.locator('.pl-list-group').count(), 4)
  await byName(main, 'Alles inklappen').click()
  assert.equal(await main.locator('.pl-item').count(), 0)
  await byName(main, 'Alles uitklappen').click()
  assert.equal(await main.locator('.pl-item').count(), 12)
  await main.getByLabel('Groeperen op').selectOption('none')
  await byName(main.locator('.pl-list-labels'), 'Punten').click()
  await size(390)
  await main.locator('.pl-item .pl-short-points').filter({ hasText: '8 pt' }).first().waitFor()
  await shot('points-mobile')
  await size(1440)
  await byName(main.locator('.pl-list-labels'), 'Deadline').click()
  assert.equal(await main.locator('.pl-item').first().getAttribute('data-card'), 'card1')
  await search.fill('Zoekfilters')
  await byName(main, 'Opgeslagen filters').click()
  await pop.getByPlaceholder('Naam van filter').fill('Mobiel')
  const savedKey = 'onespace.planner.lotte.filters.atlas'
  await page.evaluate(
    (key) => localStorage.setItem(key, JSON.stringify([{ name: 'Other tab', filters: {} }])),
    savedKey,
  )
  await byName(pop, 'Opslaan').click()
  await pop.waitFor({ state: 'hidden' })
  assert.deepEqual(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).map((item) => item.name), savedKey),
    ['Other tab', 'Mobiel'],
  )
  await byName(main, 'Alle filters wissen').click()
  await nav('Bord')
  await byName(main, 'Opgeslagen filters').click()
  await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key))
    localStorage.setItem(key, JSON.stringify([...saved, { name: 'Later', filters: saved[1].filters }]))
  }, savedKey)
  await byName(pop, /Filter verwijderen · Other tab/).click()
  await byName(pop, 'Later').waitFor()
  assert.deepEqual(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).map((item) => item.name), savedKey),
    ['Mobiel', 'Later'],
  )
  await byName(pop, 'Mobiel').click()
  assert.equal(await search.inputValue(), 'Zoekfilters')
  assert.equal(await main.locator('.pl-card').count(), 1)
  await byName(main, 'Alle filters wissen').click()
  await main.locator('.pl-tools>[data-preset=status]').click()
  assert.equal(await main.locator('.pl-card').count(), 1)
  await main.locator('.pl-card .pl-card-title button').click()
  await editor.locator('.pl-blockers').waitFor()
  await editor.locator('[data-pl-field=status]').selectOption('done')
  assert.equal(await editor.locator('.pl-blockers').count(), 0)
  await editor.locator('[data-pl-field=status]').selectOption('busy')
  await editor.locator('.pl-blockers').waitFor()
  await byName(editor, 'Annuleren').click()
  await main.locator('.pl-card .pl-blocked').click()
  await byName(pop, /Nieuwe aanmeldflow/).click()
  await editor.waitFor()
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(), 'Nieuwe aanmeldflow ontwerpen')
  await byName(editor, 'Annuleren').click()
  await byName(main, 'Alle filters wissen').click()
  await size(1440, true)
  await page.keyboard.press('/')
  assert(await search.evaluate((n) => n === document.activeElement))
  await search.fill('Klantportaal')
  await byName(main, 'Filters').click()
  await pop.getByLabel('Kaarttype').selectOption('epic')
  await byName(pop, 'Gereed').click()
  await shot('filters')
  if (full) await checkLayout('Filters')
  assert.equal(await main.locator('.pl-card').count(), 0)
  await byName(main, '1 in de backlog').click()
  assert.equal(await main.locator('.pl-card-row').count(), 1)
  await byName(main, /Filter verwijderen/).click()
  assert.equal(await search.inputValue(), 'Klantportaal')
  await byName(main, 'Alle filters wissen').click()
  assert.equal(await search.inputValue(), '')
  const row = main.locator('.pl-card-row[data-card="card1"]')
  await row.locator('.pl-row-status').click()
  await byName(row, /Heropenen/).waitFor()
  assert.equal(requests.at(-1).data.status, 'done')
  await row.locator('.pl-row-status').click()
  await byName(row, /Afronden/).waitFor()
  assert.equal(requests.at(-1).data.status, 'todo')
  await nav('Bord')
}
