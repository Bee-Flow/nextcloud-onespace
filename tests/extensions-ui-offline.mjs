// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { launch } from './launch.mjs'
import { axeSource, expectedAuth, openSettings, password, trackers } from './extensions/offline-fixture.mjs'

const button = (root, name) => root.getByRole('button', { name, exact: true })
const focused = (locator) => locator.evaluate((element) => element === document.activeElement)

async function checkLayout(root) {
  assert.ok(await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
}

async function checkAccessibility(page) {
  await page.addScriptTag({ content: axeSource })
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
  const rules = await page.evaluate((tags) => window.axe.getRules(tags).map(({ ruleId }) => ruleId), tags)
  // Run the same rules separately because the combined scan crashes Firefox on the settings page.
  for (const id of rules) {
    const issues = await page
      .evaluate(async (id) => {
        const { violations } = await window.axe.run({ runOnly: { type: 'rule', values: [id] } })
        return violations.flatMap((issue) => issue.nodes.map((node) => node.target))
      }, id)
      .catch((cause) => {
        throw new Error('Could not check axe rule ' + id, { cause })
      })
    assert.deepEqual(issues, [], id)
  }
}

async function checkAccess(browser, width) {
  const { page, errors, searches, confirmations } = await openSettings(browser, width, { failGroups: true })
  const install = button(page, 'Install')
  await install.press('Enter')
  const heading = page.getByRole('heading', { name: 'Install extension', exact: true })
  await heading.waitFor()
  assert.ok(await focused(heading))
  const search = page.getByRole('searchbox', { name: 'Search groups' })
  await search.fill('pilot')
  await page.getByRole('alert').getByText('Could not load groups.').waitFor()
  await button(page, 'Try again').press('Enter')
  assert.ok(await focused(search))
  const pilot = page.getByRole('checkbox', { name: 'Pilot (pilot)', exact: true })
  await pilot.waitFor()
  assert.deepEqual(
    searches.filter((query) => query === 'pilot'),
    ['pilot', 'pilot'],
  )
  const submit = button(page, 'Install extension')
  assert.ok(await submit.isDisabled())
  await pilot.check()
  assert.ok(await submit.isEnabled())
  await search.press('Enter')
  assert.ok(await heading.isVisible())
  assert.deepEqual(confirmations, [])
  await checkLayout(page.locator('#onespace-extensions'))
  await checkAccessibility(page)
  await button(page, 'Remove group pilot').press('Enter')
  assert.ok(await focused(search))
  assert.ok(await submit.isDisabled())
  await button(page, 'Cancel').press('Enter')
  assert.ok(await focused(install))
  assert.deepEqual(errors, [])
  await page.close()
}

async function checkAddresses(browser, width) {
  const { page, errors, changes, confirmations } = await openSettings(browser, width, {
    anchor: '#onespace-youtrack-addresses',
  })
  const region = page.getByRole('region', { name: 'YouTrack addresses' })
  const address = (url) => region.getByRole('listitem').filter({ hasText: url })
  const badge = (url) => address(url).getByText('Server configuration', { exact: true })
  await badge(trackers.configured).waitFor()
  const managedRemove = button(region, 'Remove (' + trackers.managed + ')')
  await managedRemove.waitFor()
  assert.ok(await focused(region.getByRole('heading', { name: 'YouTrack addresses' })))
  assert.equal(await address(trackers.configured).getByRole('button').count(), 0)
  await badge(trackers.shared).waitFor()
  assert.equal(await badge(trackers.shared).count(), 1)
  await checkLayout(region)
  if (process.env.PLANNER_SHOTS) {
    await region.screenshot({
      path: process.env.PLANNER_SHOTS + '/youtrack-settings-' + (width < 500 ? 'mobile' : 'desktop') + '.png',
    })
  }

  const field = region.getByLabel('YouTrack address')
  const dialog = page.getByRole('dialog', { name: 'Authentication required' })
  async function confirm(trigger, expected) {
    await trigger.click()
    await dialog.getByLabel('Password', { exact: true }).fill(password)
    await button(dialog, 'Confirm').click()
    await region.getByText(expected, { exact: true }).waitFor()
    assert.ok(await focused(field))
  }
  const removeLocal = button(region, 'Remove local approval (' + trackers.shared + ')')
  await confirm(removeLocal, 'Local approval removed. The server configuration still allows this address.')
  await removeLocal.waitFor({ state: 'detached' })
  await badge(trackers.shared).waitFor()
  await confirm(managedRemove, 'YouTrack address removed.')
  await managedRemove.waitFor({ state: 'detached' })
  await field.fill(trackers.rejected)
  const allow = button(region, 'Allow address')
  await confirm(allow, 'Enter a valid HTTPS base URL for YouTrack.')
  assert.equal(await field.inputValue(), trackers.rejected)
  assert.equal(await field.getAttribute('aria-invalid'), 'true')
  assert.equal(await field.getAttribute('aria-describedby'), 'onespace-youtrack-url-hint onespace-youtrack-url-error')
  await checkLayout(region)
  await field.fill(trackers.added)
  await region.getByRole('alert').waitFor({ state: 'detached' })
  assert.equal(await field.getAttribute('aria-invalid'), 'false')
  assert.equal(await field.getAttribute('aria-describedby'), 'onespace-youtrack-url-hint')
  await confirm(allow, 'YouTrack address allowed.')
  await button(region, 'Remove (' + trackers.added + ')').waitFor()
  assert.equal(await field.inputValue(), '')
  assert.deepEqual(changes, [
    { url: trackers.shared, allow: false, authorization: expectedAuth },
    { url: trackers.managed, allow: false, authorization: expectedAuth },
    { url: trackers.rejected, allow: true, authorization: expectedAuth },
    { url: trackers.added, allow: true, authorization: expectedAuth },
  ])
  assert.deepEqual(confirmations, [{ password }, { password }, { password }, { password }])
  assert.deepEqual(errors, [])
  await page.close()
}

const browser = await launch()
try {
  for (const width of [320, 1440]) {
    await checkAccess(browser, width)
    console.log('Extensions catalogue passed at ' + width + 'px')
  }
  for (const width of [390, 1440]) {
    await checkAddresses(browser, width)
    console.log('YouTrack settings passed at ' + width + 'px')
  }
} finally {
  await browser.close()
}
