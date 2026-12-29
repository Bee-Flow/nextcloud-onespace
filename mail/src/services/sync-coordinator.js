// SPDX-License-Identifier: AGPL-3.0-or-later
// Elect a visible tab per round. Never keep a Web Lock while waiting for the
// next poll. Closing the owner frees the lock even during an unfinished fetch.
const MINUTE = 60000
const MAX_DELAY = 5 * MINUTE
const LEASE = 15000

/**
 * @param {number} failures consecutive failed rounds
 */
export function retryDelay(failures) {
	const ceiling = Math.min(MAX_DELAY, 10000 * 2 ** Math.min(failures - 1, 5))
	return Math.round(ceiling * (0.5 + Math.random() / 2))
}

/**
 * @param {object} options store callbacks, scoped to the signed-in user
 * @param {string} options.uid Nextcloud user ID
 * @param {() => Promise<unknown>} options.sync refresh visible mail, return false on failure
 * @param {() => Promise<unknown>} options.counters refresh counters
 * @param {(topic: string) => unknown} options.refresh read the local Mail cache only
 */
export function createSyncCoordinator({ uid, sync, counters, refresh }) {
	const root = window.OC?.webroot ?? location.pathname.split('/apps/onespace/mail')[0]
	const prefix = 'onespace.mail:sync:' + JSON.stringify([root, uid]) + ':'
	const owner = Math.random().toString(36).slice(2)
	const frame = window.frameElement
	const timers = new Map()
	const running = new Set()
	const records = new Map()
	const periods = { sync: MINUTE, counters: MAX_DELAY }
	const jobs = { sync, counters }
	let folder
	let stopped = false
	let suspended = false
	let dirty = false
	let channel
	let storage
	let locks
	try {
		if (uid) {
			storage = window.localStorage
		}
	} catch { /* Storage may be disabled in an embedded context. */ }
	try {
		if (uid) {
			locks = navigator.locks
			channel = new BroadcastChannel(prefix)
		}
	} catch { /* Storage events also deliver completion notices. */ }

	const active = () => !stopped && !suspended && !document.hidden
		&& document.body.dataset.mpWeergave !== 'agenda'
		&& !document.body.classList.contains('wp-overlaid')
		&& !frame?.matches('[inert], [hidden], [aria-hidden="true"]')

	const read = (key) => {
		try {
			return JSON.parse(storage?.getItem(prefix + key) || 'null')
		} catch {
			storage = null
			return null
		}
	}
	const write = (key, value) => {
		try {
			storage?.setItem(prefix + key, JSON.stringify(value))
		} catch {
			storage = null
		}
	}
	const schedule = (topic, delay) => {
		if (!jobs[topic] || !active()) {
			return
		}
		clearTimeout(timers.get(topic))
		timers.set(topic, setTimeout(() => request(topic), delay))
	}
	const update = (topic) => {
		if (active()) {
			Promise.resolve().then(() => refresh(topic)).catch(() => {
				dirty = true
			})
		} else {
			dirty = true
		}
	}
	const receive = (record) => {
		if (!record || stopped || record.owner === owner || !/^(sync|manual|counters|map-\d+|recover-\d+)$/.test(record.topic)) {
			return
		}
		const { topic, at, next, failures } = record
		if (!Number.isFinite(at) || !Number.isFinite(next) || next > Date.now() + MAX_DELAY + 1000
			|| records.get(topic)?.at >= at) {
			return
		}
		records.set(topic, record)
		schedule(topic, Math.max(0, next - Date.now()))
		if (!failures) {
			update(topic)
		}
	}
	const publish = (topic, failures = 0) => {
		const at = Date.now()
		const next = at + (topic.startsWith('recover-') ? 500 : (failures ? retryDelay(failures) : periods[topic] || MINUTE))
		const record = { topic, owner, at, next, failures }
		records.set(topic, record)
		write(topic, record)
		try {
			channel?.postMessage(record)
		} catch { /* The browsing context may already be closing. */ }
		schedule(topic, next - at)
	}
	// Without Web Locks this is a best-effort lease. Give concurrent claimants
	// time to settle, renew during slow responses, expire after a crashed tab.
	const fallback = async (topic, run) => {
		if (!storage) {
			return run()
		}
		const key = 'lease-' + topic
		const lease = read(key)
		if (lease?.until > Date.now() && lease.until <= Date.now() + LEASE) {
			return false
		}
		const renew = () => write(key, { owner, until: Date.now() + LEASE })
		renew()
		await new Promise((resolve) => setTimeout(resolve, 40 + Math.random() * 60))
		if (storage && read(key)?.owner !== owner) {
			return false
		}
		const heartbeat = setInterval(() => {
			if (read(key)?.owner === owner) {
				renew()
			}
		}, LEASE / 3)
		try {
			return await run()
		} finally {
			clearInterval(heartbeat)
			if (read(key)?.owner === owner) {
				write(key, null)
			}
		}
	}
	/**
	 * @param {string} topic independent poll or mailbox
	 * @param {() => Promise<unknown>} job one-shot work for a specific mailbox
	 */
	async function request(topic = 'sync', job = jobs[topic]) {
		if (!active() || !job || running.has(topic)) {
			return false
		}
		running.add(topic)
		// If another tab exits before publishing, try the lock again shortly.
		schedule(topic, storage || channel ? 5000 : periods[topic] || MINUTE)
		const subscription = jobs[topic] === job
		const run = async () => {
			if (!active() || (subscription && jobs[topic] !== job)) {
				return false
			}
			const last = read(topic) || records.get(topic)
			const remaining = last?.next - Date.now()
			if (remaining > 0 && remaining <= MAX_DELAY + 1000) {
				receive(last)
				schedule(topic, remaining)
				return false
			}
			let ok = false
			try {
				ok = await job() !== false
			} catch { /* Keep the existing list and retry after backoff. */ }
			if (!stopped) {
				publish(topic, ok ? 0 : (last?.failures || 0) + 1)
			}
			return ok
		}
		try {
			if (locks) {
				try {
					return await locks.request(prefix + topic, { ifAvailable: true }, (lock) => lock ? run() : false)
				} catch {
					locks = null
				}
			}
			return await fallback(topic, run)
		} finally {
			running.delete(topic)
			// A filter change can replace the subscription for this very same
			// folder while its previous lock request is still in flight.
			if (topic === folder && jobs[topic] !== job) {
				request(topic)
			}
		}
	}
	let visible = active()
	const visibility = () => {
		if (visible === active()) {
			return
		}
		visible = active()
		if (!visible) {
			timers.forEach(clearTimeout)
			return
		}
		if (dirty) {
			dirty = false
			update(folder || 'sync')
		}
		request()
		if (folder) {
			request(folder)
		}
		schedule('counters', 20000)
	}
	const hide = () => {
		suspended = true
		visibility()
	}
	const show = () => {
		if (suspended) {
			suspended = false
			visibility()
		}
	}
	const changed = (event) => {
		if (event.key?.startsWith(prefix) && event.newValue) {
			receive(read(event.key.slice(prefix.length)))
		}
	}
	if (channel) {
		channel.onmessage = ({ data }) => receive(data)
	}
	const observer = new MutationObserver(visibility)
	observer.observe(document.body, { attributeFilter: ['class', 'data-mp-weergave'] })
	if (frame) {
		observer.observe(frame, { attributeFilter: ['inert', 'hidden', 'aria-hidden'] })
	}
	window.addEventListener('storage', changed)
	window.addEventListener('pagehide', hide)
	window.addEventListener('pageshow', show)
	document.addEventListener('visibilitychange', visibility)
	schedule('sync', MINUTE)
	schedule('counters', 20000)
	return {
		request,
		active,
		// Follow only the currently displayed non-inbox. A favorite's one-shot
		// request competes for the same lock but never becomes a subscription.
		watchFolder(id, job) {
			if (folder) {
				clearTimeout(timers.get(folder))
				timers.delete(folder)
				delete jobs[folder]
			}
			folder = id ? 'map-' + id : null
			if (folder) {
				jobs[folder] = job
				return request(folder)
			}
		},
		notify: () => !stopped && publish('manual'),
		stop() {
			stopped = true
			timers.forEach(clearTimeout)
			observer.disconnect()
			channel?.close()
			window.removeEventListener('storage', changed)
			window.removeEventListener('pagehide', hide)
			window.removeEventListener('pageshow', show)
			document.removeEventListener('visibilitychange', visibility)
		},
	}
}
