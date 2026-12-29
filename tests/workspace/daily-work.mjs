// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

import { calendars } from './mock-calendars.mjs'

async function linkedDraft(page) {
  const search = page.locator('.wp-file-search input')
  await page.keyboard.press('/')
  assert.ok(await search.evaluate((el) => el === document.activeElement))
  await search.fill('MISSING')
  await page.getByText('No matches in this list.').waitFor()
  await search.press('Escape')
  const preview = page.locator('.wp-resume .wp-card').first()
  const trigger = preview.locator('.wp-file-options')
  await trigger.press('ArrowDown')
  const menu = preview.locator('.wp-popover:popover-open')
  await menu.waitFor()
  const box = await menu.boundingBox()
  assert.ok(box.x > 8 && box.y > 8 && box.x + box.width <= 1440, 'Preview menu stays next to the file')
  assert.ok(
    await menu
      .locator('a')
      .first()
      .evaluate((el) => el === document.activeElement),
  )
  await menu.getByRole('button', { name: 'Create task' }).click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  const title = editor.locator('[data-wt-field=title]')
  assert.equal(await title.inputValue(), 'Roadmap.txt')
  assert.equal(await editor.locator('.wt-file-link a').getAttribute('href'), 'https://onespace.invalid/f/1')
  assert.ok(!page.url().includes('Roadmap'))
  await editor.locator('.wt-file-link button').click()
  assert.equal(await editor.locator('.wt-file-link a').count(), 0)
  page.once('dialog', (dialog) => dialog.accept())
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => mock.writes), [])
  await page.evaluate(() => navigate('home'))
  await search.waitFor()
}

async function agenda(page, day) {
  const dates = day.locator('.wp-days button')
  assert.equal(await dates.count(), 7)
  const meeting = day.locator('.wp-meeting')
  await meeting.filter({ hasText: 'Planning session' }).waitFor()
  const url = '/apps/onespace/calendar#/agenda/dag/2026-03-29'
  assert.equal(await day.locator('.wp-day-label > a').getAttribute('href'), url)
  assert.ok((await meeting.first().getAttribute('href')).startsWith(url + '/'))
  assert.equal(await day.locator('.wp-now').count(), 1)
  assert.equal(await page.evaluate(() => mock.discovery), 1)
  await day.getByText('Review final deck').waitFor()
  assert.equal(await day.locator('.wp-days [tabindex="0"]').count(), 1)
  await dates.first().press('ArrowRight')
  await page.waitForFunction(() => !!dayFixture.release)
  assert.equal(await dates.nth(1).getAttribute('aria-checked'), 'true')
  await page.keyboard.press('ArrowRight')
  assert.ok(await dates.nth(2).evaluate((el) => document.activeElement === el))
  await meeting.filter({ hasText: 'Team demo' }).waitFor()
  assert.ok(await page.evaluate(() => dayFixture.pending.aborted))
  await page.evaluate(() => dayFixture.release())
  await page.waitForFunction(() => document.querySelector('.wp-day-schedule')?.ariaBusy === 'false')
  assert.equal(await meeting.count(), 1)
  assert.ok((await meeting.innerText()).includes('Team demo'))
  assert.equal(await page.evaluate(() => dayFixture.tasks), 1)
  assert.equal(await day.locator('.wp-day-task').count(), 0)
  await day.locator('.wp-day-add').click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=due]').inputValue(), '2026-03-31')
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  await page.evaluate(() => navigate('home'))
  await day.getByRole('button', { name: 'Create follow-up task for Team demo' }).click()
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), 'Follow up on Team demo')
  assert.equal(await editor.locator('[data-wt-field=due]').inputValue(), '2026-03-31')
  assert.equal(await editor.locator('[data-wt-field=description]').inputValue(), '')
  assert.ok(!page.url().includes('Team'))
  page.once('dialog', (dialog) => dialog.accept())
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => dayFixture.writes), [])
  await page.evaluate(() => navigate('home'))
  await dates.nth(2).press('Home')
  assert.equal(await dates.first().getAttribute('aria-checked'), 'true')
  await day.getByText('Check budget').waitFor()
}

async function editing(page, day) {
  const check = day.locator('.wp-day-check')
  const undo = day.locator('.wp-day-feedback').getByRole('button', { name: 'Undo' })
  await check.click()
  await undo.waitFor()
  assert.equal(await check.count(), 0)
  // Undo must remain after the ordinary success notification timeout.
  await page.waitForTimeout(5400)
  assert.ok(await undo.isVisible())
  await undo.click()
  await check.waitFor()
  await day.locator('.wp-day-feedback').getByRole('button', { name: 'Close', exact: true }).click()
  assert.equal(await undo.count(), 0)
  assert.deepEqual(await page.evaluate(() => dayFixture.writes), ['"1"', '"2"'])
  const url = 'https://onespace.invalid/f/44'
  const link = day.getByRole('link', { name: 'Open in Files · Check budget' })
  assert.equal(await link.getAttribute('href'), url)
  assert.equal(await link.getAttribute('rel'), 'noopener noreferrer')
  await day.getByText('Check budget').click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), 'Check budget')
  assert.equal(await page.locator('.wt-row .wt-file-shortcut').getAttribute('href'), url)
  assert.equal(await editor.locator('.wt-file-link a').getAttribute('href'), url)
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  await page.evaluate(() => navigate('home'))
  await page.waitForFunction(() => document.querySelector('.wp-day-tasks')?.ariaBusy === 'false')
  await page.evaluate(() => {
    dayFixture.revision++
  })
  await check.click()
  await day.locator('.wp-day-error').waitFor()
  assert.equal(await check.count(), 1)
  assert.equal(await undo.count(), 0)
  assert.equal(await page.evaluate(() => dayFixture.done), false)
}

async function permissions(page, day) {
  const refresh = day.locator('.wp-day-top button').first()
  await page.evaluate(() => {
    dayFixture.readable = false
  })
  await refresh.click()
  await day.getByText('Some events could not be loaded.', { exact: false }).waitFor()
  await day.getByText('Check budget').waitFor()
  assert.equal(await day.locator('.wp-meeting').count(), 0)
  await page.evaluate(() => {
    dayFixture.readable = true
  })
  await day.locator('.wp-day-schedule').getByRole('button', { name: 'Try again' }).click()
  await day.getByText('Planning session').waitFor()
  const count = await page.evaluate(() => {
    dayFixture.enabled = false
    return dayFixture.count
  })
  await refresh.click()
  await day.getByText('No events scheduled.').waitFor()
  assert.equal(await page.evaluate(() => dayFixture.count), count)
  await page.evaluate(() => {
    dayFixture.secondary = 200
  })
  await refresh.click()
  const inventory = day.getByText('Check inventory')
  await inventory.waitFor()
  assert.equal(await day.locator('.wp-day-task .wt-file-shortcut').count(), 1)
  await page.evaluate(() => {
    dayFixture.secondary = 503
  })
  await refresh.click()
  await day.getByText('Could not refresh Production.', { exact: false }).waitFor()
  await day.getByText('Check budget').waitFor()
  await day.getByText('Review final deck').waitFor()
  assert.equal(await inventory.count(), 0)
  await page.evaluate(() => {
    dayFixture.secondary = 200
  })
  await day.locator('.wp-day-tasks').getByRole('button', { name: 'Try again' }).click()
  await inventory.waitFor()
  await page.evaluate(() => {
    dayFixture.access = false
  })
  await refresh.click()
  await day.locator('.wp-day-tasks .wp-day-info button').waitFor()
  assert.equal(await day.getByText('Check budget').count(), 0)
  await day.getByText('Review final deck').waitFor()
  await day.getByRole('button', { name: 'Close My day' }).click()
  assert.ok(await page.locator('.wp-day-toggle').evaluate((el) => document.activeElement === el))
}

async function completionFocus(page, day) {
  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 320, height: 820 })
  await page.evaluate(() => navigate('tasks'))
  const tasks = page.locator('#wp-tasks')
  const complete = tasks.getByRole('button', { name: 'Complete Check budget' })
  const undo = tasks.locator('.wt-notice').getByRole('button', { name: 'Undo' })
  await complete.waitFor()
  const row = complete.locator('..')
  const targets = await row.locator('.wt-check, .wt-file-shortcut, .wt-star').evaluateAll((buttons) =>
    buttons.map((button) => {
      const { width, height } = button.getBoundingClientRect()
      return { width, height }
    }),
  )
  assert.equal(targets.length, 3)
  assert.ok(targets.every(({ width, height }) => width >= 44 && height >= 44))
  assert.ok(await row.evaluate((el) => el.scrollWidth === el.clientWidth))
  await complete.press('Enter')
  await complete.waitFor({ state: 'detached' })
  await undo.waitFor()
  const next = tasks.locator('.wt-open').filter({ hasText: 'Review final deck' })
  assert.ok(await next.evaluate((el) => document.activeElement === el))
  await undo.click()
  await complete.waitFor()

  await page.evaluate(() => (location.hash = '/planner/tasks/list/personal'))
  await tasks.getByRole('heading', { name: 'Project', level: 2 }).waitFor()
  await complete.press('Enter')
  await complete.waitFor({ state: 'detached' })
  await undo.waitFor()
  const search = tasks.getByRole('searchbox', { name: 'Search tasks' })
  assert.ok(await search.evaluate((el) => document.activeElement === el))
  await undo.click()
  await complete.waitFor()
  await page.setViewportSize(viewport)
  await page.evaluate(() => navigate('home'))
  await day.getByText('Check budget').waitFor()
}

// The spring clock change deliberately produces a 23-hour first day.
export async function dailyWork(fixture) {
  const page = await fixture({ width: 1440, time: '2026-03-29T10:20:00Z', davOnly: true })
  try {
    assert.equal(await page.evaluate(() => mock.discovery), 0)
    await page.evaluate(calendars)
    await page.locator('.wp-day-toggle').click()
    const day = page.locator('#wp-day')
    await agenda(page, day)
    await editing(page, day)
    await completionFocus(page, day)
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await page.waitForFunction(
        () =>
          document.getElementById('onespace-home').scrollWidth <= document.getElementById('onespace-home').clientWidth,
      )
    }
    await permissions(page, day)
    await page.evaluate(() => {
      dayFixture.access = true
    })
    await linkedDraft(page)
  } finally {
    await page.close()
  }
}
