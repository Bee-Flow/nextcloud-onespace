// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function launcherControls(fixture) {
  const page = await fixture({ width: 1220 })
  const menu = page.locator('#wp-launcher')
  const search = menu.getByRole('searchbox')
  const rail = page.locator('#wp-rail')
  const focused = () =>
    page.evaluate(() => {
      const { pin, app } = document.activeElement.dataset
      return pin ? 'pin-' + pin : app
    })
  try {
    await rail.locator('[data-app=home]').press('ArrowDown')
    assert.equal(await focused(), 'files')
    await rail.locator('.wp-all').press('Enter')
    assert.ok(await search.evaluate((el) => el === document.activeElement))
    await search.press('ArrowDown')
    assert.equal(await focused(), 'home')
    await page.keyboard.press('ArrowRight')
    assert.equal(await focused(), 'files')
    await page.keyboard.press('Tab')
    assert.equal(await focused(), 'pin-files')
    await page.keyboard.press('Space')
    assert.equal(await focused(), 'pin-files')
    assert.equal(await menu.locator('[data-pin=files]').getAttribute('aria-pressed'), 'false')
    await page.keyboard.press('ArrowDown')
    assert.equal(await focused(), 'pin-planner')
    await search.fill('nowhere')
    assert.equal(await menu.getByRole('status').innerText(), '0 matches')
    await menu.locator('.wp-show-all').click()
    assert.equal(await search.inputValue(), '')
    assert.ok(await search.evaluate((el) => el === document.activeElement))

    for (const [width, height] of [
      [320, 480],
      [620, 320],
    ]) {
      await page.setViewportSize({ width, height })
      assert.ok(
        await menu.evaluate((el) => {
          const grid = el.querySelector('.wp-choices')
          return (
            el.scrollWidth <= el.clientWidth &&
            el.scrollHeight <= el.clientHeight &&
            el.getBoundingClientRect().bottom <= innerHeight &&
            grid.clientHeight >= 56 &&
            grid.scrollWidth <= grid.clientWidth
          )
        }),
        'Usable launcher at ' + width + '×' + height,
      )
    }
    await page.keyboard.press('Escape')
    await menu.waitFor({ state: 'hidden' })
    await rail.locator('[data-app=home]').press('ArrowRight')
    assert.equal(await focused(), 'calendar')
    await bookingShortcut(page)
    await narrowQuickAccess(page)
  } finally {
    await page.close()
  }
}

async function bookingShortcut(page) {
  const rail = page.locator('#wp-rail')
  const open = rail.locator('.wp-all')
  const menu = page.locator('#wp-launcher')
  const search = menu.getByRole('searchbox')
  await rail.locator('[data-app=planner]').press('Enter')
  await page.locator('#wp-planner').waitFor()
  await open.press('Enter')
  await search.fill('Planner My tasks')
  // The Planner pin is active, but the user is still on the board.
  assert.equal(await rail.locator('[data-app=planner]').getAttribute('aria-current'), 'page')
  assert.equal(await menu.locator('[data-view=tasks]').getAttribute('aria-current'), null)

  await search.fill('bookings')
  const result = menu.getByRole('link', { name: /Booking links/ })
  assert.equal(await result.getAttribute('href'), '/apps/onespace/#/calendar/bookings')
  assert.equal(await menu.locator('[data-pin=calendar]').count(), 1)
  await search.press('Enter')
  await page.locator('#wp-bookings .bk-detail').waitFor()
  assert.equal(await rail.locator('[data-app=calendar]').getAttribute('aria-current'), 'page')
  await open.press('Enter')
  await search.fill('boekingen')
  assert.equal(await result.getAttribute('aria-current'), 'page')
  await search.press('Escape')
}

// During a responsive switch the native desktop input can still be mounted.
// Quick access belongs to the field that actually received focus.
async function narrowQuickAccess(page) {
  await page.setViewportSize({ width: 320, height: 480 })
  await page.evaluate(() => {
    const header = document.querySelector('#header .header-end')
    const desktop = document.createElement('input')
    desktop.className = 'unified-search-input__input'
    const mobile = document.createElement('div')
    mobile.className = 'unified-search-modal__header'
    mobile.style.cssText = 'position:fixed;inset:0 auto auto 8px;width:calc(100vw - 16px)'
    const search = document.createElement('div')
    search.className = 'unified-search-modal__mobile-input'
    search.append(document.createElement('input'))
    mobile.append(search)
    header.append(desktop, mobile)
  })
  const field = page.locator('#header .unified-search-modal__mobile-input input')
  const quick = page.locator('#header .unified-search-modal__header .wp-quick')
  await field.focus()
  await quick.waitFor()
  const items = quick.locator('.wp-quick-item:visible')
  assert.equal(await items.count(), 5)
  assert.ok(
    await quick.evaluate(
      (panel) =>
        panel.scrollWidth <= panel.clientWidth &&
        [...panel.querySelectorAll('button,button span')].every((el) => el.scrollWidth <= el.clientWidth),
    ),
  )
  for (const index of [0, 2, 4]) {
    await page.keyboard.press('ArrowDown')
    assert.ok(await items.nth(index).evaluate((el) => el === document.activeElement))
  }
  await page.keyboard.press('ArrowDown')
  assert.ok(
    await quick.getByRole('button', { name: 'Board', exact: true }).evaluate((el) => el === document.activeElement),
  )
  await page.keyboard.press('ArrowUp')
  assert.ok(await items.last().evaluate((el) => el === document.activeElement))
  await page.keyboard.press('Escape')
  await quick.waitFor({ state: 'hidden' })
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  await page.keyboard.press('ArrowDown')
  assert.ok(await items.first().evaluate((el) => el === document.activeElement))
  await page.keyboard.press('ArrowUp')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.ok(await quick.isVisible())
  await field.fill('project')
  await quick.waitFor({ state: 'hidden' })
  await page.keyboard.press('ArrowDown')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.equal(await quick.isVisible(), false)
}

export async function mailBadge(fixture) {
  const page = await fixture({ width: 320, sample: true, pins: [] })
  const menu = page.locator('#wp-launcher')
  const mail = menu.locator('a[data-app=mail]')
  const badge = () => mail.evaluate((el) => getComputedStyle(el, '::after').content)
  try {
    // A background Mail pane can report unread messages while Home is active.
    const pane = await page.evaluateHandle(() => {
      const frame = document.createElement('iframe')
      frame.inert = true
      frame.dataset.wpPane = 'beeflow_mail'
      document.querySelector('#wp-stage').append(frame)
      return frame
    })
    const update = (count) => pane.evaluate((frame, value) => window.oneSpaceHost.mail(frame, 'mail', value), count)
    await update('99+')
    assert.equal(await page.locator('#wp-rail [data-app=mail]').count(), 0)
    await page.locator('#wp-rail .wp-all').press('Enter')
    assert.equal(await mail.getAttribute('aria-label'), 'Mail, 99+ unread')
    assert.notEqual(await badge(), 'none')
    await menu.getByRole('searchbox').fill('mail')
    assert.equal(await mail.getAttribute('data-count'), '99+')
    assert.ok(await mail.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await menu.locator('[data-pin=mail]').click()
    const pinned = page.locator('#wp-rail [data-app=mail]')
    for (const dir of ['ltr', 'rtl']) {
      await page.evaluate((value) => (document.documentElement.dir = value), dir)
      const badgeStyle = await pinned.evaluate((el) => {
        const style = getComputedStyle(el, '::after')
        return { direction: style.direction, left: parseFloat(style.left), right: parseFloat(style.right) }
      })
      assert.equal(badgeStyle.direction, 'ltr', 'Keep 99+ in reading order')
      assert.equal(badgeStyle.left < badgeStyle.right, dir === 'rtl', 'Badge follows the end of the pin')
    }
    await update('')
    assert.equal(await badge(), 'none')
    assert.equal(await mail.getAttribute('aria-label'), null)
    assert.equal(await pinned.getAttribute('data-count'), null)
  } finally {
    await page.close()
  }
}

export async function switchNotices(fixture) {
  const page = await fixture({ width: 320, sample: true })
  const open = page.locator('#wp-rail .wp-all')
  const notice = page.locator('#wp-wait')
  const link = notice.getByRole('link', { name: 'Open separately' })
  const failed = { contentType: 'text/html', body: '<!doctype html><body>Unavailable</body>' }
  const response = Promise.withResolvers()
  const launch = async () => {
    await open.press('Enter')
    await page.locator('#wp-launcher [data-app=reports]').press('Enter')
  }
  try {
    await page.route('**/apps/reports/', async (route) => {
      await response.promise
      await route.fulfill(failed)
    })
    await launch()
    await notice.getByRole('button', { name: 'Cancel' }).waitFor()
    assert.equal(await link.getAttribute('href'), '/apps/reports/')
    await link.press('Escape')
    await notice.waitFor({ state: 'hidden' })
    assert.ok(await open.evaluate((el) => el === document.activeElement))
    response.resolve()
    await page.locator('iframe[data-wp-pane=reports]').waitFor({ state: 'detached' })
    assert.equal(await notice.isVisible(), false)

    await launch()
    const close = notice.getByRole('button', { name: 'Close' })
    await close.waitFor()
    for (const [width, dock] of [
      [320, false],
      [780, true],
      [1200, false],
    ]) {
      await page.setViewportSize({ width, height: 480 })
      await page.evaluate((value) => document.body.classList.toggle('wp-assistant-docked', value), dock)
      assert.ok(
        await notice.evaluate((el) => {
          const bounds = document.querySelector('#content').getBoundingClientRect()
          const box = el.getBoundingClientRect()
          return (
            box.left >= bounds.left &&
            box.right <= bounds.right &&
            box.bottom <= bounds.bottom &&
            el.scrollWidth <= el.clientWidth &&
            [...el.querySelectorAll('a,button')].every((item) => item.offsetHeight >= 44)
          )
        }),
        'Switch notice fits the workspace at ' + width,
      )
    }
    await close.press('Enter')
    await notice.waitFor({ state: 'hidden' })
    assert.ok(await open.evaluate((el) => el === document.activeElement))
  } finally {
    response.resolve()
    await page.close()
  }
}
