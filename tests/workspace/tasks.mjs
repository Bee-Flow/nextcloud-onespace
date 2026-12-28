// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function mobileTasks(page, { lang, width, dark }) {
  await page.evaluate(() => {
    mock.showTaskDeadline = true
    navigate('tasks')
  })
  const main = page.locator('#wp-tasks')
  await main.locator('.wt-row').waitFor()
  const focused = (selector) => page.evaluate((sel) => document.activeElement.matches(sel), selector)

  await taskMenu(page, main, focused, width)
  await taskList(main)
  await draftValidation(page, main, focused, dark)
  await revokedDraft(page, main, focused, lang)
}

async function taskMenu(page, main, focused, width) {
  const menu = main.locator('.wt-heading .wt-mobile')
  await menu.press('Enter')
  assert.equal(await menu.getAttribute('aria-expanded'), 'true')
  assert.ok(await focused('.wt-sidebar button'))
  assert.equal(await main.locator('.wt-surface').evaluate((el) => el.inert), true)
  await page.keyboard.press('Tab')
  assert.ok(await focused('.wt-sidebar button'))
  await page.keyboard.press('Escape')
  assert.ok(await focused('.wt-heading .wt-mobile'))
  assert.equal(await menu.getAttribute('aria-expanded'), 'false')
  await menu.click()
  await page.setViewportSize({ width: 1150, height: 820 })
  await page.waitForFunction(() => !document.querySelector('.wt-surface').inert)
  await page.setViewportSize({ width: 1280, height: 820 })
  await page.evaluate(() => document.body.classList.add('wp-assistant-docked'))
  await menu.press('Enter')
  assert.ok(await focused('.wt-sidebar button'))
  await page.evaluate(() => document.body.classList.remove('wp-assistant-docked'))
  await page.waitForFunction(() => !document.querySelector('.wt-surface').inert)

  // The drawer can open and its dock disappear between two paint cycles.
  // Start from desktop, where the menu toggle has no layout box.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const wasOpen = await page.evaluate(async () => {
    document.body.classList.add('wp-assistant-docked')
    document.querySelector('.wt-heading .wt-mobile').click()
    await Promise.resolve()
    const open = document.querySelector('.wt-surface').inert
    document.body.classList.remove('wp-assistant-docked')
    return open
  })
  assert.equal(wasOpen, true)
  await page.waitForFunction(() => !document.querySelector('.wt-surface').inert)
  await page.setViewportSize({ width, height: 820 })
  await main.locator('.wt-sidebar').waitFor({ state: 'hidden' })
}

async function taskList(main) {
  const deadline = main.locator('.wt-row .wt-deadline.wt-overdue')
  await deadline.waitFor()
  assert.ok(
    await deadline.evaluate((date) => {
      const row = date.closest('.wt-row')
      const content = row.querySelector('.wt-content')
      return (
        date.getBoundingClientRect().top >= content.getBoundingClientRect().bottom &&
        date.querySelector('svg').getBoundingClientRect().width > 0 &&
        row.scrollWidth === row.clientWidth
      )
    }),
  )

  const toolbar = main.locator('.wt-toolbar')
  const grouping = toolbar.locator('select')
  await grouping.selectOption('priority')
  assert.equal(await grouping.inputValue(), 'priority')
  assert.ok(
    await toolbar.evaluate((el) => {
      const search = el.querySelector('.wt-search')
      const select = el.querySelector('select')
      return (
        search.getBoundingClientRect().bottom <= select.getBoundingClientRect().top &&
        select.clientHeight >= 44 &&
        getComputedStyle(select).color !== 'rgba(0, 0, 0, 0)' &&
        el.scrollWidth === el.clientWidth
      )
    }),
  )
  await grouping.selectOption('due')
}

async function draftValidation(page, main, focused, dark) {
  const editor = main.locator('.wt-editor')
  const title = editor.locator('[data-wt-field=title]')
  await main.locator('.wt-new-task').click()
  if (dark)
    assert.equal(
      await editor
        .locator('input[type=date]')
        .first()
        .evaluate((el) => getComputedStyle(el).colorScheme),
      'dark',
    )
  await title.fill('Nog niet opgeslagen')
  const start = editor.locator('[data-wt-field=start]')
  const due = editor.locator('[data-wt-field=due]')
  await start.fill('2026-12-24')
  await due.fill('2026-12-23')
  await editor.locator('button[type=submit]').click()
  await editor.locator('.wt-date-error[role=alert]').waitFor()
  assert.equal(await due.getAttribute('aria-invalid'), 'true')
  assert.equal(await due.getAttribute('aria-describedby'), await editor.locator('.wt-date-error').getAttribute('id'))
  assert.ok(await focused('.wt-editor [data-wt-field=due]'))
  assert.ok(await editor.locator('.wt-fields').evaluate((el) => el.scrollWidth === el.clientWidth))
  await due.fill('2026-12-25')
  await editor.locator('.wt-date-error').waitFor({ state: 'detached' })
  assert.equal(await due.getAttribute('aria-invalid'), null)
  await start.fill('')
  await due.fill('')
  await page.evaluate(() => navigate('home'))
  await editor.waitFor({ state: 'hidden' })
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await page.evaluate(() => navigate('tasks'))
  await title.waitFor()
  assert.equal(await title.inputValue(), 'Nog niet opgeslagen')
  await page.evaluate(() => {
    navigate('home')
    mock.moved = true
  })
  await editor.waitFor({ state: 'hidden' })
  await page.evaluate(() => navigate('tasks'))
  await editor.locator('.wt-form-error').waitFor()
  assert.equal(await editor.locator('button[type=submit]').isDisabled(), true)
  assert.equal(await title.inputValue(), 'Nog niet opgeslagen')
  page.once('dialog', (dialog) => dialog.accept())
  await page.keyboard.press('Escape')
  await editor.waitFor({ state: 'detached' })
}

async function revokedDraft(page, main, focused, lang) {
  const editor = main.locator('.wt-editor')
  // An editable draft based on a revoked source must not retain its contents.
  await main.locator('.wt-open').click()
  const remove = editor.locator('.wt-remove')
  await remove.click()
  assert.ok(await focused('.wt-editor footer button[type=button]'))
  const description = await editor.getAttribute('aria-describedby')
  assert.ok((await editor.locator('.wt-confirm').innerText()).includes('Rapport'))
  assert.equal(await editor.locator('.wt-confirm').getAttribute('id'), description)
  await page.keyboard.press('Escape')
  assert.ok(await focused('.wt-editor .wt-remove'))
  await editor.locator('textarea').fill('Review')
  await page.evaluate(() => {
    navigate('home')
    mock.fail = true
  })
  await editor.waitFor({ state: 'hidden' })
  await page.evaluate(() => navigate('tasks'))
  await main.locator('.wt-error').waitFor()
  await editor.waitFor({ state: 'detached' })
  assert.equal(await main.locator('.wt-empty h3,.wt-quick').count(), 0)
  assert.equal(await main.locator('.wt-new-task').isDisabled(), true)
  await page.evaluate(() => {
    mock.fail = false
  })
  await main.getByRole('button', { name: lang === 'nl' ? 'Opnieuw proberen' : 'Try again' }).click()
  await main.locator('.wt-row').waitFor()
  const quick = main.locator('.wt-quick input')
  await quick.fill('Eerste taak')
  await quick.press('Enter')
  await page.waitForFunction(() => !!mock.finishQuick)
  await quick.fill('Tweede taak')
  await page.evaluate(() => mock.finishQuick())
  const notice = main.locator('.wt-notice:not(.wt-problem)')
  await notice.waitFor()
  assert.ok(
    await notice.evaluate((el) => {
      const close = el.querySelector('button').getBoundingClientRect()
      return close.width >= 44 && close.height >= 44 && el.scrollWidth === el.clientWidth
    }),
  )
  assert.match(await page.evaluate(() => mock.quick), /SUMMARY:Eerste taak/)
  assert.equal(await quick.inputValue(), 'Tweede taak')
}
