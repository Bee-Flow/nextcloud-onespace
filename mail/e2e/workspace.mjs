// SPDX-License-Identifier: AGPL-3.0-or-later
// An opt-in test for a local, seeded Nextcloud instance with the OneSpace layout enabled.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const site = new URL(process.env.ONESPACE_TEST_URL)
assert.equal(site.hostname, '127.0.0.1')
assert.ok(process.env.ONESPACE_TEST_USER && process.env.ONESPACE_TEST_PASSWORD)
const hasCalendar = !process.argv.includes('--no-calendar')
const base = site.href.replace(/\/$/, '') + '/index.php'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
	const errors = []
	const requests = []
	page.setDefaultTimeout(30000)
	page.on('pageerror', (error) => errors.push(error.name))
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
	await page.fill('input[name="user"]', process.env.ONESPACE_TEST_USER)
	await page.fill('input[name="password"]', process.env.ONESPACE_TEST_PASSWORD)
	await Promise.all([page.waitForURL((u) => !u.pathname.includes('/login')), page.click('button[type="submit"]')])
	await page.goto(base + '/apps/onespace/#/mail', { waitUntil: 'domcontentloaded' })
	const frame = page.frameLocator('#wp-stage iframe[data-wp-pane=onespace_mail]')
	const root = frame.locator('#onespace-mail')
	const mail = page.locator('#wp-rail [data-app=mail]')
	await root.locator('.rij[data-id]').first().waitFor()
	assert.equal(await mail.getAttribute('aria-current'), 'page')
	assert.equal(await root.locator('.mp-band:not([data-band])').count(), 0)
	assert.equal(await frame.locator('#wp-rail').count(), 0)
	assert.equal(await root.locator('[data-rail=agenda]').count(), Number(hasCalendar))
	assert.ok(requests.some((path) => path.endsWith('/apps/onespace/mail/postvak')))
	assert.ok(!requests.some((path) => path.includes('/apps/beeflow_mail')))
	const pageLoads = () => requests.filter((path) => path.endsWith('/apps/onespace/mail')).length
	assert.equal(pageLoads(), 1)
	if (hasCalendar) {
		await page.locator('#wp-rail [data-app=calendar]').click()
		await root.locator('[data-weergave=agenda] .zij__nieuw').waitFor()
		await mail.click()
	} else {
		await root.locator('[data-zoek=invoer]').press('Control+Shift+Digit2')
		assert.equal(await root.locator('[data-weergave=agenda]').count(), 0)
	}
	await root.locator('.rij[data-id]').first().waitFor()
	assert.equal(pageLoads(), 1)
	assert.deepEqual(errors, [])
	console.log('Embedded OneSpace Mail passed, Calendar enabled =', hasCalendar)
} finally {
	await browser.close()
}
