// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { testWorkspace, button, saveAs } from './browser.mjs'

// A shared file is accessible to both accounts. Logging into a different
// account in a separate tab must never transfer or publish an existing draft.
await testWorkspace(['designer', 'analyst'], async ({ designer, analyst }) => {
  const { page, visit, context, headers, client, dav } = designer
  const filename = 'Design review ' + Date.now()
  await visit('diagrams')
  await button(page, 'Flowchart').click()
  const id = await saveAs(designer, 'diagrams', filename)
  const path = dav(filename + '.graphml')
  await designer.share(filename + '.graphml', analyst.user, 3)
  assert.equal((await (await analyst.open(id)).json()).editable, true)
  const node = page.locator('.od-sheet [data-item="b"]')
  await node.dblclick()
  const field = page.locator('.od-edit-label')
  await field.fill('Save after signing in')
  await field.press('Enter')
  const cookies = await context.cookies()
  const useCookies = async (entries) => {
    await context.clearCookies()
    await context.addCookies(entries)
  }
  await useCookies(await analyst.context.cookies())
  await button(page.locator('.oe-bar'), 'Save').click()
  const paused = page.locator('.oe-center[role="alert"]')
  await paused.getByText('Sign in to the same account', { exact: false }).waitFor()
  const retry = button(paused, 'Try again')
  await retry.click()
  await page.waitForFunction(() => !document.querySelector('.oe-center button')?.disabled)
  assert.ok(await paused.isVisible())
  assert.equal(await node.isVisible(), false)
  assert.doesNotMatch(await (await client.get(path, { headers })).text(), /Save after signing in/)
  await useCookies(cookies)
  await retry.click()
  await node.waitFor()
  assert.match(await node.textContent(), /Save after signing in/)
  await button(page.locator('.oe-bar'), 'Save').click()
  await page.locator('.oe-identity').getByText('Saved', { exact: true }).waitFor()
  assert.match(await (await client.get(path, { headers })).text(), /Save after signing in/)
  console.log('Same shared file in two sessions, private draft held until the original account returns')
})
