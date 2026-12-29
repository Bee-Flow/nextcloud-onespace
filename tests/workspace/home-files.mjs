// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function homeFiles(fixture) {
  const page = await fixture({ width: 320, dark: true })
  try {
    await page.evaluate(() => {
      const request = window.fetch
      window.fetch = async (path, options) => {
        if (!new URL(path, location.href).pathname.endsWith('/items/shared')) return request(path, options)
        const items = ['Plan 10.pdf', 'Plan 2.txt'].map((name, index) => ({
          id: index + 10,
          name,
          path: '/Studio/' + name,
          size: index ? 100 : 200,
          mtime: 1000000000 + index,
          etag: 'a',
          favorite: false,
        }))
        return Response.json({ items })
      }
    })
    const home = page.locator('#onespace-home')
    const button = (name) => home.getByRole('button', { name, exact: true })
    await button('Shared with me').click()
    await home.locator('.wp-col-name strong').first().waitFor()
    await button('Sort by Modified').press('ArrowDown')
    await button('Name').press('Enter')
    assert.deepEqual(await home.locator('.wp-col-name strong').allTextContents(), ['Plan 2.txt', 'Plan 10.pdf'])

    await button('Tiles').click()
    const names = home.locator('.wp-grid strong')
    assert.deepEqual(await names.allTextContents(), ['Plan 2.txt', 'Plan 10.pdf'])
    await button('Sort by Name').click()
    await button('Size').click()
    assert.deepEqual(await names.allTextContents(), ['Plan 10.pdf', 'Plan 2.txt'])
    await home.locator('.wp-grid').getByText(/200 B/).waitFor()
    await button('Sort ascending').click()
    assert.deepEqual(await names.allTextContents(), ['Plan 2.txt', 'Plan 10.pdf'])

    await home.getByRole('searchbox').fill('Plan')
    await button('File type').click()
    await button('Documents').click()
    assert.deepEqual(await names.allTextContents(), ['Plan 2.txt'])
    assert.ok(await home.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await button('Remove filter · Documents').press('Enter')
    assert.ok(await button('File type').evaluate((el) => document.activeElement === el))
    assert.equal(await home.getByRole('searchbox').inputValue(), 'Plan')
    assert.equal(await names.count(), 2)

    await page.setViewportSize({ width: 1440, height: 900 })
    await button('List').click()
    assert.equal(await home.locator('[aria-sort="ascending"]').textContent(), 'Size')
    assert.equal(await home.locator('.wp-sort').isVisible(), false)
    await button('New').click()
    await button('Folder').click()
    const dialog = home.getByRole('dialog', { name: 'New folder' })
    const name = dialog.getByRole('textbox', { name: 'Name' })
    await name.fill('Team/Design')
    await button('Create').click()
    await dialog.getByRole('alert').waitFor()
    assert.ok(await name.evaluate((el) => document.activeElement === el))
    assert.equal(await name.getAttribute('aria-invalid'), 'true')
    assert.equal(await name.getAttribute('aria-describedby'), await dialog.getByRole('alert').getAttribute('id'))
    await name.fill('Design')
    assert.equal(await name.getAttribute('aria-invalid'), null)
    assert.equal(await dialog.getByRole('alert').count(), 0)
    await name.press('Escape')
    await pagination(page, home, button)
    await appearance(page, home)
    assert.deepEqual(await page.evaluate(() => mock.writes), [])
  } finally {
    await page.close()
  }
}

async function pagination(page, home, button) {
  await page.evaluate(() => {
    const request = window.fetch
    let failed = false
    window.fetch = async (path, options) => {
      if (!new URL(path, location.href).pathname.endsWith('/items/favorites')) return request(path, options)
      if (!failed) {
        failed = true
        return new Response('', { status: 503 })
      }
      const items = Array.from({ length: 22 }, (_, i) => ({
        id: 100 + i,
        name: `Plan ${i}.txt`,
        path: `/Studio/Plan ${i}.txt`,
        mtime: 1000000000 - i,
        size: 1024,
        etag: 'a',
        favorite: true,
      }))
      return Response.json({ items })
    }
  })
  const field = home.getByRole('searchbox')
  await button('Favorites').click()
  await button('Try again').press('Enter')
  assert.ok(await button('Favorites').evaluate((el) => el === document.activeElement))
  await button('Show more').press('Enter')
  assert.equal(await home.locator('.wp-col-name > a:focus').getAttribute('href'), '/f/120')
  await page.setViewportSize({ width: 320, height: 820 })
  await field.fill('No matches')
  await button('Clear filters').press('Enter')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.equal(await field.inputValue(), '')
  await button('Tiles').click()
  await button('Show more').press('Enter')
  assert.equal(await home.locator('.wp-grid .wp-card > a:focus').getAttribute('href'), '/f/120')
}

async function appearance(page, home) {
  await page.setViewportSize({ width: 320, height: 480 })
  await home.locator('.wp-mobile-settings').click()
  const dialog = home.getByRole('dialog', { name: 'Appearance' })
  const bar = dialog.getByRole('group', { name: 'App bar' })
  const enabled = bar.getByRole('checkbox', { name: 'Use OneSpace in other apps' })
  const preload = bar.getByRole('checkbox', { name: 'Preload frequently used apps' })
  await preload.check()
  await enabled.uncheck()
  assert.ok(await preload.isDisabled())
  await enabled.check()
  assert.ok(await preload.isChecked())
  assert.ok(await preload.isEnabled())
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await home.locator('.wp-mobile-settings').click()
  assert.equal(await preload.isChecked(), false)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => mock.settings), undefined)
}
