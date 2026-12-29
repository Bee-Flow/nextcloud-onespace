// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

import { appearanceSettings } from './appearance.mjs'
import { mobileTasks } from './tasks.mjs'
import { mobileBookings } from './bookings.mjs'

// Keep these steps on one page. Draft restoration, revoked access and
// appearance changes need to survive navigation inside the same workspace.
export async function mobileWorkspace(fixture) {
  for (const options of [
    { lang: 'nl', width: 390, dark: false },
    { lang: 'en', width: 320, dark: true },
  ]) {
    const page = await fixture(options)
    try {
      await mobileNotice(page)
      await appearanceSettings(page)
      await mobileTasks(page, options)
      await plannerDraft(page, options.dark)
      await mobileBookings(page, options)
    } finally {
      await page.close()
    }
  }
}

async function plannerDraft(page, dark) {
  await page.evaluate(() => navigate('planner'))
  await page.locator('.pl-card-title button').click()
  const card = page.locator('[data-pl-field=title]')
  if (dark)
    assert.equal(await page.locator('[data-pl-field=start]').evaluate((el) => getComputedStyle(el).colorScheme), 'dark')
  await card.fill('Nog niet opgeslagen')
  await page.evaluate(() => navigate('home'))
  await card.waitFor({ state: 'hidden' })
  await page.evaluate(() => navigate('planner'))
  await card.waitFor()
  assert.equal(await card.inputValue(), 'Nog niet opgeslagen')
  assert.equal(new URL(page.url()).hash, '#/planner/atlas/kaart/one')
  await page.evaluate(() => {
    navigate('home')
    mock.revoked = true
  })
  await card.waitFor({ state: 'hidden' })
  await page.evaluate(() => navigate('planner'))
  await page.locator('.pl-welcome h2').waitFor()
  assert.equal(await card.count(), 0)
}

// Dialogs 8 mounts notices outside the content area, even when navigation is open.
async function mobileNotice(page) {
  const visible = await page.evaluate(() => {
    const host = document.createElement('div')
    host.setAttribute('data-v-app', '')
    host.innerHTML = `
      <style>._toastContainer_mock { position:fixed; display:flex; inset-inline-start:300px; inset-block-end:0 }</style>
      <div class="_toastContainer_mock _toastContainer_navOpen_mock">
        <div data-v-app style="display:contents">
          <div class="_toast_mock" style="display:flex">
            <span class="_toastMessage_mock">Quarterly_report_review_across_departments_2026.pdf</span>
            <button class="_toastUndoButton_mock">Undo</button>
            <button class="_toastClose_mock" aria-label="Close">×</button>
          </div>
        </div>
      </div>`
    document.body.append(host)
    const notice = host.querySelector('._toast_mock')
    const bounds = notice.getBoundingClientRect()
    const rail = document.querySelector('#wp-rail').getBoundingClientRect()
    const undo = notice.querySelector('button')
    const fits = notice.scrollWidth <= notice.clientWidth && getComputedStyle(undo).flexShrink === '0'
    host.remove()
    return fits && bounds.left >= 0 && bounds.right <= innerWidth && bounds.bottom <= rail.top
  })
  assert.ok(visible, 'File notice and Undo fit above the mobile navigation')
}
