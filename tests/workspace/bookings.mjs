// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { bookingInvitation } from './booking-invitation.mjs'

export async function mobileBookings(page, { width, dark }) {
  const focused = (selector) => page.evaluate((sel) => document.activeElement.matches(sel), selector)
  await page.clock.setFixedTime(new Date('2026-12-08T10:00:00Z'))
  await page.evaluate(() => {
    mock.revoked = false
    navigate('bookings')
  })
  await page.locator('.bk-detail').waitFor()
  await page.setViewportSize({ width: 320, height: 820 })

  await bookingListNavigation(page)
  await bookingInvitation(page)
  await keyboardCalendar(page, focused)
  await page.setViewportSize({ width, height: 820 })
  await refreshAccess(page)
  await bookingEditor(page, focused, dark)
  await revokeBooking(page)
  if (width === 320) await bookingDirection(page)
}

async function bookingListNavigation(page) {
  const bookingList = page.locator('.bk-list')
  const bookingSearch = bookingList.getByRole('searchbox')
  assert.ok(await bookingList.getByRole('heading').isVisible())
  await bookingSearch.fill('roadmap')
  assert.match(await bookingList.getByRole('status').innerText(), /^1\s.+\s6$/)
  assert.equal(await bookingList.getByRole('button').count(), 1)
  await bookingSearch.fill('unmatched')
  assert.match(await bookingList.getByRole('status').innerText(), /^0\s.+\s6$/)
  await bookingSearch.clear()
  const openBooking = (path) =>
    page.evaluate(
      (path) =>
        window.dispatchEvent(
          new CustomEvent('wp:navigate', {
            cancelable: true,
            detail: { app: 'bookings', path },
          }),
        ),
      path,
    )
  await openBooking('24')
  const activeBooking = bookingList.locator('[aria-current=true]')
  await activeBooking.getByText('Planning and roadmap review').waitFor()
  assert.ok(
    await activeBooking.evaluate((entry) => {
      const list = entry.parentElement
      return (
        list.scrollTop > 0 &&
        list.scrollWidth <= list.clientWidth &&
        entry.getBoundingClientRect().bottom <= list.getBoundingClientRect().bottom + 1
      )
    }),
  )
  await openBooking('1')
  await activeBooking.getByText('Kennismaking').waitFor()
}

async function keyboardCalendar(page, focused) {
  const days = page.locator('.bk-grid')
  const chosen = days.locator('[aria-pressed=true]')
  await chosen.waitFor()
  assert.equal(await chosen.getAttribute('data-date'), '2026-12-14')
  assert.equal(await days.locator('button[tabindex="0"]').count(), 1)
  const slotCalls = await page.evaluate(() => mock.slotDates.length)
  await chosen.focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await focused('.bk-grid [data-date="2026-12-21"]'))
  await page.keyboard.press('ArrowDown')
  assert.ok(await focused('.bk-grid [data-date="2026-12-28"]'))
  await page.keyboard.press('Home')
  assert.ok(await focused('.bk-grid [data-date="2026-12-14"]'))
  await page.keyboard.press('End')
  assert.ok(await focused('.bk-grid [data-date="2026-12-28"]'))
  assert.equal(await chosen.getAttribute('data-date'), '2026-12-14')
  assert.equal(await page.evaluate(() => mock.slotDates.length), slotCalls)
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => mock.slotDates.at(-1) === '2026-12-28')
  assert.equal(await chosen.getAttribute('data-date'), '2026-12-28')
  const monthControls = page.locator('.bk-month-bar .bk-inline button')
  await monthControls.last().press('Enter')
  await chosen.and(days.locator('[data-date="2027-01-04"]')).waitFor()
  await monthControls.first().press('Enter')
  await page.waitForFunction(() => document.activeElement.matches('.bk-grid [data-date="2026-12-14"]'))
}

async function refreshAccess(page) {
  const refresh = page.locator('.bk-heading .bk-icon')
  await page.evaluate(() => {
    mock.revoked = true
  })
  await refresh.click()
  await page.locator('.bk-alert').waitFor()
  assert.equal(await page.locator('.bk-detail').count(), 0)
  assert.equal(await page.locator('.bk-heading .bk-primary').isDisabled(), true)
  await page.evaluate(() => {
    mock.revoked = false
  })
  await refresh.click()
  await page.locator('.bk-detail').waitFor()
}

async function bookingEditor(page, focused, dark) {
  const bookingName = page.locator('.bk-fields input[type=text]').first()
  await discardDraft(page, bookingName)
  const alert = page.locator('.bk-editor-body .bk-alert')
  await validateBooking(page, bookingName, alert, focused)
  await editAvailability(page, focused, dark)
  await retrySaving(page, alert, focused)
}

async function discardDraft(page, bookingName) {
  await page.locator('.bk-heading .bk-primary').click()
  await bookingName.waitFor()
  await page.locator('.bk-edit .bk-heading .bk-icon').click()
  await page.locator('.bk-detail').waitFor()
  const requestNew = async () => {
    await page.evaluate(() => navigate('home'))
    await bookingName.waitFor({ state: 'hidden' })
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent('wp:navigate', { cancelable: true, detail: { app: 'bookings', path: 'nieuw' } }),
      ),
    )
  }
  await page.locator('.bk-detail .bk-actions > button:nth-child(2)').first().click()
  await bookingName.fill('Unsaved draft')
  await requestNew()
  const discard = page.locator('.bk-edit dialog[open]')
  await discard.waitFor()
  await page.keyboard.press('Escape')
  await discard.waitFor({ state: 'hidden' })
  assert.equal(await bookingName.inputValue(), 'Unsaved draft')
  assert.equal(new URL(page.url()).hash, '#/calendar/bookings/1')
  await requestNew()
  await discard.locator('.bk-delete').click()
  await page.waitForFunction(() => document.querySelector('.bk-fields input[type=text]')?.value === '')
  assert.equal(new URL(page.url()).hash, '#/calendar/bookings/nieuw')
}

async function validateBooking(page, bookingName, alert, focused) {
  await page.locator('.bk-steps button').last().click()
  await alert.waitFor()
  assert.ok(await focused('.bk-editor-body .bk-alert'))
  assert.equal(await page.locator('.bk-steps button').first().getAttribute('aria-current'), 'step')
  await page.keyboard.press('Tab')
  assert.ok(await focused('.bk-fields input[type=text]'))
  await bookingName.fill('Kennismaking')
  await alert.waitFor({ state: 'hidden' })
  await page.setViewportSize({ width: 320, height: 820 })
  await page.locator('.bk-footer .bk-primary').click()
  // At 320 px whole words should fit without orphaning their last letter.
  const steps = page.locator('.bk-steps')
  await steps.locator('button:nth-child(2)[aria-current=step]').waitFor()
  assert.ok(
    await steps.evaluate(
      (nav) =>
        nav.scrollWidth <= nav.clientWidth &&
        [...nav.children].slice(0, 2).every((button) => {
          const text = document.createRange()
          text.selectNodeContents(button.lastChild)
          return text.getClientRects().length === 1
        }),
    ),
  )
  assert.ok(await focused('.bk-step-heading'))
  assert.equal(
    await page.locator('.bk-step-heading').innerText(),
    await steps.locator('[aria-current=step] span').last().innerText(),
  )
  assert.equal(await page.locator('.bk-aside h3').innerText(), 'Kennismaking')
  assert.ok(await page.locator('.bk-aside h3').isVisible())
}

async function editAvailability(page, focused, dark) {
  const day = page.locator('.bk-window').first()
  if (dark)
    assert.equal(
      await day
        .locator('input[type=time]')
        .first()
        .evaluate((el) => getComputedStyle(el).colorScheme),
      'dark',
    )
  await day.locator('.bk-range button').press('Enter')
  assert.ok(await focused('.bk-range:nth-child(2) input:first-child'))
  await day.locator('.bk-range').last().locator('button').first().press('Enter')
  assert.ok(await focused('.bk-range:only-child input:first-child'))
  await day.locator('.bk-range input[type=time]').first().fill('10:00')
  const enabled = day.getByRole('checkbox')
  await enabled.uncheck()
  await page.locator('.bk-footer .bk-primary').click()
  assert.ok(await focused('.bk-step-heading'))
  assert.ok(await page.locator('.bk-editor-group select[required]').isVisible())
  await page.locator('.bk-footer button').first().click()
  assert.equal(await enabled.isChecked(), false)
  await enabled.check()
  assert.equal(await day.locator('.bk-range input[type=time]').first().inputValue(), '10:00')
  assert.deepEqual(await page.evaluate(() => mock.writes), [])
  await page.locator('.bk-footer .bk-primary').click()
}

async function retrySaving(page, alert, focused) {
  await page.evaluate(() => {
    mock.rejectBooking = true
  })
  await page.locator('.bk-footer .bk-primary').click()
  await alert.waitFor()
  assert.ok(await focused('.bk-editor-body .bk-alert'))
  await page.evaluate(() => {
    mock.rejectBooking = false
  })
  await page.locator('.bk-footer .bk-primary').click()
  await page.locator('.bk-detail').waitFor()
  assert.equal(new URL(page.url()).hash, '#/calendar/bookings/2')
}

async function revokeBooking(page) {
  const detail = page.locator('.bk-detail')
  const list = page.locator('.bk-list')
  const dialog = page.locator('#wp-bookings dialog')
  const openConfirmation = async () => {
    await detail.locator('[popovertarget]').press('Enter')
    await detail.locator('.wp-popover:popover-open button').last().click()
    await dialog.waitFor()
  }

  await list.getByRole('button', { name: /Design review/ }).click()
  await list.getByRole('button', { name: /Planning and roadmap review/ }).click()
  await openConfirmation()
  assert.match(await dialog.locator('strong').innerText(), /Planning and roadmap review/)

  await page.evaluate(() => history.back())
  await detail.getByRole('heading', { name: 'Design review' }).waitFor()
  await dialog.waitFor({ state: 'hidden' })
  assert.deepEqual(await page.evaluate(() => mock.bookingRevocations), [])

  await openConfirmation()
  assert.match(await dialog.locator('strong').innerText(), /Design review/)
  await page.evaluate(() => {
    mock.rejectRevoke = true
  })
  const confirm = dialog.locator('.bk-delete')
  await confirm.press('Enter')
  const error = dialog.getByRole('alert')
  await error.waitFor()
  assert.ok(await error.evaluate((element) => document.activeElement === element))

  await page.evaluate(() => {
    mock.rejectRevoke = false
    mock.delayRevoke = true
  })
  await confirm.press('Enter')
  await page.waitForFunction(() => typeof mock.finishRevoke === 'function')
  await page.evaluate(() => history.forward())
  await detail.getByRole('heading', { name: 'Planning and roadmap review' }).waitFor()
  await dialog.waitFor({ state: 'hidden' })
  await page.evaluate(() => mock.finishRevoke())
  await list.getByRole('button', { name: /Design review/ }).waitFor({ state: 'detached' })
  assert.match(await detail.locator('h2').innerText(), /Planning and roadmap review/)
  assert.equal(new URL(page.url()).hash, '#/calendar/bookings/24')
  assert.deepEqual(await page.evaluate(() => mock.bookingRevocations), [20, 20])
}

async function bookingDirection(page) {
  const monthArrows = page.locator('.bk-month .bk-icon svg')
  const selection = page.locator('.bk-entry[aria-current=true]')
  const direction = await page.evaluate(() => document.documentElement.dir)
  try {
    for (const dir of ['ltr', 'rtl']) {
      await page.evaluate((dir) => {
        document.documentElement.dir = dir
      }, dir)
      const expectedScale = dir === 'rtl' ? '-1 1' : 'none'
      assert.deepEqual(await monthArrows.evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).scale)), [
        expectedScale,
        expectedScale,
      ])
      const edge = await selection.evaluate((entry, dir) => {
        const stripe = getComputedStyle(entry, '::before')
        return dir === 'rtl' ? stripe.right : stripe.left
      }, dir)
      assert.equal(edge, '0px')
    }

    await page.locator('.bk-calendar .bk-primary').click()
    const arrows = page.locator('.bk-edit :is(.lucide-arrow-left,.lucide-arrow-right)')
    await arrows.first().waitFor()
    assert.deepEqual(await arrows.evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).scale)), [
      '-1 1',
      '-1 1',
    ])
    await page.locator('.bk-edit .bk-heading .bk-icon').click()
  } finally {
    await page.evaluate((dir) => {
      document.documentElement.dir = dir
    }, direction)
  }
}
