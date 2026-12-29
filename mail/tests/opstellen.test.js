// SPDX-License-Identifier: AGPL-3.0-or-later
// Review 30-11: de levenscyclus van een concept (OP1, OP6, OP8)
import { beforeEach, describe, expect, it, vi } from 'vitest'

const api = vi.hoisted(() => {
	const namen = ['maakConcept', 'wijzigConcept', 'verwijderConcept', 'conceptNaarMap', 'conceptNaarUitgaand', 'maakUitgaand', 'wijzigUitgaand', 'verstuurUitgaand', 'verwijderUitgaand', 'verwijder', 'syncMap', 'berichten', 'inhoud', 'htmlTekst']
	return { ...Object.fromEntries(namen.map((n) => [n, vi.fn()])), foutTekst: (e) => e.message }
})
const staat = vi.hoisted(() => ({
	smal: false,
	vk: { leesvenster: 'rechts', ongedaanSeconden: 10 },
	weergave: { soort: 'map' },
	opstellers: [],
	mappen: {},
	open: { id: null, inhoud: {} },
	lijst: { items: [] },
	accounts: [{ id: 1, draftsMailboxId: 7 }, { id: 2, draftsMailboxId: 8 }],
}))
vi.mock('../src/services/api.js', () => api)
vi.mock('../src/services/l10n.js', () => ({ t: (s) => s }))
vi.mock('../src/services/datum.js', () => ({ volleDatum: String }))
vi.mock('../src/services/tekst.js', () => {
	const zelf = (s) => s || ''
	return { escapeHtml: zelf, htmlNaarTekst: zelf, kaleTekst: zelf, mailTekst: zelf, merkDelen: zelf, metVoorvoegsel: zelf, schoonHtml: zelf, schoonOpstelHtml: zelf, tekstNaarHtml: zelf, verzendHtml: zelf, zonderExterneBronnen: zelf }
})
vi.mock('../src/store.js', () => ({
	accountVan: () => staat.accounts[0],
	GEEN_IDS: [-1],
	laadUitgaand: vi.fn(),
	meld: vi.fn(),
	meldFout: vi.fn(),
	mijnAdressen: () => [],
	rolVan: () => '',
	sluitBericht: vi.fn(),
	staat,
	standaardAccount: () => staat.accounts[0],
	uitLijst: vi.fn(),
	ververs: vi.fn(),
}))

const { bewaarConcept, bewerkUitgaand, IN_DE_WACHT, nieuwBericht, sluitOpsteller, verstuur } = await import('../src/opstellen.js')
const { ververs } = await import('../src/store.js')
const weg = () => Object.assign(new Error('weg'), { response: { status: 404 } })
const bron = { databaseId: 55, mailboxId: 7, subject: 'S', to: [] }
const uit = (velden) => ({ id: 9, accountId: 1, subject: 'S', bodyHtml: 'x', sendAt: Math.floor(Date.now() / 1000) + 3600, ...velden })

beforeEach(() => {
	vi.clearAllMocks()
	vi.useRealTimers()
	staat.opstellers.length = 0
	for (const f of Object.values(api)) {
		f.mockReset?.()
	}
	api.maakConcept.mockResolvedValue({ id: 3, attachments: [] })
	api.wijzigConcept.mockResolvedValue({ id: 3, attachments: [] })
	api.conceptNaarMap.mockResolvedValue()
	api.conceptNaarUitgaand.mockResolvedValue({ id: 9 })
	api.wijzigUitgaand.mockResolvedValue({ id: 9 })
	api.verwijder.mockResolvedValue()
	api.foutTekst = (e) => e.message
})

describe('concept', () => {
	it('vraagt na de bevestiging alleen een nieuwe controle van de juiste conceptmap', async () => {
		const o = nieuwBericht({ onderwerp: 'Concept voor account twee', gewijzigd: true })
		o.accountId = 2
		const verplaatst = Promise.withResolvers()
		api.conceptNaarMap.mockReturnValueOnce(verplaatst.promise)
		const gesloten = sluitOpsteller(o, 'tekst')
		await vi.waitFor(() => expect(api.conceptNaarMap).toHaveBeenCalledOnce())
		expect(ververs).not.toHaveBeenCalled()
		verplaatst.resolve()
		await gesloten
		expect(ververs).toHaveBeenCalledExactlyOnceWith({ stil: true, naOpslag: 8 })
	})

	it('een heropend concept wordt via draftId vervangen: geen dubbel, niets in de Prullenbak', async () => {
		const o = nieuwBericht({ onderwerp: 'S', bronConcept: bron, gewijzigd: true })
		await sluitOpsteller(o, 'tekst')
		expect(api.maakConcept.mock.calls[0][0].draftId).toBe(55)
		expect(api.conceptNaarMap).toHaveBeenCalledWith(3)
		expect(api.verwijder).not.toHaveBeenCalled()
	})
	it('geeft draftId nooit mee voor een andere map of een ander account (dan zou een ander concept verdwijnen)', async () => {
		const o = nieuwBericht({ bronConcept: bron })
		o.accountId = 2
		await bewaarConcept(o, 'tekst')
		expect(api.maakConcept.mock.calls[0][0].draftId).toBe(undefined)
		expect(api.verwijder).toHaveBeenCalledWith(55)
	})
	it('meteen verzenden na het openen loopt via het lokale concept', async () => {
		const o = nieuwBericht({ bronConcept: bron })
		expect(await verstuur(o, 'tekst', new Date(Date.now() + 3600000))).toBe(true)
		expect(api.maakUitgaand).not.toHaveBeenCalled()
		expect(api.conceptNaarUitgaand.mock.calls[0][0]).toBe(3)
		expect(o.conceptId).toBe(null)
		await sluitOpsteller(nieuwBericht(), '')
		expect(api.conceptNaarMap).not.toHaveBeenCalled()
	})
	it('slaat niets meer op na verzenden of weggooien', async () => {
		const o = nieuwBericht({ gewijzigd: true })
		await sluitOpsteller(o, 'x', true)
		await bewaarConcept(o, 'x')
		expect(await verstuur(o, 'x')).toBe(false)
		expect(api.maakConcept).not.toHaveBeenCalled()
	})

	const verdwenen = async (velden = {}) => {
		const o = nieuwBericht({ onderwerp: 'S', to: [{ email: 'a@b.nl' }], ...velden })
		api.maakConcept.mockResolvedValueOnce({ id: 3, attachments: o.bijlagen.map((b) => ({ id: b.id, fileName: b.fileName })) })
		await bewaarConcept(o, 'tekst')
		api.wijzigConcept.mockRejectedValue(weg())
		api.inhoud.mockResolvedValue({ uid: 4, attachments: [{ id: '2', fileName: 'f.txt' }] })
		api.htmlTekst.mockResolvedValue('tekst')
		return o
	}
	const inConcepten = (velden) => api.berichten.mockResolvedValue([{ databaseId: 77, mailboxId: 7, subject: 'S', to: [{ email: 'A@b.nl' }], dateInt: Date.now() / 1000 + 300, ...velden }])
	const bijlage = { type: 'local', id: 21, fileName: 'f.txt', naam: 'f.txt' }

	it('door Mail naar Concepten verplaatst: neemt dat concept over, met de bijlagen', async () => {
		const o = await verdwenen({ bijlagen: [bijlage] })
		inConcepten()
		expect(await verstuur(o, 'meer tekst', new Date(Date.now() + 3600000))).toBe(true)
		const p = api.maakConcept.mock.calls[1][0]
		expect(p.draftId).toBe(77)
		expect(p.attachments).toEqual([{ type: 'message-attachment', id: '2', mailboxId: 7, uid: 4, fileName: 'f.txt' }])
		expect(api.conceptNaarUitgaand).toHaveBeenCalledTimes(1)
	})
	it('neemt nooit een ander concept over', async () => {
		for (const anders of [{ subject: 'T' }, { to: [] }, { dateInt: Date.now() / 1000 - 600 }]) {
			const o = await verdwenen()
			inConcepten(anders)
			await bewaarConcept(o, 'meer')
			expect(api.maakConcept.mock.lastCall[0].draftId).toBe(undefined)
		}
		const o = await verdwenen()
		inConcepten()
		api.htmlTekst.mockResolvedValue('iets anders')
		await bewaarConcept(o, 'meer')
		expect(api.maakConcept.mock.lastCall[0].draftId).toBe(undefined)
	})
	it('niet terug te vinden met bijlagen: blijft open met de tekst en verzendt niets zonder de bijlage', async () => {
		const o = await verdwenen({ bijlagen: [bijlage] })
		api.berichten.mockResolvedValue([])
		expect(await verstuur(o, 'meer', new Date(Date.now() + 3600000))).toBe(false)
		expect(await verstuur(o, 'meer', new Date(Date.now() + 3600000))).toBe(false)
		expect(staat.opstellers.length).toBe(1)
		expect(o.opslagFout).not.toBe('')
		expect(api.maakConcept).toHaveBeenCalledTimes(1)
	})
	it('sluiten terwijl Mail het al verplaatst heeft, is gewoon gelukt; een andere fout houdt de opsteller open', async () => {
		const o = await verdwenen()
		api.conceptNaarMap.mockRejectedValueOnce(weg())
		await sluitOpsteller(o, 'tekst')
		expect(staat.opstellers.length).toBe(0)
		const p = nieuwBericht({ gewijzigd: true })
		api.conceptNaarMap.mockRejectedValueOnce(new Error('IMAP'))
		await sluitOpsteller(p, 'tekst')
		expect(staat.opstellers.length).toBe(1)
	})
})

describe('gepland bericht', () => {
	it('alleen openen en sluiten laat de planning ongemoeid', async () => {
		await sluitOpsteller(bewerkUitgaand(uit()), 'x')
		expect(api.wijzigUitgaand).not.toHaveBeenCalled()
	})
	it('na bewerken houdt het zijn tijdstip, bij sluiten en bij Inplannen', async () => {
		const m = uit()
		const o = bewerkUitgaand(m)
		o.gewijzigd = true
		await bewaarConcept(o, 'y')
		expect(api.wijzigUitgaand.mock.lastCall[1].sendAt).toBe(IN_DE_WACHT)
		await sluitOpsteller(o, 'y')
		expect(api.wijzigUitgaand.mock.lastCall[1].sendAt).toBe(m.sendAt)
		await verstuur(bewerkUitgaand(m), 'z')
		expect(api.wijzigUitgaand.mock.lastCall[1].sendAt).toBe(m.sendAt)
	})
	it('Nu verzenden gebruikt het tijdstip niet, en in de wacht blijft in de wacht', async () => {
		const m = uit()
		vi.useFakeTimers()
		const o = bewerkUitgaand(m)
		await verstuur(o, 'z', null, true)
		expect(api.wijzigUitgaand.mock.lastCall[1].sendAt).toBeLessThan(m.sendAt)
		// Bewerken tijdens de bedenktijd: dezelfde opsteller weer open, en er gaat niets weg
		const terug = await bewerkUitgaand(m)
		expect(terug).toBe(o)
		expect(staat.opstellers.length).toBe(1)
		await vi.advanceTimersByTimeAsync(20000)
		expect(api.verstuurUitgaand).not.toHaveBeenCalled()
		await sluitOpsteller(o, 'z')
		expect(api.wijzigUitgaand.mock.lastCall[1].sendAt).toBe(IN_DE_WACHT)
	})
})
