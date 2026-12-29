// SPDX-License-Identifier: AGPL-3.0-or-later
// Antwoorden, bijwerken en annuleren van uitnodigingen (AG2, AG5, AG6).
import ICAL from 'ical.js'
import { describe, expect, it } from 'vitest'
import { annuleer, antwoordIn, leesAfspraken, leesUitnodiging, metHerinnering, organisatorGevaarlijk, vergelijkVersie, voorkomensIn, werkBij, zelfdeOrganisator, zetAntwoord } from '../src/services/ical.js'

const IK = ['sanne@voorbeeld.test']
const KAREL = 'mailto:karel@klant.test'

/**
 * @param {object} o velden van de VEVENT
 * @return {string} VEVENT
 */
function ev({ uid = 'afspraak-12345', seq = 0, stempel = '20261119T100000Z', begin = '20261201T100000Z', rid = '', org = KAREL, status = 'NEEDS-ACTION', extra = [] } = {}) {
	const deel = begin.length === 8 ? ';VALUE=DATE' : ''
	return [
		'BEGIN:VEVENT',
		`UID:${uid}`,
		`DTSTAMP:${stempel}`,
		`SEQUENCE:${seq}`,
		`DTSTART${deel}:${begin}`,
		...(rid ? [`RECURRENCE-ID:${rid}`] : []),
		'SUMMARY:Overleg',
		`ORGANIZER:${org}`,
		`ATTENDEE;PARTSTAT=${status}:mailto:sanne@voorbeeld.test`,
		'ATTENDEE;PARTSTAT=NEEDS-ACTION:mailto:info@voorbeeld.test',
		...extra,
		'END:VEVENT',
	].join('\r\n')
}
const cal = (...events) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//T//NL', ...events, 'END:VCALENDAR', ''].join('\r\n')
const req = (...events) => cal('METHOD:REQUEST', ...events)
const REEKS = { extra: ['RRULE:FREQ=WEEKLY;COUNT=3'], status: 'ACCEPTED' }
const RID = '20261208T100000Z'

describe('zetAntwoord (AG2, AG3)', () => {
	it('weigeren maakt vrij, alsnog accepteren maakt weer bezet', () => {
		const nee = zetAntwoord(req(ev()), IK, 'DECLINED')
		expect(nee).toMatch(/TRANSP:TRANSPARENT/)
		expect(zetAntwoord(nee, IK, 'TENTATIVE')).toMatch(/TRANSP:OPAQUE/)
	})

	it('laat TRANSPARENT van de organisator staan bij accepteren', () => {
		expect(zetAntwoord(req(ev({ extra: ['TRANSP:TRANSPARENT'] })), IK, 'ACCEPTED')).toMatch(/TRANSP:TRANSPARENT/)
	})

	it('wijzigt alleen de meegegeven adressen', () => {
		const nieuw = zetAntwoord(req(ev()), IK, 'ACCEPTED')
		expect(leesUitnodiging(nieuw, ['info@voorbeeld.test']).mijnStatus).toBe('NEEDS-ACTION')
		expect(zetAntwoord(req(ev()), ['ander@voorbeeld.test'], 'ACCEPTED')).toBeNull()
	})

	it('een antwoord op één voorkomen laat de reeks met rust', () => {
		const los = req(ev({ rid: RID, seq: 1, begin: '20261208T120000Z' }))
		const nieuw = zetAntwoord(werkBij(cal(ev(REEKS)), los), IK, 'DECLINED', voorkomensIn(los))
		expect(antwoordIn(nieuw, los, IK)).toBe('DECLINED')
		expect(leesUitnodiging(nieuw, IK).mijnStatus).toBe('ACCEPTED')
		expect(nieuw.match(/TRANSP:TRANSPARENT/g)).toHaveLength(1)
		expect(voorkomensIn(req(ev(REEKS)))).toBeNull()
	})

	it('kiest bij meer eigen adressen het adres dat de agendaserver kent', () => {
		expect(leesUitnodiging(req(ev()), [...IK, 'info@voorbeeld.test'], ['info@voorbeeld.test']).mijnAdres).toBe('info@voorbeeld.test')
	})

	it('zet LAST-MODIFIED, want anders stuurt Nextcloud het antwoord bij een bestaande afspraak niet door', () => {
		const nieuw = zetAntwoord(cal(ev({ extra: ['LAST-MODIFIED:20260101T000000Z'] })), IK, 'ACCEPTED')
		expect(nieuw).toMatch(new RegExp(`LAST-MODIFIED:${new Date().toISOString().slice(0, 4)}\\d{4}T\\d{6}Z`))
		expect(nieuw).not.toMatch(/LAST-MODIFIED:20260101T000000Z/)
	})

	it('leesAfspraken geeft het eigen antwoord', () => {
		expect(leesAfspraken(cal(ev({ status: 'DECLINED' })), IK)[0].mijnStatus).toBe('DECLINED')
		expect(leesAfspraken(cal(ev()), [])[0].mijnStatus).toBe('')
	})
})

describe('metHerinnering (AG5)', () => {
	it('geeft een afspraak met tijd één eigen herinnering, een hele dag niet', () => {
		const een = metHerinnering(cal(ev()))
		expect(een).toMatch(/ACTION:DISPLAY\r\nDESCRIPTION:Overleg\r\nTRIGGER;RELATED=START:-PT10M/)
		expect(metHerinnering(een).match(/BEGIN:VALARM/g)).toHaveLength(1)
		expect(metHerinnering(cal(ev({ begin: '20261201' })))).not.toMatch(/VALARM/)
	})
})

describe('vergelijkVersie (AG6)', () => {
	const oud = cal(ev({ seq: 1 }))

	it('SEQUENCE gaat voor, daarna DTSTAMP', () => {
		expect(vergelijkVersie(req(ev({ seq: 2, begin: '20261202T100000Z' })), oud)).toEqual({ versie: 'nieuwer', gewijzigd: true })
		expect(vergelijkVersie(req(ev({ seq: 1, stempel: '20261120T100000Z' })), oud)).toEqual({ versie: 'nieuwer', gewijzigd: false })
		expect(vergelijkVersie(req(ev({ seq: 0, stempel: '20261125T100000Z' })), oud).versie).toBe('ouder')
		expect(vergelijkVersie(req(ev({ seq: 1 })), oud).versie).toBe('gelijk')
		expect(vergelijkVersie('rommel', oud).versie).toBe('onbekend')
	})

	it('een voorkomen dat nog niet in de agenda staat, is nieuw', () => {
		expect(vergelijkVersie(req(ev({ rid: RID, seq: 1 })), cal(ev(REEKS)))).toEqual({ versie: 'nieuwer', gewijzigd: true })
	})
})

describe('werkBij (AG6, N3, N6)', () => {
	const alarm = (actie) => ['BEGIN:VALARM', `ACTION:${actie}`, 'DESCRIPTION:x', 'TRIGGER:-PT30M', 'END:VALARM']

	it('neemt de nieuwe tijd over, houdt de eigen herinnering en niets uit de mail', () => {
		const uit = werkBij(cal(ev({ extra: [...alarm('DISPLAY'), ...alarm('EMAIL')] })), req(ev({ seq: 1, begin: '20261202T140000Z', extra: [...alarm('AUDIO'), 'ATTACH:https://evil.test/x'] })))
		expect(uit).toMatch(/DTSTART:20261202T140000Z/)
		expect(uit.match(/BEGIN:VALARM/g)).toHaveLength(1)
		expect(uit).toMatch(/ACTION:DISPLAY/)
		expect(uit).not.toMatch(/METHOD|ATTACH|EMAIL/)
		expect(zelfdeOrganisator(uit, 'karel@klant.test')).toBe(true)
		expect(organisatorGevaarlijk(uit, IK)).toBe(false)
	})

	it('wijzigt nooit een afspraak met een andere UID of organisator', () => {
		const update = req(ev({ seq: 9, begin: '20261202T140000Z' }))
		expect(werkBij(cal(ev({ uid: 'afspraak-123456' })), update)).toBeNull()
		expect(werkBij(cal(ev({ org: 'mailto:piet@voorbeeld.test' })), update)).toBeNull()
		expect(werkBij(cal(ev(REEKS), ev({ rid: RID, org: 'mailto:piet@voorbeeld.test' })), update)).toBeNull()
		expect(werkBij(cal(ev({ org: '/remote.php/dav/principals/users/sanne/' })), update)).toBeNull()
		expect(werkBij(cal(ev()), req(ev({ seq: 9, org: 'mailto:piet@voorbeeld.test' })))).toBeNull()
	})

	it('een los voorkomen vervangt alleen dat voorkomen', () => {
		const uit = werkBij(cal(ev(REEKS)), req(ev({ rid: RID, seq: 1, begin: '20261208T120000Z' })))
		expect(uit.match(/BEGIN:VEVENT/g)).toHaveLength(2)
		expect(uit).toMatch(/RRULE:FREQ=WEEKLY;COUNT=3/)
	})
})

describe('annuleer (AG6)', () => {
	it('hele afspraak: null', () => {
		expect(annuleer(cal(ev()), cal('METHOD:CANCEL', ev({ seq: 1 })))).toBeNull()
	})

	it('los voorkomen: EXDATE, de reeks en het eigen antwoord blijven', () => {
		const uit = annuleer(cal(ev(REEKS), ev({ rid: RID })), cal('METHOD:CANCEL', ev({ rid: RID, seq: 1 })))
		expect(uit).toMatch(/EXDATE:20261208T100000Z/)
		expect(uit.match(/BEGIN:VEVENT/g)).toHaveLength(1)
		expect(leesUitnodiging(uit, IK).mijnStatus).toBe('ACCEPTED')
	})

	it('andere UID: fout, nooit "alles weg"', () => {
		expect(() => annuleer(cal(ev()), cal('METHOD:CANCEL', ev({ uid: 'afspraak-1234' })))).toThrow()
	})
})

describe('tijdzones uit mail', () => {
	const zone = (offset) => ['BEGIN:VTIMEZONE', 'TZID:Europe/Amsterdam', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', `TZOFFSETFROM:${offset}`, `TZOFFSETTO:${offset}`, 'END:STANDARD', 'END:VTIMEZONE']
	const afspraak = ['BEGIN:VEVENT', 'UID:afspraak-12345', 'DTSTAMP:20261119T100000Z', 'DTSTART;TZID=Europe/Amsterdam:20261201T100000', 'SUMMARY:Overleg', `ORGANIZER:${KAREL}`, 'ATTENDEE:mailto:sanne@voorbeeld.test', 'END:VEVENT']

	it('een vervalste zone met een bekende naam verschuift geen andere afspraken', () => {
		const vals = req(...zone('+0900'), ...afspraak)
		const echt = cal(...zone('+0100'), ...afspraak)
		expect(leesUitnodiging(vals, IK).begin.toISOString()).toBe('2026-12-01T01:00:00.000Z')
		expect(leesUitnodiging(echt, IK).begin.toISOString()).toBe('2026-12-01T09:00:00.000Z')
		expect(leesAfspraken(echt, IK)[0].begin.toISOString()).toBe('2026-12-01T09:00:00.000Z')
		// Ook een afspraak zonder eigen VTIMEZONE krijgt nooit de zone uit die mail
		const zonder = leesAfspraken(cal(...afspraak), IK)[0].begin
		expect(zonder.toISOString()).not.toBe('2026-12-01T01:00:00.000Z')
		expect(ICAL.TimezoneService.has('Europe/Amsterdam')).toBe(false)
	})
})
