// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { launch } from './launch.mjs'

// Start in Nextcloud Files, before the workspace bundle exists. Exercise the
// native file menu, the shell's deferred navigation and a real CalDAV save.
export async function installedFiles(client, origin, requesttoken) {
  const name = 'Milestones.txt'
  const upload = await client.put('/remote.php/dav/files/member/' + name, {
    headers: { requesttoken, 'If-None-Match': '*', 'Content-Type': 'text/plain' },
    data: 'Review the next milestone',
  })
  assert.equal(upload.status(), 201, 'Fixture upload')
  const browser = await launch()
  try {
    const context = await browser.newContext({
      storageState: await client.storageState(),
      locale: 'en-GB',
      serviceWorkers: 'block',
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 },
    })
    await context.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    )
    const page = await context.newPage()
    page.setDefaultTimeout(15000)
    const lists = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.pathname.includes('/onespace/items/')) lists.push(url.pathname)
    })
    await page.goto(origin + '/apps/files/files', { waitUntil: 'domcontentloaded' })
    const row = page.locator('.files-list__row').filter({ hasText: /Milestones\s*\.txt/ })
    await row.hover()
    await row.getByRole('button', { name: 'Actions', exact: true }).click()
    await page.getByText('Create task', { exact: true }).click()
    const workspace = page.frameLocator('[data-wp-pane="onespace"]')
    const editor = workspace.locator('dialog.wt-editor[open]')
    const title = editor.locator('[data-wt-field="title"]')
    assert.equal(await title.inputValue(), name)
    const href = await editor.locator('.wt-file-link a').getAttribute('href')
    assert.equal(new URL(href).origin, origin)
    assert.match(new URL(href).pathname, /^\/(?:index\.php\/)?f\/[1-9]\d*$/)
    assert.ok(!page.url().includes(name))
    assert.deepEqual(lists, [], 'Creating a task from Files should not fetch hidden Home lists')
    const task = 'Review the milestones'
    await title.fill(task)
    await editor.getByRole('button', { name: 'Today', exact: true }).click()
    await editor.locator('button[type="submit"]').click()
    const saved = workspace.locator('.wt-row').filter({ hasText: task })
    assert.equal(await saved.locator('.wt-file-shortcut').getAttribute('href'), href)
    // A cold load of Home has to recover the link from the saved calendar item.
    await page.goto(origin + '/apps/onespace/', { waitUntil: 'domcontentloaded' })
    await page.locator('.wp-day-toggle').click()
    const today = page.locator('#wp-day .wp-day-task').filter({ hasText: task })
    assert.equal(await today.locator('.wt-file-shortcut').getAttribute('href'), href)
    // Find a non-favourite by name outside the current list, using only
    // Nextcloud's real Files provider, and verify its canonical URL.
    await page.locator('.wp-tabs button').nth(1).click()
    await page.locator('.wp-file-search input').fill('Milestones')
    await page.getByRole('button', { name: 'Search all files', exact: true }).click()
    const found = page.locator('.wp-lookup-row > a').filter({ hasText: name })
    assert.equal(new URL(await found.getAttribute('href'), origin).href, href)
    console.log('Native Files action, task save, My day and search across file names')

    // Appearance runs inside the Home pane when a native app owns the shell.
    await page.goto(origin + '/apps/files/files', { waitUntil: 'domcontentloaded' })
    async function saveWhileLeaving(app, fail = false) {
      await page.locator('#wp-rail .wp-preferences').click()
      await workspace.locator('label[data-palette="forest"]').click()
      await page.locator('body[data-wp-theme="forest"]').waitFor()
      let release
      const pending = new Promise((resolve) => { release = resolve })
      const url = '**/apps/onespace/layout'
      await page.route(url, async (route) => {
        await pending
        if (fail) await route.fulfill({ status: 500 })
        else await route.continue()
      }, { times: 1 })
      const writing = page.waitForRequest(url)
      await workspace.locator('#onespace-home dialog[open] button[type="submit"]').click()
      await writing
      try {
        await page.locator('#wp-rail [data-app=' + app + ']').click()
        await page.locator('body:not([data-wp-theme])').waitFor()
        await workspace.locator('#onespace-home dialog[open]').waitFor({ state: 'detached' })
      } finally {
        release()
      }
    }
    // Planner shares Home's document. A hidden modal must not trap focus.
    await saveWhileLeaving('planner', true)
    await page.locator('#wp-preference-error').waitFor()
    await workspace.locator('body:not([data-wp-theme])').waitFor()
    await workspace.locator('#wt-sidebar [data-destination="all"]').click()
    await workspace.locator('#wp-tasks').waitFor()
    // A successful save still reaches the host after Home becomes inactive.
    await saveWhileLeaving('files')
    await page.locator('body[data-wp-view="files"][data-wp-theme="forest"]').waitFor()
    const invalid = await client.put('/apps/onespace/layout', {
      headers: { requesttoken, accept: 'application/json' },
      data: { enabled: false, compact: true, resume: false, theme: 'unknown' },
    })
    assert.equal(invalid.status(), 400)
    await page.goto(origin + '/apps/files/files', { waitUntil: 'domcontentloaded' })
    await page.locator('body.wp-modern[data-wp-theme="forest"]').waitFor()
    console.log('Saved theme restored on Files, invalid update rejected before changing layout')
  } finally {
    await browser.close()
  }
}
