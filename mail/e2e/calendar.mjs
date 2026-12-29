// SPDX-License-Identifier: AGPL-3.0-or-later
// Run only on an isolated local fixture without the Mail or Calendar app.
// Create one event in the fixture user's own calendar and remove that event after the test.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright'

const site = new URL(process.env.ONESPACE_TEST_URL)
const user = process.env.ONESPACE_TEST_USER
assert.equal(site.hostname, '127.0.0.1')
assert.ok(user && process.env.ONESPACE_TEST_PASSWORD)
const base = site.href.replace(/\/$/, '') + '/index.php'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const title = 'OneSpace test ' + randomUUID()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const page = await context.newPage()
const requests = []
const errors = []
try {
	page.setDefaultTimeout(20000)
	page.on('pageerror', (e) => errors.push(e.name))
	page.on('console', (entry) => {
		if (entry.type() === 'error' && entry.text().includes('used without setting / replacing')) errors.push('Missing app metadata')
	})
	await page.route('**/*', (route) => {
		const url = new URL(route.request().url())
		if (url.origin !== site.origin) return route.abort()
		requests.push(url.pathname)
		return route.continue()
	})
	await page.goto(base + '/login')
	await page.fill('input[name="user"]', user)
	await page.fill('input[name="password"]', process.env.ONESPACE_TEST_PASSWORD)
	await Promise.all([page.waitForURL((u) => !u.pathname.includes('/login')), page.click('button[type="submit"]')])
	await page.goto(base + '/apps/onespace/#/calendar', { waitUntil: 'domcontentloaded' })
	const pane = page.frameLocator('#wp-stage iframe[data-wp-pane=onespace_calendar]')
	await pane.locator('.zij__nieuw').click()
	assert.equal(await page.locator('#wp-rail [data-app=mail]').count(), 0)
	await pane.locator('.bewerk__titel').fill(title)
	const result = page.waitForResponse((response) =>
		response.request().method() === 'PUT' && response.url().endsWith('.ics') && response.status() === 201)
	await pane.locator('.bewerk__vorm button[type=submit]').click()
	const saved = await result
	assert.equal(new URL(saved.url()).origin, site.origin)
	assert.ok(new URL(saved.url()).pathname.includes('/remote.php/dav/calendars/' + encodeURIComponent(user) + '/'))
	const created = saved.url()
	await page.goto(base + '/apps/onespace/calendar#/agenda/lijst', { waitUntil: 'domcontentloaded' })
	await page.getByText(title, { exact: true }).first().waitFor()
	assert.ok(!requests.some((path) => /\/apps\/(?:onespace\/mail|mail|calendar|beeflow_mail)(?:\/|$)/.test(path)))
	const stored = await page.request.get(created)
	assert.ok((await stored.text()).includes('SUMMARY:' + title))
	// Follow the same date and DAV occurrence fragment used by My day.
	const date = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'))
	const eventLink = base + '/apps/onespace/calendar#/agenda/dag/' + date + '/' + Date.now() + '/' + encodeURIComponent(new URL(created).pathname)
	await page.goto('about:blank')
	await page.goto(eventLink, { waitUntil: 'domcontentloaded' })
	await page.locator('.kaart').filter({ hasText: title }).waitFor()
	assert.ok(!requests.some((path) => /\/apps\/(?:onespace\/mail|mail|calendar|beeflow_mail)(?:\/|$)/.test(path)))
	// Both editors start at the same revision. A stale save must not overwrite
	// the winning tab, even when the editor stays open during a refresh.
	const edit = '.kaart__acties button[aria-label="Edit event"],.kaart__acties button[aria-label="Afspraak bewerken"]'
	const save = '.bewerk__vorm button[type=submit]'
	const updated = title + ' updated'
	await page.locator(edit).click()
	await page.locator('.bewerk__titel').fill(title + ' stale')
	const second = await page.context().newPage()
	await second.route('**/*', (route) => new URL(route.request().url()).origin === site.origin ? route.continue() : route.abort())
	await second.goto(eventLink, { waitUntil: 'domcontentloaded' })
	await second.locator(edit).click()
	await second.locator('.bewerk__titel').fill(updated)
	const write = (tab) => tab.waitForResponse((r) => r.request().method() === 'PUT' && r.url() === created)
	const next = write(second)
	await second.locator(save).click()
	assert.ok((await next).ok())
	await second.locator('.bewerk__titel').waitFor({ state: 'detached' })
	await second.close()
	const stale = write(page)
	await page.locator(save).click()
	assert.equal((await stale).status(), 412)
	await page.getByText(/event changed elsewhere|afspraak is ergens anders gewijzigd/i).waitFor()
	assert.equal(await page.locator('.bewerk__titel').inputValue(), title + ' stale')
	assert.ok((await (await page.request.get(created)).text()).includes('SUMMARY:' + updated))
	await page.goto('about:blank')
	await page.goto(eventLink, { waitUntil: 'domcontentloaded' })
	await page.locator('.kaart').filter({ hasText: updated }).waitFor()
	const deletion = page.waitForResponse((response) =>
		response.request().method() === 'DELETE' && response.url() === created)
	await page.locator('.kaart__acties button[aria-label="Delete event"],.kaart__acties button[aria-label="Afspraak verwijderen"]').click()
	assert.ok((await deletion).ok())
	await page.getByText(updated, { exact: true }).first().waitFor({ state: 'detached' })
	assert.deepEqual(errors, [])
	console.log('Standalone DAV calendar passed creation, deep linking, concurrent edit protection and deletion')
} finally {
	await browser.close()
}
