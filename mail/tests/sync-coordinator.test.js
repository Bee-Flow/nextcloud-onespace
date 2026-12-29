// SPDX-License-Identifier: AGPL-3.0-or-later
import axios from '@nextcloud/axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { berichten, postvak } from '../src/services/api.js'
import { createSyncCoordinator, retryDelay } from '../src/services/sync-coordinator.js'

vi.mock('@nextcloud/axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }))
vi.mock('@nextcloud/router', () => ({ generateUrl: (path) => path, generateOcsUrl: (path) => path }))

beforeEach(() => {
	vi.useFakeTimers()
	vi.stubGlobal('window', Object.assign(new EventTarget(), { OC: { webroot: '/cloud' } }))
	vi.stubGlobal('document', Object.assign(new EventTarget(), { body: { dataset: {}, classList: new Set() } }))
	document.body.classList.contains = () => false
	vi.stubGlobal('navigator', {})
	vi.stubGlobal('BroadcastChannel', undefined)
	vi.stubGlobal('MutationObserver', class {
		observe() {}
		disconnect() {}
	})
})

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	vi.useRealTimers()
})

describe('OneSpace Mail sync coordination', () => {
	it('keeps one local poll without shared APIs and pauses on hide, pagehide and stop', async () => {
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new Error('disabled')
			},
		})
		const sync = vi.fn()
		const counters = vi.fn()
		const tab = createSyncCoordinator({ uid: 'a', sync, counters })
		await Promise.all([tab.request(), tab.request()])
		await vi.advanceTimersByTimeAsync(20000)
		expect(counters).toHaveBeenCalledOnce()
		document.hidden = true
		document.dispatchEvent(new Event('visibilitychange'))
		await vi.advanceTimersByTimeAsync(300000)
		expect(sync).toHaveBeenCalledOnce()
		document.hidden = false
		document.dispatchEvent(new Event('visibilitychange'))
		await vi.advanceTimersByTimeAsync(1)
		expect(sync).toHaveBeenCalledTimes(2)
		window.dispatchEvent(new Event('pagehide'))
		await vi.advanceTimersByTimeAsync(60001)
		expect(sync).toHaveBeenCalledTimes(2)
		window.dispatchEvent(new Event('pageshow'))
		await vi.advanceTimersByTimeAsync(1)
		expect(sync).toHaveBeenCalledTimes(3)
		tab.stop()
		expect(vi.getTimerCount()).toBe(0)
		expect(await tab.request()).toBe(false)
	})

	it('isolates installations, users and folders while sharing only scheduling metadata', async () => {
		const store = new Map()
		window.localStorage = { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) }
		navigator.locks = { request: (key, options, run) => run(true) }
		const sync = vi.fn()
		const refresh = vi.fn()
		const tab = (uid) => createSyncCoordinator({ uid, sync, refresh })
		const first = tab('a')
		await first.request()
		const second = tab('a')
		await second.request()
		expect(sync).toHaveBeenCalledOnce()
		expect(refresh).toHaveBeenCalledWith('sync')
		await tab('b').request()
		window.OC.webroot = '/other'
		await tab('a').request()
		expect(sync).toHaveBeenCalledTimes(3)
		await first.request('map-4', sync)
		await second.request('map-4', sync)
		await second.request('map-5', sync)
		expect(sync).toHaveBeenCalledTimes(5)
		for (const record of store.values()) {
			expect(Object.keys(JSON.parse(record)).sort()).toEqual(['at', 'failures', 'next', 'owner', 'topic'])
		}
	})

	it('keeps both visible folders current with one fixed inbox winner, including favorites', async () => {
		const store = new Map()
		window.localStorage = { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) }
		navigator.locks = { request: (key, options, run) => run(true) }
		const inbox = vi.fn()
		const projects = vi.fn()
		const archive = vi.fn()
		const first = createSyncCoordinator({ uid: 'a', sync: inbox, refresh: vi.fn() })
		const second = createSyncCoordinator({ uid: 'a', sync: vi.fn(), refresh: vi.fn() })
		await first.request()
		await second.request()
		await first.watchFolder(4, projects)
		await second.watchFolder(5, archive)
		const favorite = vi.fn()
		for (let i = 0; i < 3; i++) {
			await vi.advanceTimersByTimeAsync(60000)
			await first.request('map-5', favorite)
		}
		expect(inbox).toHaveBeenCalledTimes(4)
		expect(projects).toHaveBeenCalledTimes(4)
		expect(archive).toHaveBeenCalledTimes(4)
		expect(favorite).not.toHaveBeenCalled()
		second.watchFolder()
		await vi.advanceTimersByTimeAsync(60000)
		expect(archive).toHaveBeenCalledTimes(4)
		expect(projects).toHaveBeenCalledTimes(5)
		await second.watchFolder(4, projects)
		await vi.advanceTimersByTimeAsync(60000)
		expect(projects).toHaveBeenCalledTimes(6)
		first.stop()
		second.stop()
		expect(vi.getTimerCount()).toBe(0)
	})

	it('replaces a pending folder lock on navigation without reviving an obsolete view', async () => {
		const gate = Promise.withResolvers()
		navigator.locks = { request: async (key, options, run) => {
			await gate.promise
			return run(true)
		} }
		const old = vi.fn()
		const current = vi.fn()
		const tab = createSyncCoordinator({ uid: 'a', sync: vi.fn(), refresh: vi.fn() })
		const pending = tab.watchFolder(4, old)
		tab.watchFolder()
		tab.watchFolder(4, current)
		gate.resolve()
		await pending
		await vi.advanceTimersByTimeAsync(60000)
		expect(old).not.toHaveBeenCalled()
		expect(current).toHaveBeenCalledTimes(2)
		tab.stop()
	})

	it('requests folder counts separately and does not initialize an uncached follower folder', async () => {
		axios.post.mockResolvedValueOnce({ data: { tellers: { 7: 3 }, perAccount: {} } })
		expect(await postvak(false, true, { limiet: 30, tellers: true })).toMatchObject({ tellers: { 7: 3 } })
		expect(axios.post.mock.calls[0][1]).toMatchObject({ limiet: 30, tellers: true })
		const miss = { response: { status: 400, data: 'not cached' } }
		axios.get.mockRejectedValueOnce(miss)
		await expect(berichten(7, { pogingen: 0, geenBeginSync: true })).rejects.toBe(miss)
		expect(axios.post).toHaveBeenCalledOnce()
	})

	it('backs off after thrown and reported failures and restores normal cadence after success', async () => {
		vi.spyOn(Math, 'random').mockReturnValue(0)
		const sync = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(false)
		const tab = createSyncCoordinator({ uid: 'a', sync })
		await tab.request()
		await vi.advanceTimersByTimeAsync(14999)
		expect(sync).toHaveBeenCalledTimes(2)
		await vi.advanceTimersByTimeAsync(60000)
		expect(sync).toHaveBeenCalledTimes(3)
		await vi.advanceTimersByTimeAsync(1)
		expect(sync).toHaveBeenCalledTimes(4)
		expect(retryDelay(100)).toBe(150000)
		vi.mocked(Math.random).mockReturnValue(0.9999999)
		expect(retryDelay(100)).toBe(300000)
	})
})
