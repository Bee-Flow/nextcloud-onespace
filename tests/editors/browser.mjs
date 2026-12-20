// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { account, origin } from './session.mjs'
import { launch } from '../launch.mjs'

export const button = (root, name) => root.getByRole('button', { name, exact: true })
export const windowOf = (page) => page.locator('.oe-window:visible')
export const waitFor = async (condition, label, timeout = 14000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (await condition()) return
    await new Promise((resolve) => setTimeout(resolve, 125))
  }
  assert.fail(label)
}

export async function testWorkspace(names, fn) {
  const users = {}
  const browser = await launch()
  const errors = []
  const shots = process.env.EDITOR_PROOF
  try {
    for (const name of names) {
      const user = await account(name)
      const context = await browser.newContext({
        storageState: await user.client.storageState(),
        viewport: { width: 1504, height: 954 },
        deviceScaleFactor: 1,
      })
      const page = await context.newPage()
      page.setDefaultTimeout(8500)
      // A cold Nextcloud page may take longer to load than individual UI actions.
      page.setDefaultNavigationTimeout(30000)
      page.on('pageerror', (error) => errors.push(error.stack || String(error)))
      if (process.env.EDITOR_DEBUG) {
        page.on('response', (resp) => {
          const { pathname } = new URL(resp.url())
          if (
            (/editors|files_sharing|remote\.php/.test(pathname) || resp.status() >= 400) &&
            !pathname.includes('preview')
          )
            console.log(name, resp.request().method(), resp.status(), pathname.slice(0, 132))
        })
      }
      const visit = async (path) => {
        await page.goto(origin + '/apps/onespace/#/' + path)
        await page.locator('.oe-window[data-kind="' + path.split('/')[0] + '"]:visible').waitFor()
      }
      async function capture(key) {
        if (!shots) return
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: shots + '/' + key + '.png', animations: 'disabled' })
      }
      users[name] = { ...user, context, page, visit, capture }
    }
    await fn(users)
    assert.deepEqual(errors, [], 'No uncaught errors in the browser')
  } catch (error) {
    if (process.env.EDITOR_DEBUG) {
      for (const user of Object.values(users)) {
        console.log(user.user, user.page.url(), (await user.page.locator('body').innerText()).slice(-900))
        await user.capture(user.user + '-error')
      }
      console.log(errors)
    }
    throw error
  } finally {
    await browser.close()
    await Promise.all(Object.values(users).map((user) => user.client.dispose()))
  }
}
export async function saveAs(user, kind, filename, action = 'Save') {
  const { page } = user
  await button(page.locator('.oe-bar:visible'), action).click()
  const form = page.getByRole('dialog', { name: 'Save to Files' })
  const name = form.getByRole('textbox', { name: 'File name', exact: true })
  await name.fill(filename)
  await button(form, 'Save').click()
  await form.waitFor({ state: 'hidden' })
  await page.waitForURL(new RegExp('#/' + kind + '/[1-9][0-9]*$'))
  const id = page.url().split('/').pop()
  assert.equal((await user.open(id)).status(), 200)
  return id
}
