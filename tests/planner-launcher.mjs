// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function plannerLauncher(fixture) {
  const page = await fixture('en', 1320, false, false, undefined, ['tasks', 'files', 'planner', 'calendar'])
  const pinned = page.locator('#wp-rail .wp-pinned a')
  const pinIds = () => pinned.evaluateAll((links) => links.map((link) => link.dataset.app))
  const planner = page.locator('#wp-rail [data-app=planner]')
  const home = page.locator('#wp-rail [data-app=home]')
  const launcher = page.locator('#wp-launcher')
  const openAll = () => page.locator('#wp-rail .wp-all').click()
  const query = launcher.locator('input[type=search]')
  const tasks = page.locator('#wp-tasks')
  const editor = tasks.locator('.wt-editor')
  const title = editor.locator('[data-wt-field=title]')
  try {
    assert.deepEqual(await pinIds(), ['home', 'planner', 'files', 'calendar'])
    await openAll()
    await query.fill('Mijn taken')
    const tile = launcher.locator('a[data-app=planner]')
    assert.equal(await tile.locator('small').innerText(), 'My tasks')
    assert.equal(await tile.getAttribute('href'), '/apps/onespace/#/planner/tasks')
    // Saving a pin after an upgrade persists only the parent, in the chosen order.
    const pin = launcher.locator('[data-pin=planner]')
    await pin.click()
    assert.deepEqual(await pinIds(), ['home', 'files', 'calendar'])
    await pin.click()
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('wp-pinned::test'))), [
      'files',
      'calendar',
      'planner',
    ])
    await query.press('Enter')
    await tasks.locator('.wt-row').waitFor()
    assert.equal(new URL(page.url()).hash, '#/planner/tasks')
    assert.equal(await page.title(), 'Planner · OneSpace')

    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('wp:navigate', { detail: { app: 'tasks', path: 'important' } }))
    })
    await tasks.locator('.wt-new-task').click()
    await title.fill('Draft in Important')
    await page.evaluate(() => navigate('home'))
    await editor.waitFor({ state: 'hidden' })
    await planner.click()
    await title.waitFor()
    assert.equal(await title.inputValue(), 'Draft in Important')
    assert.equal(new URL(page.url()).hash, '#/planner/tasks/important')
    page.once('dialog', (dialog) => dialog.accept())
    await page.keyboard.press('Escape')
    await editor.waitFor({ state: 'hidden' })
    await home.click()
    await openAll()
    await launcher.locator('.wp-restore').click()
    assert.deepEqual(await pinIds(), ['home', 'files', 'calendar', 'planner'])
    await launcher.locator('a[data-app=planner]').click()
    assert.equal(new URL(page.url()).hash, '#/planner/tasks/important')

    // A native search menu supplies the field. The shell supplies both commands.
    await page.evaluate(() => {
      const menu = document.createElement('div')
      menu.className = 'unified-search-menu'
      const input = document.createElement('input')
      input.className = 'unified-search-input__input'
      menu.append(input)
      document.querySelector('#header .header-end').append(menu)
      mock.quickViews = []
      window.addEventListener('wp:view', ({ detail: { app, path } }) => {
        if (path === 'nieuw') mock.quickViews.push(app)
      })
    })
    const field = page.locator('#header .unified-search-input__input')
    const quick = page.locator('#header .wp-quick')
    await field.focus()
    await quick.waitFor()
    assert.equal(await quick.locator('[data-shortcut=planner]').count(), 1)
    assert.equal(await quick.locator('[data-shortcut=tasks]').count(), 0)
    await quick.getByRole('button', { name: 'Task', exact: true }).click()
    await title.waitFor()
    assert.equal(await title.inputValue(), '')
    await page.keyboard.press('Escape')
    await editor.waitFor({ state: 'hidden' })
    await field.focus()
    await quick.getByRole('button', { name: 'Board', exact: true }).click()
    await page.locator('#wp-planner').waitFor()
    assert.deepEqual(await page.evaluate(() => mock.quickViews), ['tasks', 'planner'])
    assert.deepEqual(await page.evaluate(() => mock.writes), [])
  } finally {
    await page.close()
  }
}
