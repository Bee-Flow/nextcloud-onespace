// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { dagAlternatieven, dagGroepen, tijdAdvies, vrijeMomenten, weekBereik, weekIndeling } from '../src/agenda/services/dagplan.js'
import { isoTijd, leesIsoDatum, MINUUT_MS } from '../src/agenda/services/datum.js'
import { wandNaarUtc } from '../src/agenda/services/tz.js'

const tz = 'Europe/Amsterdam'
const datum = '2026-12-14'
const dag = leesIsoDatum(datum)
const klok = (tijd, op = datum) => new Date(wandNaarUtc(leesIsoDatum(op, tijd), tz))
const afspraak = (van, tot, extra = {}) => ({ begin: klok(van), einde: klok(tot), ...extra })
const heleDag = { begin: new Date(2026, 11, 14), einde: new Date(2026, 11, 15), heleDag: true }
const maandag = (lijst) => weekIndeling(dag, lijst, tz)[0]

describe('daglijst op de telefoon', () => {
	it('knipt meerdaagse afspraken af op de zichtbare periode en telt het einde om middernacht niet dubbel', () => {
		const dinsdag = leesIsoDatum('2026-12-15')
		const woensdag = leesIsoDatum('2026-12-16')
		const heel = { wandStart: leesIsoDatum('2026-12-12'), wandEind: dinsdag, heleDag: true }
		const laat = { wandStart: leesIsoDatum(datum, '23:45'), wandEind: leesIsoDatum('2026-12-17') }
		const kort = { wandStart: dag, wandEind: dag }
		const perDag = dagGroepen([laat, kort, heel], dag, woensdag)
		expect(perDag.size).toBe(2)
		expect(perDag.get(+dag)).toEqual([heel, kort, laat])
		expect(perDag.get(+dinsdag)).toEqual([laat])
	})
})

const open = (lijst, nu = '08:00') => vrijeMomenten(maandag(lijst), tz, +klok(nu)).map(isoTijd)

describe('dubbele afspraken in de editor', () => {
	const op = (tijd) => leesIsoDatum(datum, tijd)
	const concept = { start: op('10:00'), eind: op('10:45') }
	const blok = (begin, einde, extra = {}) => ({ wandStart: op(begin), wandEind: op(einde), ...extra })
	const overleg = blok('10:15', '11:02', { sleutel: 'overleg' })
	const bezet = [overleg, blok('11:30', '12:00')]

	it('biedt tijden van dezelfde duur en slaat het al gekozen tijdstip over', () => {
		const momenten = dagAlternatieven(concept, bezet, '', op('09:03'))
		expect(momenten).toHaveLength(3)
		expect(isoTijd(momenten[0])).toBe('09:15')
		expect(isoTijd(momenten[2])).toBe('16:15')
		expect(dagAlternatieven(concept, [], '', op('10:00')).map(isoTijd)).not.toContain('10:00')
		expect(dagAlternatieven(concept, bezet, '', op('16:16'))).toEqual([])
		expect(dagAlternatieven({ ...concept, deelnemers: [{}] }, [], '', op('08:00'))).toEqual([])
		expect(dagAlternatieven({ ...concept, rrule: 'FREQ=DAILY' }, [], '', op('08:00'))).toEqual([])
	})

	it('respecteert de duur, rondt op een kwartier naar boven af en kijkt ook naar het volgende blok', () => {
		const advies = tijdAdvies(concept, bezet, '', op('08:00'))
		expect(advies.conflict).toBe(overleg)
		expect(isoTijd(advies.voorstel)).toBe('12:00')
		expect(tijdAdvies(concept, bezet, '', op('16:17')).voorstel).toBeNull()
	})
	it('laat aangrenzende, geweigerde en vrije afspraken buiten beschouwing', () => {
		expect(tijdAdvies(concept, [
			blok('09:00', '10:00'),
			blok('10:45', '12:00'),
			blok('10:15', '10:30', { transp: 'TRANSPARENT' }),
			blok('10:00', '11:00', { mijnStatus: 'DECLINED' }),
			blok('10:00', '10:00'),
			overleg,
		], 'overleg')).toBeNull()
	})
	it('doet geen voorstel voor deelnemers, een reeks of een volledig bezette dag', () => {
		expect(tijdAdvies({ ...concept, deelnemers: [{}] }, bezet).voorstel).toBeNull()
		expect(tijdAdvies({ ...concept, rrule: 'FREQ=WEEKLY' }, bezet).voorstel).toBeNull()
		expect(tijdAdvies(concept, [blok('00:00', '23:59')]).voorstel).toBeNull()
		expect(tijdAdvies({ ...concept, transp: 'TRANSPARENT' }, bezet)).toBeNull()
	})
})

describe('week naast de mail', () => {
	it.each([['2026-03-29', 23], ['2026-10-25', 25], ['2026-12-20', 24]])('gebruikt de daggrenzen van %s (%i uur)', (iso, uren) => {
		const zondag = leesIsoDatum(iso)
		const week = weekIndeling(zondag, [], tz)
		expect(week[6].iso).toBe(iso)
		expect(week[6].einde - week[6].begin).toBe(uren * 60 * MINUUT_MS)
		expect(week[5].einde).toBe(week[6].begin)
		const bereik = weekBereik(zondag, tz)
		expect(+bereik.begin).toBeLessThanOrEqual(week[0].begin)
		expect(+bereik.einde).toBeGreaterThanOrEqual(week[6].einde)
	})

	it('laat overnachtingen op beide dagen zien en respecteert een exclusieve eindtijd', () => {
		const totMiddernacht = { begin: klok('23:30'), einde: klok('00:00', '2026-12-15') }
		const nacht = { ...totMiddernacht, einde: klok('01:00', '2026-12-15') }
		const kort = afspraak('08:15', '08:15')
		const [ma, di] = weekIndeling(dag, [heleDag, nacht, totMiddernacht, kort], tz)
		expect(ma.afspraken).toEqual([heleDag, nacht, totMiddernacht, kort])
		expect(di.afspraken).toEqual([nacht])
	})

	it('laat een hele dag op de afspraakdatum, ook op reis', () => {
		for (const zone of ['Pacific/Honolulu', 'Pacific/Kiritimati', 'Australia/Sydney']) {
			const week = weekIndeling(dag, [heleDag], zone)
			expect(week[0].afspraken).toHaveLength(1)
			expect(week[1].afspraken).toHaveLength(0)
		}
	})

	it('verbergt annuleringen en weigeringen en houdt een voorlopige afspraak bezet', () => {
		const voorlopig = afspraak('09:00', '09:15', { mijnStatus: 'TENTATIVE' })
		const lijst = [afspraak('09:30', '12:00', { mijnStatus: 'DECLINED' }), afspraak('09:30', '10:00', { geannuleerd: true }), voorlopig]
		expect(maandag(lijst).afspraken).toEqual([voorlopig])
		expect(open(lijst)[0]).toBe('09:30')
	})

	it('spreidt de voorstellen en sluit begonnen, overlappende en hele-dagblokken uit', () => {
		const lijst = [afspraak('10:20', '11:00'), afspraak('10:45', '12:40'), afspraak('13:30', '15:30')]
		expect(open(lijst, '09:55')).toEqual(['13:00', '16:00', '16:30'])
		expect(open(lijst, '16:30')).toEqual([])
		expect(open([heleDag])).toEqual([])
		expect(open([{ ...heleDag, transparant: true }])).toEqual(['09:00', '13:00', '16:30'])
		expect(open([afspraak('09:30', '16:00')])).toEqual(['09:00', '16:00', '16:30'])
	})
})
