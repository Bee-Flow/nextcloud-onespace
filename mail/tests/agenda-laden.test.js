// SPDX-License-Identifier: AGPL-3.0-or-later
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { leesIsoDatum, plusDagen } from '../src/agenda/services/datum.js'
import { haalAgendas, haalObjecten } from '../src/agenda/services/dav.js'
import { perAgenda } from '../src/agenda/services/parallel.js'
import { staat, start, ververs, voorkomens, zorgVoorPeriode } from '../src/agenda/store.js'

vi.mock('@nextcloud/initial-state', () => ({
	loadState() {
		throw new Error('Geen vooraf geladen toestand')
	},
}))
vi.mock('../src/services/dav.js', () => ({ eigenAdressen: async () => [] }))
vi.mock('../src/services/l10n.js', () => ({ t: (s) => s }))
vi.mock('../src/agenda/services/dav.js', () => ({ haalAgendas: vi.fn(), haalObjecten: vi.fn() }))
vi.mock('../src/agenda/services/log.js', () => ({ default: { error: vi.fn(), warn: vi.fn() } }))

describe('gelijktijdige kalenderverzoeken', () => {
	it('beperkt de piek tot vier en levert de volgorde van de kalenderkeuze', async () => {
		const lijst = Array.from({ length: 19 }, (_, id) => ({ id }))
		let piek = 0
		let bezig = 0
		const uit = await perAgenda(lijst, undefined, async ({ id }) => {
			piek = Math.max(piek, ++bezig)
			await new Promise((klaar) => setTimeout(klaar, id % 3))
			bezig--
			return id
		})
		expect(piek).toBe(4)
		expect(uit).toEqual(lijst.map((a) => a.id))
	})

	it('begint na navigeren niet meer aan de resterende kalenders', async () => {
		const taak = Promise.withResolvers()
		const haal = vi.fn(() => taak.promise)
		const afbreker = new AbortController()
		const laden = perAgenda(Array.from({ length: 25 }, () => ({})), afbreker.signal, haal)
		afbreker.abort()
		taak.resolve([])
		expect(await laden).toEqual([])
		expect(haal).toHaveBeenCalledTimes(4)
	})
})

const nu = leesIsoDatum('2026-12-14')
const later = leesIsoDatum('2029-03-12')
const eind = leesIsoDatum('2032-05-04')
const laad = (dag) => zorgVoorPeriode(dag, plusDagen(dag, 1))
const lees = (dag) => voorkomens(dag, plusDagen(dag, 1)).map((v) => v.titel)

function antwoord(dag) {
	const datum = dag.toISOString().slice(0, 10).replaceAll('-', '')
	const ics = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'BEGIN:VEVENT',
		'UID:voorbeeld',
		'DTSTART:' + datum + 'T100000Z',
		'DTEND:' + datum + 'T110000Z',
		'SUMMARY:' + datum,
		'END:VEVENT',
		'END:VCALENDAR',
	].join('\r\n')
	return [{ href: '/test/afspraak.ics', etag: 'a', ics }]
}

describe('perioden in de agenda', () => {
	beforeEach(async () => {
		haalAgendas.mockReset().mockResolvedValue([{ url: '/test/', naam: 'Test', kleur: '#246698' }])
		haalObjecten.mockReset().mockResolvedValue(antwoord(nu))
		await start(nu, plusDagen(nu, 1))
		expect(lees(nu)).toEqual(['20261214'])
	})

	it('voegt gelijktijdige aanvragen voor dezelfde periode samen', async () => {
		haalObjecten.mockResolvedValue(antwoord(later))
		await Promise.all([laad(later), laad(plusDagen(later, 3)), laad(later)])
		expect(haalObjecten).toHaveBeenCalledTimes(2)
		expect(lees(later)).toEqual(['20290312'])
	})

	it('negeert een oude reactie die na de nieuwste periode binnenkomt', async () => {
		const traag = Promise.withResolvers()
		haalObjecten.mockReturnValueOnce(traag.promise).mockResolvedValueOnce(antwoord(eind))
		const vorige = laad(later)
		const nieuwe = laad(eind)
		expect(haalObjecten.mock.calls[1][3].aborted).toBe(true)
		await nieuwe
		expect(staat.laden).toBe(false)
		traag.resolve(antwoord(later))
		await vorige
		expect(lees(eind)).toEqual(['20320504'])
	})

	it('behoudt de al geladen afspraken bij een snelle terugkeer', async () => {
		const traag = Promise.withResolvers()
		haalObjecten.mockReturnValueOnce(traag.promise)
		const lopend = laad(later)
		await laad(nu)
		expect(staat.laden).toBe(false)
		traag.reject(new Error('afgebroken'))
		await lopend
		expect(lees(nu)).toEqual(['20261214'])
		expect(staat.fout).toBe('')
	})

	it('laat de laatst beschikbare afspraak zien met waarschuwing en herstelt na opnieuw proberen', async () => {
		haalObjecten.mockRejectedValueOnce(new Error('offline'))
		await ververs()
		expect(lees(nu)).toEqual(['20261214'])
		expect(staat.fout).not.toBe('')
		haalObjecten.mockResolvedValueOnce([])
		await ververs()
		expect(lees(nu)).toEqual([])
		expect(staat.fout).toBe('')
	})
})
