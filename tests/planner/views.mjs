// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { checkTimeline } from './timeline.mjs'

export async function checkViews({
  page,
  main,
  pop,
  editor,
  shot,
  size,
  mount,
  nav,
  byName,
  checkLayout,
  full,
  sizes,
  failures,
  english,
  right,
}) {
  await mount()
  await size(1440, false, 950)
  await shot('desktop')
  const sprintShortcut = main.locator('.pl-project > .pl-sprint-shortcut')
  assert(await sprintShortcut.isVisible())
  await size(320)
  assert(await sprintShortcut.isHidden())
  const mobileSprint = byName(pop, /Filter op Sprint 6/)
  for (const pressed of [false, true]) {
    await byName(main, 'Bordmenu').click()
    assert.equal(await mobileSprint.getAttribute('aria-pressed'), String(pressed))
    assert(await mobileSprint.locator('.pl-sprint-progress').isVisible())
    await mobileSprint.click()
    await pop.waitFor({ state: 'hidden' })
    assert.equal(await sprintShortcut.getAttribute('aria-pressed'), String(!pressed))
  }
  await size(1440, true)
  await shot('docked')
  assert((await right(main.locator('.pl-lane').last())) <= (await right(main)))
  await main.locator('.pl-card-title button').first().click()
  await editor.waitFor()
  await shot('editor-docked')
  await page.getByText('Zijpaneel').click()
  assert.equal(await main.locator('.pl-project').evaluate((el) => !!el.closest('[inert]')), true)
  await size(1040, true)
  await shot('editor-narrow', editor)
  if (full)
    await checkLayout(
      'Card with side panel',
      sizes.filter(([, d]) => d),
    )
  await byName(editor, 'Annuleren').click()
  await size(390)
  await shot('mobile')
  await main.locator('.pl-card-title button').first().click()
  await editor.waitFor()
  await shot('editor-mobile', editor)
  for (const [name, section] of [
    ['Reacties', 'comments'],
    ['Eigenschappen', 'properties'],
    ['Checklist', 'checks'],
    ['Bijlagen', 'files'],
    ['Details', 'details'],
  ]) {
    await byName(editor.locator('.pl-card-sections'), name).click()
    assert.equal(await page.evaluate(() => document.activeElement.dataset.section), section)
  }
  await checkLayout(
    'Card',
    sizes.filter(([, d]) => !d),
  )
  await page.keyboard.press('Escape')
  await editor.waitFor({ state: 'hidden' })
  for (const name of ['Lijst', 'Backlog', 'Tijdlijn', 'Sprints', 'Planning Poker', 'Inzichten', 'Bord']) {
    await nav(name)
    if (name === 'Tijdlijn') await checkTimeline({ page, main, editor, size, byName })
    if (name === 'Sprints') {
      const sprints = main.locator('.pl-sprint')
      assert((await sprints.count()) > 0)
      for (const section of await sprints.all()) {
        const title = await section.locator('h3').innerText()
        const disclosure = section.locator('.pl-sprint-head button[aria-expanded]')
        assert((await disclosure.getAttribute('aria-label')).includes(title))
        for (const button of await section
          .locator('.pl-sprint-head button.pl-primary, .pl-sprint-head button.pl-alt, .pl-sprint-head button.pl-link')
          .all()) {
          assert((await button.getAttribute('aria-label'))?.includes(title))
        }
      }
    }
    const label = english[name] || name
    await checkLayout(label)
    if (['Lijst', 'Backlog', 'Inzichten', 'Planning Poker'].includes(name)) {
      await size(390)
      await shot(name.replace(' ', '') + '-mobile')
      await size(1440, true)
      await shot(name.replace(' ', '') + '-docked')
    }
    console.log(label, failures.length + ' issues')
  }
  if (full) {
    await byName(main, 'Delen').click()
    await main.locator('.pl-member').first().waitFor()
    await checkLayout('Share')
    await byName(main.locator('.pl-dialog .pl-switch'), 'Bord').click()
    await checkLayout('Board settings')
    await byName(main, 'Gereed').click()
  }
}
