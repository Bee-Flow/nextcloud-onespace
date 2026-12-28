// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { url } from './api.mjs'
import { connector, customConnector, slowConnector, settingsUrl, secret } from './youtrack-api.mjs'

export async function checkYouTrackConnection({
  page,
  main,
  pop,
  shot,
  size,
  mount,
  byName,
  checkDialogAxe,
  checkLayout,
  api,
}) {
  const {
    state,
    importCalls,
    addressChecks,
    addressChanges,
    passwordChecks,
    allowedAddresses,
    releaseSlowCheck,
    slowCheckStarted,
  } = api.youTrack
  await page.emulateMedia({ colorScheme: 'light' })
  await size(1440)
  const wizard = main.getByRole('dialog', { name: 'Import from YouTrack' })
  const address = wizard.getByLabel('YouTrack address')
  const token = wizard.getByLabel('YouTrack permanent token')
  async function openImport() {
    await main.locator('.pl-title').press('ArrowDown')
    await byName(pop, 'Import from YouTrack').press('Enter')
    await address.waitFor()
    assert(await address.evaluate((el) => el === document.activeElement))
  }
  // An unrelated board may disappear while an independent import is in progress.
  // Only an expired session should dismiss the wizard and clear the token.
  for (const status of [403, 404, 401]) {
    await openImport()
    await token.fill(secret)
    api.state.boardError = status
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await main.locator('.pl-lane').first().waitFor({ state: 'detached' })
    if (status === 401) await wizard.waitFor({ state: 'detached' })
    else assert.equal(await token.inputValue(), secret)
    api.state.boardError = 0
    if (status !== 401) await mount(true)
  }
  // Import from an empty Planner using synthetic YouTrack responses only.
  api.state.empty = true
  await mount(true)
  await openImport()
  await shot('youtrack-connect-desktop', wizard)
  assert.equal(await token.getAttribute('type'), 'password')
  const connect = byName(wizard, 'Connect')
  const allowAddress = byName(wizard, 'Allow address')
  const settings = wizard.getByRole('link', { name: 'Open YouTrack settings' })
  const unsupported = wizard.getByText('Ask your administrator to approve this YouTrack address.')
  const tokenBox = await token.boundingBox()
  const connectBox = await connect.boundingBox()
  assert(connectBox.y - tokenBox.y - tokenBox.height < 100, 'Keep the action row close to the token input')
  await address.fill('http://issues.example.test')
  assert.equal(await address.getAttribute('aria-invalid'), 'true')
  assert(
    await address.evaluate((field) => {
      const status = document.getElementById(field.getAttribute('aria-describedby'))
      return status.textContent.includes('https://')
    }),
  )
  assert(await connect.isDisabled())
  await address.fill(customConnector)
  await unsupported.waitFor()
  assert.equal(await address.getAttribute('aria-invalid'), 'false')
  assert.equal(await allowAddress.count(), 0)
  assert.equal(await settings.count(), 0)
  assert(await connect.isDisabled())
  assert.deepEqual(addressChecks, [[url + 'planner/youtrack/check-address', { url: customConnector }]])
  assert.deepEqual(importCalls, [])
  await token.fill(secret)
  allowedAddresses.add(customConnector)
  await byName(wizard, 'Check address again').click()
  await connect.waitFor()
  await page.waitForFunction(() => document.querySelector('dialog[open] button[type="submit"]:enabled'))
  assert.equal(await token.inputValue(), secret)
  assert(await token.evaluate((el) => el === document.activeElement))
  assert.deepEqual(importCalls, [])
  allowedAddresses.delete(customConnector)
  state.admin = true
  await address.fill(slowConnector)
  await wizard.getByText('Checking YouTrack address…').waitFor()
  await slowCheckStarted
  await address.fill(customConnector)
  await allowAddress.waitFor()
  releaseSlowCheck()
  assert.equal(await settings.getAttribute('href'), new URL(settingsUrl, url).href)
  assert.equal(await unsupported.count(), 0)
  await checkLayout('YouTrack approval', [
    [320, false],
    [390, false],
    [1440, false],
  ])
  for (const [width, device] of [
    [390, 'mobile'],
    [1440, 'desktop'],
  ]) {
    await size(width)
    await shot('youtrack-approval-' + device, wizard)
    await checkDialogAxe()
  }
  await token.fill(secret)
  const passwordDialog = page.getByRole('dialog', { name: 'Authentication required' })
  const password = passwordDialog.getByLabel('Password', { exact: true })
  await allowAddress.press('Enter')
  await password.waitFor()
  assert(await wizard.isHidden())
  await byName(passwordDialog, 'Close').click()
  await allowAddress.waitFor()
  assert(await allowAddress.evaluate((el) => el === document.activeElement))
  assert.deepEqual(addressChanges, [])
  await allowAddress.press('Enter')
  await password.fill('synthetic-nextcloud-password')
  await byName(passwordDialog, 'Confirm').click()
  await wizard.getByText('YouTrack address allowed.').waitFor()
  assert.deepEqual(passwordChecks, [{ password: 'synthetic-nextcloud-password' }])
  assert.deepEqual(addressChanges, [
    [
      { url: customConnector, allow: true },
      'Basic ' + Buffer.from('lotte:synthetic-nextcloud-password').toString('base64'),
    ],
  ])
  assert.equal(await token.inputValue(), secret)
  assert.deepEqual(importCalls, [])
  state.rejectConnection = true
  await connect.click()
  await allowAddress.waitFor()
  assert(await connect.isDisabled())
  assert.deepEqual(importCalls, [['boards', { url: customConnector, token: secret }]])
  assert(
    addressChecks.every(
      ([path, body]) => path === url + 'planner/youtrack/check-address' && Object.keys(body).join() === 'url',
    ),
  )
  await page.keyboard.press('Escape')
  await wizard.waitFor({ state: 'hidden' })
  await openImport()
  await address.fill(connector)
  await token.fill('invalid-token')
  await page.locator('dialog[open] button[type="submit"]:enabled').waitFor()
  await token.press('Enter')
  await wizard.getByRole('alert').getByText('YouTrack rejected the token.').waitFor()
  await token.fill(secret)
  await page.keyboard.press('Escape')
  await wizard.waitFor({ state: 'hidden' })
  assert(await main.locator('.pl-title').evaluate((el) => el === document.activeElement))
  await openImport()
  return { wizard, address, token }
}
