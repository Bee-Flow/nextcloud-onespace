// SPDX-License-Identifier: AGPL-3.0-or-later
import { beforeEach, expect, it, vi } from 'vitest'
import { filterAfzender } from '../src/services/api.js'
import { laadLijst, meld, staat } from '../src/store.js'
import { altijdVanAfzender } from '../src/acties.js'

vi.mock('../src/services/api.js', () => ({ filterAfzender: vi.fn(), zetLabel: vi.fn(), wisLabel: vi.fn() }))
vi.mock('../src/services/datum.js', () => ({}))
vi.mock('../src/services/dialoog.js', () => ({}))
vi.mock('../src/services/l10n.js', () => ({ t: (tekst) => tekst }))
vi.mock('../src/services/opvolg.js', () => ({}))
vi.mock('../src/services/sieve.js', () => ({}))
vi.mock('../src/store.js', () => ({
	staat: { labels: [], vk: {}, lijst: { items: [] }, open: { draad: [] } },
	mijnAdressen: () => [],
	beperkt: async (items, _, doe) => Promise.all(items.map(doe)),
	meld: vi.fn(),
	laadLijst: vi.fn(),
}))

beforeEach(() => vi.resetAllMocks())

it.each(['overige', null])('restores the server’s previous sender priority of %s on the first undo', async (vorigePrioriteit) => {
	const email = 'contact@example.invalid'
	const bericht = { databaseId: 1, from: [{ email }], flags: { important: false } }
	staat.lijst.items = [bericht]
	filterAfzender.mockResolvedValueOnce({ vorigePrioriteit, afzenders: [{ email, prioriteit: 'prioriteit' }] })

	await altijdVanAfzender(true, [bericht])
	expect(filterAfzender).toHaveBeenNthCalledWith(1, email, 'prioriteit')
	expect(bericht.flags.important).toBe(true)

	await meld.mock.lastCall[1].actie.doe()
	expect(filterAfzender).toHaveBeenNthCalledWith(2, email, vorigePrioriteit)
	expect(bericht.flags.important).toBe(false)
	expect(laadLijst).toHaveBeenCalledOnce()
})
