import axe from 'axe-core'
// SPDX-License-Identifier: AGPL-3.0-or-later
// Run after npm run build. All requests stay inside Playwright.
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const account = { id: 1, name: 'Test', emailAddress: 'test@example.test' }
const inbox = { databaseId: 7, accountId: 1, name: 'INBOX', specialUse: ['inbox'], unread: 0 }
const message = {
	databaseId: 42,
	mailboxId: 7,
	subject: 'Test message',
	dateInt: 1770000000,
	flags: { seen: true, important: true },
	tags: {},
	from: [{ email: 'alex@example.test', label: 'Alex' }],
	to: [],
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
	for (const { version, enabled = false, preloaded = false, unavailable = false } of [
		{ version: '6.0.0', enabled: true, preloaded: true },
		{ version: '5.13.6', enabled: true },
		{ version: '6.0.0', enabled: true, unavailable: true },
		{ version: '6.0.0' },
		{ version: '6.0.0-rc.2' },
		{ version: '6.1.0' },
		{ version: null },
	]) {
		const page = await browser.newPage()
		const errors = []
		const paths = []
		page.on('pageerror', (error) => errors.push(error.message))
		page.on('console', (entry) => {
			if (entry.type() === 'error' && entry.text().includes('used without setting / replacing')) errors.push('Missing app metadata')
		})
		const fast = enabled && !unavailable
		const state = Buffer.from(JSON.stringify({ mail: version, fastMail: enabled, bundles: enabled, localSearch: false })).toString('base64')
		const result = { ...message, subject: 'Matching message' }
		if (preloaded) {
			await page.clock.install()
		}
		await page.route('**/*', (route) => {
			const url = new URL(route.request().url())
			const path = url.pathname.replace(/^\/index\.php/, '')
			paths.push(path)
			if (path === '/') {
				return route.fulfill({
					contentType: 'text/html',
					body: `<!doctype html><html lang="nl" data-locale="nl_NL"><head data-requesttoken="fixture"><title>Mail</title><link rel="stylesheet" href="/css/mail.css"></head>
						<body class="${preloaded ? 'wp-overlaid' : ''}"><input type="hidden" id="initial-state-onespace-apps" value="${state}">
						<div id="onespace-mail"></div><script type="module" src="/js/mail.js"></script></body></html>`,
				})
			}
			if (/^\/js\/[\w.-]+\.js$/.test(path)) {
				return route.fulfill({ path: fileURLToPath(new URL('../../onespace' + path, import.meta.url)), contentType: 'text/javascript' })
			}
			if (/^\/css\/[\w.-]+\.css$/.test(path)) {
				return route.fulfill({ path: fileURLToPath(new URL('../../onespace' + path, import.meta.url)), contentType: 'text/css' })
			}
			if (unavailable && ['/apps/onespace/mail/postvak', '/apps/onespace/mail/zoeken'].includes(path)) {
				return route.fulfill({ status: 503, json: {} })
			}
			const responses = {
				'/apps/onespace/mail/postvak': {
					sortering: 'newest',
					tags: [],
					perAccount: { 1: { mailboxes: [inbox], mapId: 7, berichten: [message], syncIds: [42], limiet: 30, mappenVerversen: false } },
				},
				'/apps/onespace/mail/zoeken': { perMap: { 7: [result] } },
				'/apps/mail/api/accounts': [account],
				'/apps/mail/api/mailboxes': { mailboxes: [inbox] },
				'/apps/mail/api/messages': [url.searchParams.get('filter')?.includes('message') ? result : message],
				'/apps/mail/api/messages/42/body': { body: 'Fixture body' },
				'/apps/mail/api/mailboxes/7/sync': { newMessages: [], changedMessages: [], vanishedMessages: [], stats: { unread: 0 } },
			}
			return route.fulfill({ json: responses[path] ?? [] })
		})
		await page.goto('https://mail.example.test/')
		if (preloaded) {
			await page.locator('.mp-toestand[aria-busy="true"]').waitFor({ timeout: 5000 })
			await page.clock.fastForward(310000)
			assert.deepEqual(paths.filter((path) => path.startsWith('/apps/')), [])
			await page.evaluate(() => document.body.classList.remove('wp-overlaid'))
		}
		await page.locator('.mp-kop, .mp-toestand[role="alert"]').waitFor({ timeout: 5000 })
		assert.deepEqual(errors, [])
		if (version === null) {
			assert.ok(await page.locator('.mp-toestand[role="alert"]').isVisible())
			assert.ok(!paths.includes('/apps/mail/api/accounts'))
		} else {
			await page.locator('.rij').filter({ hasText: message.subject }).click({ timeout: 4000 })
			await page.getByText('Fixture body', { exact: true }).waitFor({ timeout: 4000 })
			const banner = page.locator('.mp-band:not([data-band])')
			if (['5.13.6', '6.0.0'].includes(version)) {
				assert.equal(await banner.count(), 0, version)
			} else {
				assert.ok((await banner.innerText({ timeout: 2000 })).includes(version))
				assert.equal(await banner.getAttribute('role'), 'status')
				await page.addScriptTag({ content: axe.source })
				const violations = await banner.evaluate(async (element) => (await window.axe.run(element)).violations)
				assert.deepEqual(violations, [])
			}
			assert.equal(paths.filter((path) => path === '/apps/mail/api/accounts').length, 1)
			assert.equal(paths.includes('/apps/onespace/mail/postvak'), enabled)
			assert.equal(paths.includes('/apps/mail/api/mailboxes'), !fast)
			assert.equal(paths.includes('/apps/mail/api/messages'), !fast)

			const search = page.locator('[data-zoek="invoer"]')
			const start = paths.length
			await search.fill('message')
			await search.press('Enter')
			await page.locator('.rij').filter({ hasText: result.subject }).waitFor({ timeout: 4000 })
			const searched = paths.slice(start)
			assert.equal(searched.includes('/apps/onespace/mail/zoeken'), enabled)
			assert.equal(searched.includes('/apps/mail/api/messages'), !fast)
			assert.ok(!paths.includes('/apps/onespace/mail/search'))
		}
		assert.deepEqual(errors, [])
		console.log('OK', { version, enabled, preloaded, unavailable })
		await page.close()
	}
} finally {
	await browser.close()
}
