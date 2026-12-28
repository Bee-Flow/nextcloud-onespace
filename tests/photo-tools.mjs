// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function checkPhotoTools({ page, button }) {
  const toolbar = page.locator('.pe-tools')
  const active = () => toolbar.locator('[aria-pressed=true]').getAttribute('aria-label')
  const focused = () => toolbar.locator(':focus').getAttribute('aria-label')
  const press = (key) => page.keyboard.press(key)
  await button('Adjust', toolbar).focus()
  await press('ArrowLeft')
  assert.equal(await focused(), 'Redact')
  assert.equal(await active(), 'Adjust', 'Moving focus should keep the current tool open')
  await press('ArrowRight')
  assert.equal(await focused(), 'Adjust')
  await press('End')
  assert.equal(await focused(), 'Redact')
  await press('Home')
  await press('ArrowRight')
  await press('Enter')
  assert.equal(await active(), 'Filters')
  await press('ArrowRight')
  await press('Tab')
  assert.equal(await toolbar.locator(':focus').count(), 0, 'Tab should exit the toolbar')
  await press('Shift+Tab')
  assert.equal(await focused(), 'Filters', 'Tabbing back should focus the selected tool')
  await press('Home')
  await press('Space')
  assert.equal(await active(), 'Adjust')

  await page.setViewportSize({ width: 390, height: 665 })
  const panel = page.locator('.pe-panel')
  const fits = await panel.evaluate((element) => {
    const bounds = element.getBoundingClientRect()
    const sliders = [...element.querySelectorAll('input[type=range]')].slice(0, 4)
    return (
      sliders.length === 4 &&
      sliders.every((slider) => {
        const row = slider.getBoundingClientRect()
        return row.top >= bounds.top && row.bottom <= bounds.bottom && row.width >= 100
      })
    )
  })
  assert.ok(fits, 'All four light sliders fit in the initial phone view')
  assert.ok(await toolbar.evaluate((bar) => bar.scrollWidth <= bar.clientWidth))
}
