// SPDX-License-Identifier: AGPL-3.0-or-later
// Run against a local build. All requests are intercepted, including JS and CSS.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const read = (path) => readFile(new URL('../../' + path, import.meta.url), 'utf8')
const axe = await read('node_modules/axe-core/axe.min.js')
const origin = 'http://127.0.0.1:8123'
const user = { uid: 'demo', naam: 'Sam Morgan', email: 'sam@example.org' }
const account = { id: 1, name: user.naam, emailAddress: user.email, aliases: [] }
const mailbox = { accountId: 1, databaseId: 12, name: 'INBOX', specialUse: ['inbox'], unread: 0, syncInBackground: true }
const mailboxes = [mailbox, { ...mailbox, name: 'Projects', databaseId: 13, specialUse: [] }]
const address = 'alex@example.org'
const message = {
	databaseId: 42,
	mailboxId: 12,
	subject: 'Spring launch plan',
	dateInt: Math.floor(Date.now() / 1000),
	from: [{ label: 'Alex Lee', email: address }],
	to: [{ label: user.naam, email: user.email }],
	flags: { seen: true },
	tags: [],
	cc: [],
	bcc: [],
	previewText: 'Here is the revised plan for the spring launch.',
}
const initial = { apps: { mail: '6.0.0', localSearch: true, fastMail: true, bundles: true }, gebruiker: user }
const html = `<!doctype html><html lang="en"><head data-requesttoken="fixture"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{margin:0;height:100dvh;font:14px/1.45 system-ui;--color-main-text:#20242a;--color-main-background:white;--color-text-maxcontrast:#525b66;
--color-primary-element:#00639a;--color-primary-element-text:white;--color-background-dark:#e7edf2;--color-border-dark:#a8b2bc;--color-border:#d1d9df}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}button,ul{margin:0}button{border:none;background:none}a{color:inherit}
@media(prefers-color-scheme:dark){body{color-scheme:dark;--color-main-text:#ebedf1;--color-main-background:#1b222a;--color-text-maxcontrast:#bdc7da;--color-primary-element:#8aceff;--color-primary-element-text:#162536;--color-background-dark:#27313c;--color-border-dark:#667485;--color-border:#3c4855}}
</style><link rel="stylesheet" href="/css/mail.css"></head><body>
<div id="onespace-mail"></div><script type="module" src="/js/mail.js"></script></body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
	for (const [mode, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844], ['dark', 1024, 800]]) {
		const page = await browser.newPage({ viewport: { width, height }, colorScheme: mode === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce', serviceWorkers: 'block' })
		page.setDefaultTimeout(5000)
		const errors = []
		page.on('pageerror', (error) => errors.push(error.message))
		const searches = []
		const remote = []
		let delegated = false
		const folders = Promise.withResolvers()
		const shared = { ...message, databaseId: 99, mailboxId: 27, subject: 'Delegated appointment' }
		await page.addInitScript(({ initial }) => {
			window.OC = { webroot: '', config: {}, currentUser: 'demo' }
			window._nc_initial_state = new Map(Object.entries(initial).map(([key, value]) => ['#initial-state-onespace-' + key, value]))
		}, { initial })
		await page.route('**/*', async (route) => {
			const request = route.request()
			const url = new URL(request.url())
			assert.equal(url.origin, origin)
			const path = url.pathname.replace(/^\/index\.php/, '')
			if (/^\/(js|css)\/[\w.-]+\.(js|css)$/.test(path)) {
				return route.fulfill({ contentType: path.endsWith('css') ? 'text/css' : 'text/javascript', body: await read('onespace' + path) })
			}
			if (request.isNavigationRequest()) {
				return route.fulfill({ contentType: 'text/html', body: html })
			}
			if (path === '/apps/onespace/mail/search') {
				assert.equal(request.method(), 'POST')
				const body = request.postDataJSON()
				searches.push(body)
				const query = body.query
				const chips = Array.from(query.matchAll(/from:\S+/g), ([text]) => ({ text, start: query.indexOf(text), end: query.indexOf(text) + text.length }))
				return route.fulfill({ json: { items: [message], chips, suggestions: [address], partial: true, next: null } })
			}
			if (path.endsWith('/messages') && url.searchParams.get('filter')) {
				remote.push(url.searchParams.get('filter'))
			}
			if (delegated && path.endsWith('/messages/99')) return route.fulfill({ json: shared })
			if (delegated && path.endsWith('/mailboxes') && url.searchParams.get('accountId') === '2') {
				await folders.promise
				return route.fulfill({ json: { mailboxes: [{ ...mailbox, accountId: 2, databaseId: 27 }] } })
			}
			const responses = {
				accounts: delegated ? [account, { ...account, id: 2, name: 'Shared', emailAddress: 'shared@example.test' }] : [account],
				mailboxes: { mailboxes },
				messages: [message],
				postvak: { tags: [], sortering: 'newest', perAccount: { 1: { mailboxes, mapId: 12, berichten: [message], syncIds: [42], limiet: 30, mappenVerversen: false } } },
				sync: { newMessages: [], changedMessages: [], vanishedMessages: [], stats: { unread: 0 } },
			}
			return route.fulfill({ json: responses[path.split('/').at(-1)] ?? [] })
		})
		const audit = async () => {
			const failures = await page.evaluate(async () => {
				const result = await window.axe.run('.zoek', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
				return result.violations.map((v) => [v.id, v.nodes.map((node) => [node.target, node.failureSummary])])
			})
			assert.deepEqual(failures, [])
		}
		try {
			await page.goto(origin + '/index.php/apps/onespace/mail/')
			await page.evaluate(axe)
			const field = page.locator('[data-zoek="invoer"]')
			const query = '"Spring launch"  from:al'
			await field.fill(query)
			await page.locator('#zoek-adressen').waitFor()
			await field.press('ArrowDown')
			assert.equal(await field.getAttribute('aria-activedescendant'), 'zoek-adres-0')
			await audit()
			await field.press('Escape')
			assert.equal(await field.inputValue(), query)
			await field.press('ArrowUp')
			await field.press('Enter')
			const complete = '"Spring launch"  from:' + address
			await page.getByText('from:' + address, { exact: true }).waitFor()
			assert.equal(await field.inputValue(), complete)
			assert.equal(searches.at(-1).query, complete)
			assert.deepEqual(searches.at(-1).folders, [12, 13])
			await page.locator('[data-zoek="scope"]').selectOption('folder')
			await page.locator('[data-chip="beperkt"]').waitFor()
			await page.locator('[data-zoek="sort"]').selectOption('date')
			await page.locator('[data-zoek="remote"]').waitFor()
			await audit()
			assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
			assert.deepEqual(searches.at(-1).folders, [12])
			assert.equal(searches.at(-1).sort, 'date')
			await page.locator('[data-chip^="deel-"] button').click()
			assert.equal(await field.inputValue(), '"Spring launch"  ')
			await page.locator('[data-zoek="filters"]').click()
			await page.locator('[data-zoek="onderwerp"]').fill('plan')
			await page.locator('[data-zoek="zoek"]').click()
			await page.locator('[data-chip="onderwerp"]').waitFor()
			assert.equal(await field.inputValue(), '"Spring launch"  ')
			assert.equal(remote.length, 0)
			const serverRequest = page.waitForRequest((request) => request.url().includes('/messages?'))
			await page.locator('[data-zoek="remote"]').click()
			await serverRequest
			assert.equal(searches.at(-1).filters.onderwerp, 'plan')
			await page.locator('[data-zoek="remote"]').waitFor({ state: 'hidden' })
			await field.fill('New search')
			await page.locator('[data-zoek="scope"]').waitFor()
			await page.locator('[data-zoek="remote"]').waitFor()
			assert.equal(searches.at(-1).query, 'New search')
			assert.ok(remote.length > 0)
			await field.fill('from:ada')
			await page.locator('[data-zoek="remote"]').waitFor()
			const fallback = page.waitForRequest((request) => new URL(request.url()).searchParams.get('filter')?.includes('from:ada'))
			await page.locator('[data-zoek="remote"]').click()
			await fallback
			await page.locator('[data-chip="van"]').waitFor()
			if (mode === 'desktop') {
				delegated = true
				await page.goto('about:blank')
				const envelope = page.waitForResponse((response) => response.url().endsWith('/messages/99'))
				await page.goto(origin + '/index.php/apps/onespace/mail/#/mail/message/99', { waitUntil: 'domcontentloaded' })
				await (await envelope).finished()
				await page.locator('.mp-kop').waitFor()
				assert.equal(new URL(page.url()).hash, '#/mail/message/99')
				folders.resolve()
				await page.locator('.lees__onderwerp').filter({ hasText: shared.subject }).waitFor({ timeout: 8000 })
				assert.equal(new URL(page.url()).hash, '#/mail')
			}
			assert.deepEqual(errors, [])
			console.log({ mode, searches: searches.length, remote: remote.length, axe: 'passed' })
		} catch (error) {
			console.error(errors, searches, await page.locator('body').innerText())
			throw error
		} finally {
			await page.close()
		}
	}
} finally {
	await browser.close()
}
