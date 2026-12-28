// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import axe from 'axe-core'

const port = Number(process.env.NC_TEST_PORT)
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535)
const origin = 'http://127.0.0.1:' + port
const password = process.env.OC_PASS
assert.ok(password)
const box = process.argv[2]
assert.match(box, /^[0-9a-f]{64}$/)
const inside = (...args) =>
  execFileSync('docker', ['exec', '--user', 'www-data', box, ...args], { encoding: 'utf8' }).trim()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const api = '/apps/onespace/extensions'
const provider = api + '/onespace_beeflow'
const addressApi = '/apps/onespace/planner/youtrack/addresses'
const checkAddress = '/apps/onespace/planner/youtrack/check-address'
const tracker = 'https://tracker.example.invalid/youtrack'
const token = (html) => html.match(/data-requesttoken="([^"]+)"/)?.[1]
async function login(user) {
  const page = await browser.newPage({ baseURL: origin, viewport: { width: 1270, height: 900 } })
  page.setDefaultTimeout(7500)
  const client = page.request
  const form = await client.get('/login')
  const login = await client.post('/login', {
    maxRedirects: 0,
    headers: { origin },
    form: { user, password, requesttoken: token(await form.text()) },
  })
  assert.ok([302, 303].includes(login.status()), 'Unexpected login response')
  const headers = { requesttoken: token(await (await client.get('/apps/files/')).text()), accept: 'application/json' }
  return { page, client, headers }
}

const snap = async (page, name) => {
  const folder = process.env.SCREENSHOTS_DIR
  if (folder) await page.screenshot({ path: folder + '/' + name + '.png' })
}
const { page, client, headers } = await login('test-admin')
const root = page.locator('#onespace-extensions')
const button = (name) => root.getByRole('button', { name, exact: true })
const state = async () => {
  const result = await client.get(api, { headers })
  assert.equal(result.status(), 200)
  const [item] = await result.json()
  return item
}
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', async (res) => {
  if (res.url().includes(api) && !res.ok())
    console.log('Extension request', res.status(), (await res.text().catch(() => '')).slice(0, 200))
})

try {
  const member = await login('member')
  for (const [url, method] of [
    [api, 'GET'],
    [api + '/groups', 'GET'],
    [provider + '/check', 'POST'],
    [provider + '/change', 'POST'],
    [addressApi, 'GET'],
    [addressApi, 'POST'],
  ]) {
    const response = await member.client.fetch(url, { headers: member.headers, method, maxRedirects: 0 })
    assert.ok([401, 403, 404, 412].includes(response.status()), 'Non-admin access ' + response.status())
  }
  const memberCheck = await member.client.post(checkAddress, { headers: member.headers, data: { url: tracker } })
  assert.equal(memberCheck.status(), 200)
  assert.deepEqual(await memberCheck.json(), { url: tracker, approved: false, settingsUrl: null })
  await member.page.close()
  assert.ok(
    !(await client.post(provider + '/check', { headers: { accept: 'application/json' } })).ok(),
    'CSRF required',
  )
  await page.goto('/settings/admin/onespace')
  await button('Install').waitFor()
  const addressHeaders = {
    ...headers,
    Authorization: 'Basic ' + Buffer.from('test-admin:' + password).toString('base64'),
  }
  const adminCheck = await client.post(checkAddress, { headers, data: { url: tracker } })
  assert.equal(adminCheck.status(), 200)
  const { approved, settingsUrl } = await adminCheck.json()
  assert.equal(approved, false)
  assert.match(settingsUrl, /\/settings\/admin\/onespace#onespace-youtrack-addresses$/)
  assert.ok(!(await client.post(addressApi, { headers, data: { url: tracker, allow: true } })).ok())
  assert.ok(
    !(
      await client.post(addressApi, {
        headers: { accept: 'application/json', Authorization: addressHeaders.Authorization },
        data: { url: tracker, allow: true },
      })
    ).ok(),
  )
  assert.deepEqual(await (await client.get(addressApi, { headers })).json(), { addresses: [] })

  await page.goto('/apps/onespace/#/planner')
  const planner = page.locator('#wp-planner')
  await planner.locator('.pl-title').click()
  await planner.getByRole('button', { name: 'Import from YouTrack', exact: true }).click()
  const wizard = planner.getByRole('dialog', { name: 'Import from YouTrack' })
  await wizard.getByLabel('YouTrack address').fill(tracker)
  await wizard.getByRole('button', { name: 'Allow address', exact: true }).click()
  const passwordInput = page.locator('input[type=password]:visible').first()
  await passwordInput.waitFor()
  await passwordInput.fill(password)
  await passwordInput.press('Enter')
  await wizard.waitFor()
  assert.equal(await wizard.getByLabel('YouTrack address').inputValue(), tracker)
  assert.equal(await wizard.getByLabel('YouTrack permanent token').inputValue(), '')
  assert.deepEqual(await (await client.get(addressApi, { headers })).json(), {
    addresses: [{ url: tracker, managed: true }],
  })
  await page.goto(settingsUrl)
  const addressSettings = page.locator('#onespace-youtrack-addresses')
  await addressSettings.getByText(tracker, { exact: true }).waitFor()
  const revoked = await client.post(addressApi, { headers: addressHeaders, data: { url: tracker, allow: false } })
  assert.equal(revoked.status(), 200)
  assert.deepEqual(await revoked.json(), { url: tracker, approved: false, addresses: [] })
  await page.reload()
  await button('Install').waitFor()
  console.log(
    'Passed · YouTrack URL preflight, admin and CSRF guards, in-wizard password confirmation and settings link',
  )
  const original = await state()
  assert.equal(original.version, null)
  assert.equal(inside('sh', '-c', 'test ! -f /tmp/fixture-requests && echo ok'), 'ok')
  await snap(page, 'available')
  console.log('Passed · only admins, CSRF and no automatic downloads')
  const quota = (status) => inside('sh', '-c', 'echo "$1" > /tmp/fixture-status', 'sh', status)
  const resetQuota = () => inside('rm', '/tmp/fixture-status')
  const checkVersion = () => client.post(provider + '/check', { headers })
  quota('403')
  assert.equal((await checkVersion()).status(), 502, 'Do not treat an access denial as a rate limit')
  quota('429')
  assert.deepEqual(await (await checkVersion()).json(), { version: '1.2.0', limited: true })
  quota('403-limited')
  await button('Install').click()
  await root.getByText('GitHub is temporarily limiting version checks.', { exact: false }).waitFor()
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Install extension')
  await button('Cancel').click()
  assert.ok(await button('Install').evaluate((element) => element === document.activeElement))
  resetQuota()
  await button('Install').click()
  const group = root.getByRole('checkbox', { name: 'pilot' })
  await group.waitFor()
  assert.equal(await root.getByText('GitHub is temporarily limiting version checks.').count(), 0)
  assert.ok(await button('Install extension').isDisabled())
  await group.check()
  await root.getByRole('searchbox', { name: 'Search groups' }).press('Enter')
  assert.ok(await button('Install extension').isVisible())
  await snap(page, 'access')
  await page.evaluate(axe.source)
  for (const viewport of [
    { width: 360, height: 800 },
    { width: 1270, height: 900 },
  ]) {
    await page.setViewportSize(viewport)
    const title = root.getByRole('heading', { name: 'Extensions', exact: true })
    // Wait for Nextcloud to finish sliding its own navigation out of the way.
    // Trial hit testing checks the first letter without activating anything.
    await title.click({ trial: true, position: { x: 4, y: 16 } })
    const issues = await root.evaluate(async (el) => {
      const { violations } = await window.axe.run(el, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })
      return violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])
    })
    await snap(page, 'access-' + viewport.width)
    assert.deepEqual(issues, [], 'Accessibility at ' + viewport.width + ' ' + JSON.stringify(issues))
    assert.ok(
      await root.evaluate(
        (el) => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= window.innerWidth + 1,
      ),
      'Overflow at ' + viewport.width,
    )
  }
  console.log('Passed · mobile and desktop group selection and accessibility')
  await button('Install extension').click()
  const confirm = page.locator('input[type=password]:visible').first()
  await Promise.race([confirm.waitFor(), root.locator('.osx-feedback').waitFor()])
  if (await confirm.isVisible()) {
    await confirm.fill(password)
    await confirm.press('Enter')
  }
  await button('Manage access').waitFor()
  await button('Remove extension').waitFor()
  await root.getByText('Extension installed.', { exact: true }).waitFor()
  await root.getByText('Check that the selected users have access to the Bee Flow connector through AppAPI.').waitFor()
  await snap(page, 'installed')
  quota('403-limited')
  await button('Check for updates').click()
  await root.getByRole('alert').filter({ hasText: 'GitHub is temporarily limiting requests.' }).waitFor()
  resetQuota()
  console.log('Passed · rate limits allow catalogue installs and never report a false update result')
  const change = async (item, action, settings = {}, expectedError = '') => {
    const response = await client.post(provider + '/change', {
      headers: { ...headers, Authorization: 'Basic ' + Buffer.from('test-admin:' + password).toString('base64') },
      data: { action, revision: item.revision, ...settings },
    })
    const body = await response.json()
    if (expectedError) {
      assert.ok(!response.ok(), 'Unexpected success for ' + expectedError)
      assert.equal(
        body.code,
        expectedError,
        action + ' ' + response.status() + ' ' + JSON.stringify(body).slice(0, 200),
      )
      return
    }
    assert.equal(response.status(), 200, action + ' ' + JSON.stringify(body).slice(0, 200))
    const [updated] = body
    assert.deepEqual(await state(), updated, 'Inconsistent state on reload for ' + action)
    return updated
  }
  const access = { audience: 'groups', groups: ['pilot'] }
  const all = { audience: 'everyone', groups: [] }
  const installed = await state()
  assert.equal(installed.version, '1.2.0')
  assert.equal(installed.managed, true)
  assert.deepEqual(installed.groups, ['pilot'])
  assert.equal(installed.everyone, false)
  assert.equal(inside('php', 'occ', 'config:app:get', 'onespace_beeflow', 'enabled'), '["pilot"]')
  const noPassword = await client.post(provider + '/change', {
    headers,
    data: { revision: installed.revision, action: 'disable' },
  })
  assert.ok(!noPassword.ok(), 'Strict password confirmation was not enforced')
  await change(original, 'install', { ...access, version: '1.2.0' }, 'stale')
  await change(installed, 'access', { audience: 'groups', groups: [] }, 'groups')
  await change(installed, 'access', { audience: 'groups', groups: ['unknown'] }, 'groups')
  await change(installed, 'access', { audience: 'everyone', groups: ['pilot'] }, 'groups')
  await change(installed, 'access', {}, 'groups')
  await change(installed, 'update', { version: '1.2.0' }, 'version')
  console.log('Passed · group install, strict confirmation, invalid grants and stale tabs')
  for (const [version, code] of [
    ['1.3.0', 'signature'],
    ['1.4.0', 'package'],
    ['1.5.0', 'package'],
    ['1.6.0', 'incompatible'],
    ['1.7.0', 'package'],
    ['1.8.0', 'source'],
    ['1.9.0', 'registration'],
  ]) {
    await change(installed, 'update', { version }, code)
    assert.deepEqual(await state(), installed, 'Failed update changed the installation for ' + version)
    assert.equal(inside('sh', '-c', 'find custom_apps -name ".onespace-*" -print'), '')
  }
  console.log('Passed · bad signatures, invalid archives, mismatched versions, redirects and rollback')
  inside('php', 'occ', 'config:system:set', 'onespace.extensions.enabled', '--type=boolean', '--value=false')
  const offline = await client.post(provider + '/check', { headers })
  assert.equal(offline.status(), 403)
  assert.equal((await offline.json()).code, 'offline')
  await change(installed, 'update', { version: '1.2.1' }, 'offline')
  assert.deepEqual(await state(), installed)
  inside('php', 'occ', 'config:system:delete', 'onespace.extensions.enabled')
  const upgraded = await change(installed, 'update', { version: '1.2.1', ...all })
  assert.equal(upgraded.version, '1.2.1')
  assert.deepEqual(upgraded.groups, ['pilot'])
  assert.equal(upgraded.everyone, false)
  const global = await change(upgraded, 'access', all)
  assert.equal(global.everyone, true)
  const limited = await change(global, 'access', access)
  assert.deepEqual(limited.groups, ['pilot'])
  const disabled = await change(limited, 'disable')
  assert.equal(disabled.enabled, false)
  assert.deepEqual(disabled.previousGroups, ['pilot'])
  const patched = await change(disabled, 'update', { version: '1.2.2' })
  assert.equal(patched.enabled, false)
  assert.deepEqual(patched.previousGroups, ['pilot'])
  const enabled = await change(patched, 'enable', access)
  assert.ok(enabled.enabled)
  inside('php', 'occ', 'config:app:set', 'onespace_beeflow', 'enabled', '--value=[]')
  assert.equal(inside('php', 'occ', 'config:app:get', 'onespace_beeflow', 'enabled'), '[]')
  const empty = await state()
  assert.equal(empty.everyone, false)
  assert.deepEqual(empty.groups, [])
  const preserved = await change(empty, 'update', { version: '1.2.3' })
  assert.equal(preserved.everyone, false)
  assert.equal(inside('php', 'occ', 'config:app:get', 'onespace_beeflow', 'enabled'), '[]')
  const removed = await change(preserved, 'remove')
  quota('429')
  assert.equal((await checkVersion()).status(), 429, 'The catalogue cannot bypass the downgrade floor')
  resetQuota()
  assert.equal(removed.version, null)
  assert.equal(removed.enabled, false)
  assert.equal(inside('sh', '-c', 'test ! -e custom_apps/onespace_beeflow && echo ok'), 'ok')
  await change(removed, 'install', { version: '1.2.0', ...access }, 'version')
  await change(removed, 'install', { version: '1.9.0', ...access }, 'registration')
  assert.deepEqual(await state(), removed, 'A failed fresh install must restore the original state')
  const restored = await change(removed, 'install', { version: '1.2.3', ...access })
  assert.deepEqual(restored.groups, ['pilot'])
  console.log(
    'Passed · updates preserve groups, empty restrictions and disabled state, removal and downgrade protection',
  )
  inside('touch', 'custom_apps/onespace_beeflow/local.txt')
  const manual = await state()
  assert.equal(manual.managed, false)
  await change(manual, 'update', { version: '1.2.4' }, 'unmanaged')
  await change(manual, 'remove', {}, 'unmanaged')
  await change(manual, 'access', all, 'unmanaged')
  const off = await change(manual, 'disable')
  await change(off, 'enable', all, 'unmanaged')
  assert.equal(inside('sh', '-c', 'test -e custom_apps/onespace_beeflow/local.txt && echo ok'), 'ok')
  assert.deepEqual(errors, [])
  console.log('Passed · preserve manual changes and refuse activation of modified files')
} catch (e) {
  await snap(page, 'failure')
  console.error(
    'Settings',
    (await root.textContent({ timeout: 500 }).catch(() => 'Missing settings panel')).slice(-700),
    errors.slice(0, 5),
  )
  throw e
} finally {
  await browser.close()
}
