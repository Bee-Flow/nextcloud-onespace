// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

async function checkFocus(button) {
  const visible = await button.evaluate((element) => {
    const timeline = element.closest('.pl-timeline')
    const bounds = element.getBoundingClientRect()
    const title = timeline.querySelector('.pl-time-caption').getBoundingClientRect()
    return (
      element === document.activeElement &&
      bounds.left >= title.right - 1 &&
      bounds.right <= timeline.getBoundingClientRect().right + 1
    )
  })
  assert(visible, 'The focused date must remain visible beside the sticky card title')
}

export async function checkTimeline({ page, main, editor, size, byName }) {
  await size(320)
  const period = main.getByLabel('Periode', { exact: true })
  const strip = main.getByRole('toolbar', { name: 'Nieuwe kaart' })
  const dates = strip.getByRole('button')
  await period.selectOption('8')
  assert.equal(await dates.count(), 56)
  assert.equal(await strip.locator('button[tabindex="0"]').count(), 1)
  await byName(main, 'Volgende periode').press('Tab')
  await checkFocus(strip.locator('[aria-current="date"]'))
  for (const [key, index] of [
    ['End', 55],
    ['ArrowLeft', 54],
    ['ArrowRight', 55],
    ['Home', 0],
  ]) {
    await page.keyboard.press(key)
    await checkFocus(dates.nth(index))
  }
  await page.keyboard.press('Tab')
  assert(
    await main
      .locator('button.pl-chart-col')
      .first()
      .evaluate((el) => el === document.activeElement),
  )
  await page.keyboard.press('Shift+Tab')
  await checkFocus(dates.first())
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await editor.waitFor()
  const last = new Date(await main.getByLabel('Ga naar datum').inputValue())
  last.setUTCDate(last.getUTCDate() + 55)
  for (const field of ['start', 'due']) {
    assert.equal(await editor.locator('[data-pl-field="' + field + '"]').inputValue(), last.toISOString().slice(0, 10))
  }
  await byName(editor, 'Annuleren').click()
  await editor.waitFor({ state: 'hidden' })
  await checkFocus(dates.last())
  await period.selectOption('4')
  await byName(main, 'Volgende periode').click()
  assert.equal(await dates.first().getAttribute('tabindex'), '0')
  await byName(main, 'Vandaag').click()
  assert.equal(await strip.locator('[aria-current="date"]').getAttribute('tabindex'), '0')
}
