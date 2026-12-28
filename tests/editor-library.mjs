// SPDX-License-Identifier: AGPL-3.0-or-later
// Mount the shipped editor bundle with in-memory Nextcloud responses.
import assert from 'node:assert/strict'
import { mount, routeEditors } from './editors/offline/fixture.mjs'
import { checkAccessibility } from './editors/offline/accessibility.mjs'
import { launch } from './launch.mjs'
import { folderFixture, checkPicker } from './editors/offline/picker.mjs'
import { checkSharing } from './editors/offline/sharing.mjs'

const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1300, height: 800 }, reducedMotion: 'reduce', locale: 'en-GB' })
const errors = []
page.on('pageerror', (error) => {
  errors.push(error.message)
  console.error(error.message)
})
page.setDefaultTimeout(10000)

const button = (name) => page.getByRole('button', { name, exact: true })
async function capture(name) {
  if (process.env.LIBRARY_SHOTS) await page.screenshot({ path: process.env.LIBRARY_SHOTS + '/' + name + '.png' })
}
async function checkWidth(width, expected) {
  await page.setViewportSize({ width, height: 740 })
  const library = page.locator('.oe-library')
  await checkAccessibility(library)
  assert.ok(await library.evaluate((el) => el.scrollWidth <= el.clientWidth), 'Library overflows at ' + width)
  assert.equal(await page.locator('.oe-templates button:visible').count(), expected)
  assert.ok(await page.locator('.oe-location').first().isVisible())
  assert.ok((await page.locator('.oe-filename').first().boundingBox()).y < 740)
}

async function checkFilter() {
  const field = page.getByRole('searchbox')
  await page.keyboard.press('/')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  await field.fill('cafe STUDIO')
  await page.getByText('1 match', { exact: true }).waitFor()
  assert.deepEqual(await page.locator('.oe-location').allTextContents(), ['/Studio'])
  await field.fill('unknown')
  await button('Clear filters').click()
  assert.equal(await field.inputValue(), '')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  await field.fill('research')
  await field.press('Escape')
  assert.equal(await page.locator('.oe-filename').count(), 4)
  assert.equal(await page.evaluate(() => window.requests), 1)
  await button('Shared with me').click()
  await page.locator('.oe-empty svg').waitFor()
}

async function checkRetry() {
  await page.evaluate(() => {
    window.fail = true
  })
  await button('Recent').click()
  await button('Try again').waitFor()
  await page.evaluate(() => {
    window.fail = false
    window.pauseRetry = true
  })
  await button('Try again').press('Enter')
  const refresh = button('Refresh')
  assert.ok(await refresh.isDisabled())
  assert.ok(await refresh.evaluate((el) => el === document.activeElement))
  const pendingRequests = await page.evaluate(() => window.requests)
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => window.requests), pendingRequests)
  await page.evaluate(() => window.finishRetry())
  await page.locator('.oe-filename').first().waitFor()
  assert.ok(await refresh.evaluate((el) => el === document.activeElement))
  await page.keyboard.press('Tab')
  assert.ok(
    await page
      .locator('.oe-list button')
      .first()
      .evaluate((el) => el === document.activeElement),
  )
}

try {
  await routeEditors(page)
  await mount(page, 'diagrams')
  await checkWidth(1300, 6)
  await capture('library')
  await checkWidth(768, 3)
  await checkWidth(320, 2)
  await capture('small')
  await checkWidth(360, 2)
  await capture('phone')
  await button('Show more').click()
  assert.equal(await page.locator('.oe-templates button:visible').count(), 6)
  await button('Show less').click()
  await checkFilter()
  await checkRetry()
  await button('Flowchart').click()
  await page.locator('.od-sheet [data-item="b"]').waitFor()
  await capture('flowchart')
  assert.equal(await page.locator('.oe-identity').evaluate((el) => el.oneSpaceEditor?.kind), 'diagrams')
  assert.equal(await button('Save').getAttribute('aria-keyshortcuts'), 'Control+s Meta+s')
  await folderFixture(page)
  await page.keyboard.press('Control+s')
  const dialog = page.getByRole('dialog', { name: 'Save to Files' })
  await checkPicker(page, dialog, capture)
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await page.locator('.oe-identity').getByText('Saved', { exact: true }).waitFor()
  assert.equal(await page.locator('.oe-identity strong').textContent(), 'Budget.graphml')
  assert.match(await page.evaluate(() => window.saved.text()), /Review details/)
  assert.ok(await button('Save').isDisabled())
  await checkSharing(page, capture)
  await page.emulateMedia({ colorScheme: 'dark' })
  await mount(page, 'whiteboards')
  await checkWidth(320, 2)
  await capture('boards-phone')
  await checkWidth(1240, 5)
  await capture('boards')
  await button('New whiteboard').click()
  await page.locator('.oe-identity strong').waitFor()
  await button('Back to Whiteboards').click()
  await button('New whiteboard').waitFor()
  await mount(page, 'photoeditor')
  await checkWidth(360, 0)
  await capture('photos')
  await button('Try a sample image').click()
  await button('Save a copy').waitFor()
  assert.deepEqual(errors, [])
  console.log('Editor libraries, local filtering, responsive templates and document actions passed')
} finally {
  await page.close()
  await browser.close()
}
