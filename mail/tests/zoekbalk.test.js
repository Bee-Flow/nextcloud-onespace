// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { bouwFilter, leesZoekregel, markeerTekst, tekstPagina, zoekGroepen } from '../src/services/zoek.js'

describe('filteropdrachten', () => {
	it('herkent complete Nederlandse en Engelse zoekvelden naast gewone woorden', () => {
		const nl = leesZoekregel('van:piet onderwerp:"twee woorden" offerte aan:klant heeft:bijlage')
		expect(nl).toEqual({ tekst: 'offerte', velden: { van: 'piet', onderwerp: 'twee woorden', aan: 'klant', bijlage: true } })
		expect(leesZoekregel('offerte FROM:piet to:klant has:attachment subject:"twee woorden"')).toEqual(nl)
		expect(leesZoekregel('vanaf:2024-02-29 tot:2025-03-01').velden).toEqual({ vanaf: '2024-02-29', tot: '2025-03-01' })
	})

	it.each(['https://voorbeeld.test', '"van:piet"', 'subject:"niet af', '12:30', 'tot:2026-02-29', 'onderwerp:', 'van:""'])('laat %s letterlijk staan', (tekst) => {
		expect(leesZoekregel(tekst)).toEqual({ tekst, velden: {} })
	})

	it('houdt een dubbele en onbekende opdracht zichtbaar', () => {
		expect(leesZoekregel('van:piet van:sanne cc:Jan').tekst).toBe('van:sanne cc:Jan')
	})

	it('blijft zoeken bij onvolledige unicode-invoer', () => {
		expect(() => bouwFilter({ tekst: 'test\uD83C' })).not.toThrow()
		expect(bouwFilter({ tekst: '✉️' })).toContain(encodeURIComponent('✉️'))
	})
})

describe('veilige markering', () => {
	it('behoudt accenten, emoji, HTML en speciale tekens letterlijk', () => {
		const s = '📬 Café / Cafe\u0301, [a]+ <b>voorbeeld</b>'
		const delen = markeerTekst(s, ['cafe', '[a]+', '<b>'])
		expect(delen.map((d) => d.tekst).join('')).toBe(s)
		expect(delen.filter((d) => d.raak).map((d) => d.tekst)).toEqual(['Café', 'Cafe\u0301', '[a]+', '<b>'])
	})

	it('combineert overlappende woorden zonder dubbele tekst', () => {
		expect(markeerTekst('offerte', ['offer', 'erte'])).toEqual([{ tekst: 'offerte', raak: true }])
		expect(markeerTekst(null, [])).toEqual([{ tekst: '', raak: false }])
	})

	it('markeert ook aan de randen van lange berichten en behoudt de oorspronkelijke schrijfwijze', () => {
		const midden = ' Bericht 📩 '.repeat(18000)
		const tekst = 'Café' + midden + 'OFFÉRTE'
		expect(markeerTekst(tekst, ['cafe', 'offerte'])).toEqual([
			{ tekst: 'Café', raak: true },
			{ tekst: midden, raak: false },
			{ tekst: 'OFFÉRTE', raak: true },
		])
	})

	it('behoudt decompositie en meertekensymbolen bij een lengteverschil', () => {
		const tekst = '한글 📅 cafe\u0301, agenda'
		const delen = markeerTekst(tekst, ['한글', 'café', 'agenda'])
		expect(delen.map((d) => d.tekst).join('')).toBe(tekst)
		expect(delen.filter((d) => d.raak).map((d) => d.tekst)).toEqual(['한글', 'cafe\u0301', 'agenda'])
	})
})

describe('zoekbundels', () => {
	it('voegt verdeelde IMAP-resultaten in de goede richting samen voor paginering', () => {
		const a = Array.from({ length: 100 }, (_, i) => ({ databaseId: i, dateInt: 100 + i * 2 }))
		const b = a.map((e) => ({ databaseId: e.databaseId + 100, dateInt: e.dateInt - 1 }))
		const alles = [...a, ...b]
		expect(tekstPagina(alles, false).map((e) => e.dateInt)).toEqual(Array.from({ length: 100 }, (_, i) => 298 - i))
		expect(tekstPagina(alles, true).map((e) => e.dateInt)).toEqual(Array.from({ length: 100 }, (_, i) => 99 + i))
		expect(tekstPagina(a, true)).toBe(a)
	})

	it('laat een groep met gelijke tijden aan de grens intact', () => {
		const reeks = Array.from({ length: 150 }, (_, i) => ({ databaseId: i, dateInt: Math.floor(i / 3) + 1 }))
		expect(tekstPagina(reeks, true)).toHaveLength(102)
		expect(tekstPagina(reeks, false)).toHaveLength(102)
	})

	const bron = (mapId, opties = {}) => ({ mapId, accountId: 1, filter: 'from:naam', ...opties })
	it('scheidt accounts, vervolgpagina’s en afwijkende filters', () => {
		const mappen = [bron(4), bron(1, { accountId: 2 }), bron(2, { cursor: 9 }), bron(3), bron(5, { filter: 'to:naam' })]
		expect(zoekGroepen(mappen, 30, false).map((g) => g.mappen)).toEqual([[4, 3], [1], [2], [5]])
	})

	it('begrenst de kosten per verzoek, ook bij ruime pagina’s', () => {
		const mappen = Array.from({ length: 17 }, (_, i) => bron(i + 1))
		for (const [limiet, tekst, max] of [[30, false, 8], [100, false, 4], [30, true, 4]]) {
			const groepen = zoekGroepen(mappen, limiet, tekst)
			expect(groepen.every((groep) => groep.mappen.length <= max)).toBe(true)
			expect(groepen.flatMap((g) => g.mappen)).toEqual(mappen.map((m) => m.mapId))
		}
	})
})
