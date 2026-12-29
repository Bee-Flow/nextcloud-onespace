// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { aanMijPast, bouwFilter, bouwTekstFilter, pastBijWoorden, woorden } from '../src/services/zoek.js'

const korenaar = {
	subject: 'Offerte Bakkerij De Korenaar',
	from: [{ label: 'Piet Jansen', email: 'piet@korenaar.nl' }],
	to: [{ label: 'Sanne', email: 'sanne@example.org' }],
	previewText: 'Hierbij de offerte voor de website',
}

describe('zoekfilter (Z3)', () => {
	it('zet body: nooit in het anyof-filter', () => {
		const f = bouwFilter({ tekst: 'aanbieding', inTekst: true })
		expect(f).toBe('subject:aanbieding from:aanbieding to:aanbieding match:anyof')
	})

	it('maakt een apart body:-filter met dezelfde snelfilters', () => {
		expect(bouwTekstFilter({ tekst: 'kijken', ongelezen: true, label: '3' })).toBe('body:kijken is:unread tags:3')
	})

	it('geen body:-filter zonder (genoeg) vrije tekst', () => {
		expect(bouwTekstFilter({ tekst: '' })).toBe('')
		expect(bouwTekstFilter({ tekst: 'ab' })).toBe('')
	})
})

describe('meer woorden (ZO3/GE2)', () => {
	it('splitst op spaties en houdt aanhalingstekens bij elkaar', () => {
		expect(woorden('offerte korenaar')).toEqual(['offerte', 'korenaar'])
		expect(woorden('"de korenaar" offerte')).toEqual(['de korenaar', 'offerte'])
		expect(woorden('a offerte')).toEqual(['offerte'])
	})

	it('stuurt alleen het langste woord naar Mail', () => {
		expect(bouwFilter({ tekst: 'offerte korenaar' })).toBe('subject:korenaar from:korenaar to:korenaar match:anyof')
		expect(bouwFilter({ tekst: 'Piet offerte' })).toBe('subject:offerte from:offerte to:offerte match:anyof')
	})

	it('houdt een woordgroep tussen aanhalingstekens als één waarde', () => {
		expect(bouwFilter({ tekst: '"de korenaar"' })).toBe('subject:de%20korenaar from:de%20korenaar to:de%20korenaar match:anyof')
	})

	it('vindt het bericht met de woorden in willekeurige volgorde', () => {
		expect(pastBijWoorden(korenaar, woorden('korenaar offerte'))).toBe(true)
		expect(pastBijWoorden(korenaar, woorden('Piet offerte'))).toBe(true)
		expect(pastBijWoorden(korenaar, woorden('"de korenaar"'))).toBe(true)
		expect(pastBijWoorden(korenaar, woorden('offerte factuur'))).toBe(false)
		expect(pastBijWoorden(korenaar, woorden('"korenaar offerte"'))).toBe(false)
	})

	it('maakt één body:-deel per woord', () => {
		expect(bouwTekstFilter({ tekst: 'uitnodiging global knowledge' })).toBe('body:uitnodiging body:global body:knowledge')
	})
})

describe('aan mij en velden (ZO6)', () => {
	it('voegt bij vrije tekst geen "aan mij" toe aan het anyof-filter', () => {
		expect(bouwFilter({ tekst: 'factuur', aanMij: 'ewoud@x.nl' })).toBe('subject:factuur from:factuur to:factuur match:anyof')
		expect(aanMijPast({ to: [{ email: 'Ewoud@x.nl' }] }, ['ewoud@x.nl'])).toBe(true)
		expect(aanMijPast({ to: [{ email: 'piet@x.nl' }], cc: [] }, ['ewoud@x.nl'])).toBe(false)
	})

	it('houdt "aan mij" zonder vrije tekst in het filter', () => {
		expect(bouwFilter({ aanMij: 'ewoud@x.nl' })).toBe('to:ewoud%40x.nl match:allof')
	})

	it('zoekt de berichttekst ook met een Van-chip, met allof', () => {
		expect(bouwTekstFilter({ tekst: 'uitnodiging', van: 'piet@x.nl' })).toBe('body:uitnodiging from:piet%40x.nl match:allof')
		expect(bouwTekstFilter({ tekst: 'uitnodiging', aanMij: 'ewoud@x.nl' })).toBe('body:uitnodiging to:ewoud%40x.nl match:allof')
	})

	it('zet nooit twee subject:-waarden of een onderwerp in het body-filter', () => {
		expect(bouwFilter({ tekst: 'offerte', onderwerp: 'korenaar' })).toBe('subject:korenaar match:allof')
		expect(bouwTekstFilter({ tekst: 'offerte', onderwerp: 'korenaar' })).toBe('body:offerte')
	})
})
