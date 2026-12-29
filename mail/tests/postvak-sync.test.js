import axios from '@nextcloud/axios'
// SPDX-License-Identifier: AGPL-3.0-or-later
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { berichten, postvak, syncMap } from '../src/services/api.js'

vi.mock('@nextcloud/axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }))
vi.mock('@nextcloud/router', () => ({ generateUrl: (pad) => pad, generateOcsUrl: (pad) => pad }))

const antwoord = { status: 200, data: { stats: { unread: 2 } } }
beforeEach(() => {
	vi.resetAllMocks()
	axios.post.mockResolvedValue(antwoord)
})

describe('postvak openen en verversen', () => {
	it('laat een gestarte sync afronden en slaat verouderde wachtenden over', async () => {
		const eerste = Promise.withResolvers()
		axios.post.mockReturnValueOnce(eerste.promise)
		const a = new AbortController()
		const b = new AbortController()
		const lopend = syncMap(4, [1], { wachtSignaal: a.signal })
		await Promise.resolve()
		a.abort()
		const overbodig = syncMap(4, [2], { wachtSignaal: b.signal })
		const laatste = syncMap(4, [3])
		b.abort()
		expect(axios.post).toHaveBeenCalledTimes(1)
		expect(axios.post.mock.calls[0][2]).toMatchObject({ timeout: 45000, signal: undefined })
		eerste.resolve(antwoord)
		await expect(lopend).resolves.toBe(antwoord.data)
		await expect(overbodig).rejects.toMatchObject({ name: 'AbortError' })
		await expect(laatste).resolves.toBe(antwoord.data)
		expect(axios.post.mock.calls.map(([, body]) => body.ids)).toEqual([[1], [3]])
	})

	it('blokkeert een andere inbox niet en geeft de wachtrij na een fout vrij', async () => {
		const eerste = Promise.withResolvers()
		axios.post.mockReturnValueOnce(eerste.promise)
		const lopend = syncMap(4, [11])
		const ander = syncMap(6, [12])
		await expect(ander).resolves.toBe(antwoord.data)
		const volgende = syncMap(4, [13])
		eerste.reject(new Error('verbinding verbroken'))
		await expect(lopend).rejects.toThrow('verbinding verbroken')
		await expect(volgende).resolves.toBe(antwoord.data)
	})

	it('geeft een bezet postvak direct aan de herstelregeling van de lijst door', async () => {
		axios.post.mockResolvedValueOnce({ status: 409 })
		await expect(syncMap(4, [8], { pogingen: 0 })).rejects.toMatchObject({ response: { status: 409 } })
		expect(axios.post).toHaveBeenCalledTimes(1)
		expect(axios.post.mock.calls[0][1]).toEqual({ ids: [8], init: false })
		axios.get.mockRejectedValueOnce({ response: { status: 409 } })
		await expect(berichten(4, { pogingen: 0 })).rejects.toMatchObject({ response: { status: 409 } })
		expect(axios.get).toHaveBeenCalledTimes(1)
		expect(axios.get.mock.calls[0][1].timeout).toBe(30000)
	})

	it('stuurt alleen de lijstkeuze mee en valt bij vertraagde cache terug op Mail', async () => {
		const { signal } = new AbortController()
		axios.post.mockRejectedValueOnce(new Error('timeout'))
		await expect(postvak(false, true, { mapId: 7, overige: true, limiet: 60, signal })).resolves.toBeNull()
		expect(axios.post).toHaveBeenCalledWith('/apps/onespace/mail/postvak', { prioriteit: false, gesprekken: true, overige: true, mapId: 7, limiet: 60 }, { timeout: 1500, signal })
	})
})
