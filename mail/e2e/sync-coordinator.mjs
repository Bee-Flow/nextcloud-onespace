// SPDX-License-Identifier: AGPL-3.0-or-later
// Synthetic browser benchmark. Intercept every request, including the module itself.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const origin = 'http://127.0.0.1:8123'
const start = new Date('2026-01-01T00:00:00Z')
async function fixture(size, baseline, options = {}) {
	const context = await browser.newContext({ serviceWorkers: 'block' })
	const calls = []
	let release
	const pending = new Promise((resolve) => {
		release = resolve
	})
	await context.route('**/*', async (route) => {
		const url = new URL(route.request().url())
		assert.equal(url.origin, origin)
		if (url.pathname === '/coordinator.js') {
			return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../src/services/sync-coordinator.js', import.meta.url)) })
		}
		if (url.pathname === '/sync') {
			calls.push(route.request().frame().page())
			if (options.slow) {
				await pending
			}
			return route.fulfill({ status: options.fail && calls.length <= (baseline ? size : 1) ? 503 : 200, body: '' })
		}
		return route.fulfill({ contentType: 'text/html', body: '<body data-mp-weergave="mail"></body>' })
	})
	await context.clock.install({ time: start })
	await context.clock.pauseAt(new Date(+start + 1000))
	const pages = await Promise.all(Array.from({ length: size }, async () => {
		const page = await context.newPage()
		await page.goto(origin)
		return page
	}))
	await Promise.all(pages.map((page) => page.evaluate(async ({ baseline, fallback }) => {
		if (fallback) {
			Object.defineProperty(navigator, 'locks', { value: undefined })
			window.BroadcastChannel = undefined
		}
		window.refreshed = 0
		window.completed = 0
		const sync = async () => {
			const response = await fetch('/sync')
			window.completed++
			return response.ok
		}
		if (baseline) {
			// Original store.js starts one immediate refresh and one 60s timer per tab.
			let busy = false
			const poll = async () => {
				if (!busy) {
					busy = true
					await sync()
					busy = false
				}
			}
			window.begin = () => {
				poll()
				setInterval(poll, 60000)
			}
		} else {
			const { createSyncCoordinator } = await import('/coordinator.js')
			window.coordinator = createSyncCoordinator({ uid: 'example', sync, refresh: () => window.refreshed++ })
			window.begin = () => window.coordinator.request()
		}
	}, { baseline, fallback: options.fallback })))
	const advance = (ms) => context.clock.fastForward(ms)
	const sum = async (name) => (await Promise.all(pages.map((page) => page.evaluate((name) => window[name], name)))).reduce((a, b) => a + b, 0)
	const until = async (check) => {
		const end = Date.now() + 5000
		while (!await check()) {
			assert.ok(Date.now() < end, 'Timed out awaiting fixture state')
			await new Promise((resolve) => setTimeout(resolve, 20))
		}
	}
	const begin = () => Promise.all(pages.map((page) => page.evaluate(() => {
		window.begin()
	})))
	return { context, pages, calls, release, begin, advance, sum, until }
}

try {
	for (const size of [1, 3, 5, 10]) {
		for (const baseline of process.argv.includes('--baseline') ? [true] : [true, false]) {
			const { context, calls, begin, advance, sum, until } = await fixture(size, baseline)
			const count = baseline ? size : 1
			await begin()
			await until(async () => await sum('completed') >= count && (baseline || await sum('refreshed') >= size - 1))
			assert.equal(calls.length, count)
			await advance(60001)
			await until(async () => await sum('completed') >= count * 2 && (baseline || await sum('refreshed') >= (size - 1) * 2))
			assert.equal(calls.length, count * 2)
			console.log({ size, baseline, calls: calls.length, refreshed: await sum('refreshed') })
			await context.close()

			// A stalled first round fails after a full poll period. The store
			// already guards overlapping requests within each individual tab.
			const stalled = await fixture(size, baseline, { slow: true, fail: true })
			await stalled.begin()
			await stalled.until(() => stalled.calls.length === count)
			await stalled.advance(65000)
			stalled.release()
			await stalled.until(async () => await stalled.sum('completed') === count)
			await stalled.advance(4900)
			assert.equal(stalled.calls.length, count)
			assert.equal(await stalled.sum('refreshed'), 0)
			await stalled.advance(baseline ? 60000 : 5200)
			await stalled.until(async () => await stalled.sum('completed') === count * 2)
			assert.equal(stalled.calls.length, count * 2)
			console.log({ size, baseline, stalled503: count, recovery: count })
			await stalled.context.close()
		}
	}
	if (!process.argv.includes('--baseline')) {
		const interrupted = await fixture(3, false, { slow: true })
		await interrupted.begin()
		await interrupted.until(() => interrupted.calls.length === 1)
		const owner = interrupted.calls[0]
		const follower = interrupted.pages.find((page) => page !== owner)
		const syncLocked = () => follower.evaluate(async () =>
			(await navigator.locks.query()).held.some(({ name }) => name.endsWith(':sync')))
		assert.ok(await syncLocked())
		await owner.close()
		// Chromium releases Web Locks asynchronously, outside Playwright's clock.
		// Start the simulated retry only once the old owner has released its lock.
		await interrupted.until(async () => !(await syncLocked()))
		await interrupted.advance(5001)
		await interrupted.until(() => interrupted.calls.length === 2)
		assert.notEqual(interrupted.calls[0], interrupted.calls[1])
		assert.ok(await syncLocked())
		interrupted.release()
		await interrupted.context.close()

		const delayed = await fixture(3, false, { slow: true })
		await delayed.begin()
		await delayed.until(() => delayed.calls.length === 1)
		await delayed.advance(65000)
		await delayed.begin()
		assert.equal(delayed.calls.length, 1)
		delayed.release()
		await delayed.until(async () => await delayed.sum('refreshed') === 2)
		const leader = delayed.calls[0]
		await leader.close()
		delayed.pages.splice(delayed.pages.indexOf(leader), 1)
		await delayed.advance(60001)
		await delayed.until(() => delayed.calls.length === 2)
		await delayed.context.close()

		const fallback = await fixture(3, false, { fallback: true })
		await fallback.begin()
		await fallback.advance(150)
		await fallback.until(async () => await fallback.sum('refreshed') === 2)
		assert.equal(fallback.calls.length, 1)
		await fallback.context.close()

		const shell = await fixture(1, false)
		const [page] = shell.pages
		await page.evaluate(() => {
			document.body.classList.add('wp-overlaid')
			const frame = document.createElement('iframe')
			frame.inert = true
			frame.src = '/mail'
			document.body.append(frame)
		})
		const frame = page.frames().find((frame) => frame.parentFrame())
		await frame.waitForURL(origin + '/mail')
		await frame.evaluate(async () => {
			const { createSyncCoordinator } = await import('/coordinator.js')
			window.coordinator = createSyncCoordinator({ uid: 'example', sync: () => fetch('/sync'), refresh: () => {} })
			await window.coordinator.request()
		})
		await shell.advance(60001)
		assert.equal(shell.calls.length, 0)
		await page.evaluate(() => {
			document.querySelector('iframe').inert = false
		})
		await shell.until(() => shell.calls.length === 1)
		await frame.evaluate(() => {
			document.body.dataset.mpWeergave = 'agenda'
		})
		await shell.advance(65000)
		assert.equal(shell.calls.length, 1)
		await frame.evaluate(() => {
			document.body.dataset.mpWeergave = 'mail'
		})
		await shell.until(() => shell.calls.length === 2)
		await shell.context.close()
		console.log('Slow response, failover, shared backoff, storage fallback and OneSpace activation passed.')
	}
} finally {
	await browser.close()
}
