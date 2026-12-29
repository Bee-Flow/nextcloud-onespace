// SPDX-License-Identifier: AGPL-3.0-or-later
// Uitnodigingen in de agenda (AG2–AG4) en de datums op de kaart (AG9, AG10, GE10).
import { describe, expect, it } from 'vitest'
import { klapUit, ontleed, verwijderBericht, verwijderDeze, verwijderVolgende, zetAntwoord } from '../src/agenda/services/ical.js'
import { dagTekst, laatsteDag, tijdTekst, zoneVerschil } from '../src/services/datum.js'

const REEKS = [
	'BEGIN:VCALENDAR',
	'VERSION:2.0',
	'PRODID:-//T//NL',
	'BEGIN:VEVENT',
	'UID:afspraak-12345',
	'DTSTAMP:20261119T100000Z',
	'SEQUENCE:2',
	'DTSTART:20261201T100000Z',
	'DTEND:20261201T110000Z',
	'RRULE:FREQ=WEEKLY;COUNT=3',
	'ORGANIZER:mailto:karel@klant.test',
	'ATTENDEE;PARTSTAT=NEEDS-ACTION:mailto:sanne@voorbeeld.test',
	'ATTENDEE;PARTSTAT=NEEDS-ACTION:mailto:sanne@voorbeeld2.test',
	'END:VEVENT',
	'END:VCALENDAR',
	'',
].join('\r\n')

describe('verwijderBericht (AG4)', () => {
	const v = { uitgenodigd: true, mijnStatus: 'ACCEPTED', agenda: { gedeeld: false } }

	it('vraagt bij een uitnodiging altijd eerst', () => {
		expect(verwijderBericht(v, 'alle')).toBe('vraag')
		expect(verwijderBericht({ ...v, mijnStatus: 'NEEDS-ACTION' }, 'deze')).toBe('vraag')
	})

	it('biedt geen afmelding aan als die niet (uit jouw naam) kan', () => {
		expect(verwijderBericht({ ...v, mijnStatus: '' }, 'alle')).toBe('vraagStil')
		expect(verwijderBericht({ ...v, agenda: { gedeeld: true } }, 'alle')).toBe('vraagStil')
		expect(verwijderBericht(v, 'volgende')).toBe('vraagStil')
	})

	it('stil als je al geweigerd had, en niets bij een eigen afspraak', () => {
		expect(verwijderBericht({ ...v, mijnStatus: 'DECLINED' }, 'alle')).toBe('stil')
		expect(verwijderBericht({ ...v, uitgenodigd: false }, 'alle')).toBe('nvt')
	})
})

describe('verwijderen uit een reeks van een ander (AG6)', () => {
	const tweede = () => klapUit(ontleed(REEKS), new Date(Date.UTC(2026, 11, 7)), new Date(Date.UTC(2026, 11, 14)), 'Europe/Amsterdam')[0]

	it('laat SEQUENCE en DTSTAMP van de organisator staan', () => {
		const v = { ...tweede(), uitgenodigd: true }
		for (const ics of [verwijderDeze(ontleed(REEKS), v, 'Europe/Amsterdam'), verwijderVolgende(ontleed(REEKS), v, 'Europe/Amsterdam')]) {
			expect(ics).toMatch(/SEQUENCE:2\r\n/)
			expect(ics).toMatch(/DTSTAMP:20261119T100000Z/)
		}
	})

	it('hoogt het bij een eigen reeks wel op', () => {
		expect(verwijderDeze(ontleed(REEKS), tweede(), 'Europe/Amsterdam')).toMatch(/SEQUENCE:3\r\n/)
		expect(verwijderVolgende(ontleed(REEKS), tweede(), 'Europe/Amsterdam')).toMatch(/SEQUENCE:3\r\n/)
	})
})

describe('zetAntwoord in de agenda (AG2, AG3)', () => {
	it('zet alle eigen adressen, en vrij/bezet bij weigeren en herroepen', () => {
		const nee = zetAntwoord(ontleed(REEKS), ['Sanne@voorbeeld.test', 'sanne@voorbeeld2.test'], 'DECLINED')
		expect(nee.match(/PARTSTAT=DECLINED/g)).toHaveLength(2)
		expect(nee).toMatch(/TRANSP:TRANSPARENT/)
		expect(zetAntwoord(ontleed(nee), ['sanne@voorbeeld.test'], 'ACCEPTED')).toMatch(/TRANSP:OPAQUE/)
	})
})

describe('datums op de kaart', () => {
	it('laatsteDag: het einde is exclusief, ook over de zomertijd heen', () => {
		const dag = (d) => [d.getMonth() + 1, d.getDate()]
		expect(dag(laatsteDag(new Date(2026, 11, 3), new Date(2026, 11, 6)))).toEqual([12, 5])
		expect(dag(laatsteDag(new Date(2026, 2, 28), new Date(2026, 2, 30)))).toEqual([3, 29])
		expect(dag(laatsteDag(new Date(2026, 11, 3), new Date(2026, 11, 4)))).toEqual([12, 3])
		expect(dag(laatsteDag(new Date(2026, 11, 3), null))).toEqual([12, 3])
	})

	it('toont tijd en dag in de zone van de agenda', () => {
		const t = Date.UTC(2026, 10, 30, 23, 30)
		expect(tijdTekst(t, 'Europe/Amsterdam')).toMatch(/00:30|12:30/)
		expect(dagTekst(t, 'Europe/Amsterdam')).toMatch(/\b1\b/)
		expect(dagTekst(t, 'America/New_York')).toMatch(/30/)
	})

	it('zoneVerschil alleen als de klok afwijkt', () => {
		const t = new Date(2026, 5, 15, 12)
		expect(zoneVerschil(t, Intl.DateTimeFormat().resolvedOptions().timeZone)).toBe('')
		expect(zoneVerschil(t, undefined)).toBe('')
		expect(zoneVerschil(t, t.getTimezoneOffset() === -840 ? 'UTC' : 'Pacific/Kiritimati')).not.toBe('')
	})
})
