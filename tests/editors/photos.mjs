// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { testWorkspace, button, waitFor } from './browser.mjs'
import { origin } from './session.mjs'

await testWorkspace(['guest'], async ({ guest }) => {
  const { page, capture } = guest
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  )
  await page.addInitScript(() =>
    localStorage.setItem('wp-pinned::guest', JSON.stringify(['photos', 'photoeditor', 'whiteboards'])),
  )
  // Use the example JPEGs in the disposable Nextcloud user's Photos directory.
  for (const embedded of [true, false]) {
    await page.goto(origin + (embedded ? '/apps/onespace/#/photos' : '/apps/photos/'))
    const photos = embedded ? page.frameLocator('[data-wp-pane="photos"]') : page
    const workspace = embedded ? page : page.frameLocator('[data-wp-pane="onespace"]')
    const thumbnail = photos.locator('.file__images img[alt$=".jpg" i]').first()
    await thumbnail.click()
    const viewer = photos.locator('#viewer')
    const slide = viewer.locator('.viewer__file--active img')
    const first = await slide.getAttribute('src')
    if (embedded) {
      await button(viewer, 'Next').click()
      await waitFor(async () => (await slide.getAttribute('src')) !== first, 'Next must change the active photo')
    }
    const filename = await slide.getAttribute('alt')
    const id = (await slide.getAttribute('src')).match(/\/preview\/(\d+)/)?.[1]
    assert.ok(id)
    await button(viewer, 'Edit').click()
    const editor = workspace.locator('.oe-window[data-kind="photoeditor"]:visible')
    await editor.locator('.oe-identity strong').getByText(filename, { exact: true }).waitFor()
    await editor.locator('canvas:visible').first().waitFor()
    assert.ok(page.url().endsWith('photoeditor/' + id), page.url())
    assert.equal(await viewer.locator('.viewer__image-editor').count(), 0)
    await capture(embedded ? 'photos-next' : 'photos-direct')
    if (embedded) {
      const active = page.locator('#wp-rail [data-app=photoeditor][aria-current]')
      for (const width of [1504, 1024, 721]) {
        await page.setViewportSize({ width, height: 820 })
        const gap = await active.evaluate((item) => {
          const marker = getComputedStyle(item, '::before')
          const label = item.querySelector('span').getBoundingClientRect()
          return label.top - item.getBoundingClientRect().top - parseFloat(marker.top) - parseFloat(marker.height)
        })
        assert.ok(gap >= 2, 'The active marker should end above the label at width ' + width)
        for (const app of ['photoeditor', 'whiteboards']) {
          const label = page.locator('#wp-rail [data-app=' + app + '] > span')
          assert.ok(await label.evaluate((el) => el.scrollWidth <= el.clientWidth), app + ' label at width ' + width)
        }
      }
      await page.setViewportSize({ width: 1504, height: 954 })
    }
    await page.locator('#wp-rail [data-app=photos]').click()
    await thumbnail.waitFor()
    await viewer.waitFor({ state: 'hidden' })
    console.log('Photos Edit opened the visible JPEG in OneSpace and returned to Photos', { embedded })
  }
})
