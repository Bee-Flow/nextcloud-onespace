// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

function installRecentFiles(direction) {
  document.documentElement.dir = direction
  const request = window.fetch
  window.fetch = async (path, options) => {
    if (!new URL(path, location.href).pathname.endsWith('/items/recent')) return request(path, options)
    const items = ['Roadmap.pdf', 'Budget.xlsx', 'Design.pptx'].map((name, i) => ({
      name,
      path: '/' + name,
      id: 20 + i,
      size: 2048,
      mtime: 1000000000 - i,
      etag: 'a',
      favorite: false,
    }))
    return Response.json({ items })
  }
}

async function checkCarousel(page, direction) {
  const rtl = direction === 'rtl'
  await page.evaluate(installRecentFiles, direction)
  await page.locator('.wp-tabs button').first().click()
  const strip = page.locator('.wp-resume')
  const links = strip.locator('.wp-card > a')
  const back = strip.getByRole('button', { name: 'Previous files' })
  const next = strip.getByRole('button', { name: 'Next files' })
  const focused = (locator) => locator.evaluate((el) => el === document.activeElement)
  await next.waitFor()
  assert.equal(await next.getAttribute('aria-controls'), await strip.locator('.wp-track').getAttribute('id'))
  assert.equal(await next.locator('svg').evaluate((el) => getComputedStyle(el).scale.startsWith('-')), rtl)
  for (const control of [back, next, strip.locator('.wp-star').first(), strip.locator('.wp-file-options').first()]) {
    const rect = await control.boundingBox()
    assert.ok(rect.width >= 44 && rect.height >= 44)
  }

  await next.press('Enter')
  await strip.locator('.wp-arrows button:enabled').nth(1).waitFor()
  await page.keyboard.press('Enter')
  await strip.locator('.wp-arrows button:last-child:disabled').waitFor()
  assert.ok(await focused(back))
  await links.first().press(rtl ? 'ArrowLeft' : 'ArrowRight')
  assert.ok(await focused(links.nth(1)))
  await page.keyboard.press('End')
  assert.ok(await focused(links.last()))
  await page.keyboard.press('Home')
  assert.ok(await focused(links.first()))
  const star = strip.locator('.wp-star').first()
  await star.press('End')
  assert.ok(await focused(star))
  // Home moves the track before its scroll event re-enables the next arrow.
  await strip.locator('.wp-arrows button:last-child:enabled').waitFor()
  await next.focus()
  assert.ok(await focused(next))
  await page.setViewportSize({ width: 1440, height: 820 })
  await next.waitFor({ state: 'hidden' })
  assert.ok(await focused(links.first()))
}

export async function recentFiles(fixture) {
  for (const direction of ['ltr', 'rtl']) {
    const page = await fixture({ width: 320, dark: direction === 'rtl' })
    try {
      await checkCarousel(page, direction)
    } finally {
      await page.close()
    }
  }
}
