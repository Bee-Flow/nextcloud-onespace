// SPDX-License-Identifier: AGPL-3.0-or-later
// SEC-1: van een binnengekomen uitnodiging komt alleen de afspraak zelf in de agenda.
import { describe, expect, it } from 'vitest'
import { heeftUid, leesUitnodiging, organisatorGevaarlijk, schoonUitnodiging, zelfdeOrganisator, zetAntwoord } from '../src/services/ical.js'

const ICS = [
	'BEGIN:VCALENDAR',
	'VERSION:2.0',
	'PRODID:-//Kwaad//NL',
	'METHOD:REQUEST',
	'X-WR-CALNAME:kwaad',
	'BEGIN:VTIMEZONE',
	'TZID:Europe/Amsterdam',
	'BEGIN:STANDARD',
	'DTSTART:19701025T030000',
	'TZOFFSETFROM:+0200',
	'TZOFFSETTO:+0100',
	'END:STANDARD',
	'END:VTIMEZONE',
	'BEGIN:VTIMEZONE',
	'TZID:Ongebruikt',
	'BEGIN:STANDARD',
	'DTSTART:19700101T000000',
	'TZOFFSETFROM:+0000',
	'TZOFFSETTO:+0000',
	'END:STANDARD',
	'END:VTIMEZONE',
	'BEGIN:VEVENT',
	'UID:abc-1',
	'DTSTAMP:20261119T100000Z',
	'DTSTART;TZID=Europe/Amsterdam:20261201T100000',
	'DTEND;TZID=Europe/Amsterdam:20261201T110000',
	'RRULE:FREQ=WEEKLY;COUNT=3',
	'SUMMARY:Overleg',
	'URL:https://evil.test/',
	'ATTACH:https://evil.test/x.exe',
	'X-KWAAD:1',
	'ORGANIZER;CN=Karel;SCHEDULE-AGENT=CLIENT:mailto:karel@klant.test',
	'ATTENDEE;CN=Sanne;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;SCHEDULE-FORCE-SEND=REQUEST:mailto:sanne@voorbeeld.test',
	'BEGIN:VALARM',
	'ACTION:EMAIL',
	'TRIGGER:-PT5M',
	'SUMMARY:x',
	'DESCRIPTION:x',
	'ATTENDEE:mailto:noor@voorbeeld.test',
	'END:VALARM',
	'END:VEVENT',
	'BEGIN:VEVENT',
	'UID:abc-1',
	'RECURRENCE-ID;TZID=Europe/Amsterdam:20261208T100000',
	'DTSTAMP:20261119T100000Z',
	'DTSTART;TZID=Europe/Amsterdam:20261208T120000',
	'DTEND;TZID=Europe/Amsterdam:20261208T130000',
	'SUMMARY:Overleg (verzet)',
	'ORGANIZER:mailto:sanne@voorbeeld.test',
	'ATTENDEE:mailto:noor@voorbeeld.test',
	'ATTENDEE:mailto:sanne@voorbeeld.test',
	'END:VEVENT',
	'BEGIN:VEVENT',
	'UID:ander',
	'DTSTAMP:20261119T100000Z',
	'DTSTART:20261201T100000Z',
	'SUMMARY:Meelifter',
	'ORGANIZER:mailto:sanne@voorbeeld.test',
	'ATTENDEE:mailto:noor@voorbeeld.test',
	'END:VEVENT',
	'BEGIN:VTODO',
	'UID:taak',
	'SUMMARY:taak',
	'END:VTODO',
	'END:VCALENDAR',
	'',
].join('\r\n')

describe('schoonUitnodiging', () => {
	const schoon = schoonUitnodiging(ICS)

	it('laat alleen de afspraak zelf over', () => {
		expect(schoon).not.toMatch(/VALARM|ATTACH|URL:|X-KWAAD|X-WR|VTODO|Meelifter|Kwaad|Ongebruikt|SCHEDULE-/)
		expect(schoon).toMatch(/PRODID:-\/\/OneSpace\/\/Mail\/\/NL/)
		expect(schoon).toMatch(/TZID:Europe\/Amsterdam/)
		expect(schoon).toMatch(/RRULE:FREQ=WEEKLY;COUNT=3/)
		expect(schoon.match(/BEGIN:VEVENT/g)).toHaveLength(2)
	})

	it('geeft de uitzondering de organisator van de reeks', () => {
		expect(schoon).not.toMatch(/ORGANIZER[^\r\n]*sanne/i)
		expect(schoon.match(/ORGANIZER;CN=Karel:mailto:karel@klant.test/g)).toHaveLength(2)
	})

	it('zet daarna het eigen antwoord', () => {
		const nieuw = zetAntwoord(schoon, ['sanne@voorbeeld.test'], 'ACCEPTED')
		expect(nieuw).toMatch(/PARTSTAT=ACCEPTED/)
		expect(nieuw).not.toMatch(/METHOD|VALARM/)
		expect(leesUitnodiging(nieuw, ['sanne@voorbeeld.test']).mijnStatus).toBe('ACCEPTED')
	})
})

// Review 19-11 (N1–N3): volgorde van VEVENTs, principal-URI als organisator, exacte UID
const ev = (regels) => ['BEGIN:VEVENT', ...regels, 'END:VEVENT']
const cal = (...events) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kwaad//NL', 'METHOD:REQUEST', ...events.flat(), 'END:VCALENDAR', ''].join('\r\n')
const UITZONDERING = ev(['UID:omgedraaid-1', 'RECURRENCE-ID:20261208T100000Z', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261208T120000Z', 'DTEND:20261208T130000Z', 'SUMMARY:Verzet', 'ORGANIZER;CN=Karel:mailto:karel@klant.test', 'ATTENDEE:mailto:sanne@voorbeeld.test'])
const MEESTER = ev(['UID:omgedraaid-1', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261201T100000Z', 'DTEND:20261201T110000Z', 'RRULE:FREQ=WEEKLY;COUNT=3', 'SUMMARY:Reeks', 'ORGANIZER;CN=Sanne:mailto:sanne@voorbeeld.test', 'ATTENDEE:mailto:sanne@voorbeeld.test', 'ATTENDEE:mailto:noor@voorbeeld.test'])
const IK = ['sanne@voorbeeld.test', '/remote.php/dav/principals/users/sanne/']

describe('leesUitnodiging (N1–N3)', () => {
	it('neemt de organisator van de reeks, ook als een uitzondering eerst staat, en ziet het conflict', () => {
		const u = leesUitnodiging(cal(UITZONDERING, MEESTER), IK)
		expect(u.organisator.email).toBe('sanne@voorbeeld.test')
		expect(u.titel).toBe('Reeks')
		expect(u.organisatorConflict).toBe(true)
		expect(u.organisatoren).toEqual(expect.arrayContaining(['karel@klant.test', 'sanne@voorbeeld.test']))
	})

	it('een gewone uitnodiging is niet verdacht', () => {
		const u = leesUitnodiging(cal(ev(['UID:gewoon-12345', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261201T100000Z', 'ORGANIZER:mailto:karel@klant.test', 'ATTENDEE:mailto:sanne@voorbeeld.test'])), IK)
		expect([u.organisatorConflict, u.organisatorVerdacht, u.uidVerdacht]).toEqual([false, false, false])
		expect(u.mijnAdres).toBe('sanne@voorbeeld.test')
	})

	it('een organisator zonder mailto: (principal-URI) is verdacht', () => {
		const u = leesUitnodiging(cal(ev(['UID:principal-1234', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261201T100000Z', 'ORGANIZER:/remote.php/dav/principals/users/sanne/', 'ATTENDEE:mailto:sanne@voorbeeld.test'])), IK)
		expect(u.organisatorVerdacht).toBe(true)
		expect(IK).toContain(u.organisator.email)
	})

	it('een heel korte UID is verdacht', () => {
		expect(leesUitnodiging(cal(ev(['UID:a', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261201T100000Z', 'ORGANIZER:mailto:karel@klant.test'])), IK).uidVerdacht).toBe(true)
	})
})

describe('heeftUid en organisatorGevaarlijk', () => {
	const bestaand = cal(ev(['UID:mp-bestaand-12345-lang', 'DTSTAMP:20261119T100000Z', 'DTSTART:20261201T100000Z', 'ORGANIZER:mailto:karel@klant.test', 'ATTENDEE:mailto:sanne@voorbeeld.test']))

	it('telt alleen een precies gelijke UID', () => {
		expect(heeftUid(bestaand, 'mp-bestaand-12345-lang')).toBe(true)
		expect(heeftUid(bestaand, 'mp-bestaand-12345')).toBe(false)
		expect(heeftUid(bestaand, 'MP-BESTAAND-12345-LANG')).toBe(false)
		expect(heeftUid(bestaand, '')).toBe(false)
	})

	it('weigert opslaan met een eigen, niet-mailto of ontbrekende organisator', () => {
		expect(organisatorGevaarlijk(bestaand, IK)).toBe(false)
		expect(organisatorGevaarlijk(schoonUitnodiging(cal(UITZONDERING, MEESTER)), IK)).toBe(true)
		expect(organisatorGevaarlijk(bestaand.replace('mailto:karel@klant.test', '/remote.php/dav/principals/users/sanne/'), IK)).toBe(true)
		expect(organisatorGevaarlijk(bestaand.replace(/ORGANIZER[^\r\n]*\r\n/, ''), IK)).toBe(true)
	})
})

// Review 19-11 N6: een bestaande afspraak met dezelfde UID telt alleen bij dezelfde organisator
describe('zelfdeOrganisator', () => {
	const ev = (...org) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//T//NL', ...org.flatMap((o, i) => ['BEGIN:VEVENT', 'UID:same-uid-1', ...(i ? [`RECURRENCE-ID:2026120${i}T090000Z`] : []), 'DTSTART:20261201T090000Z', ...(o === null ? [] : [`ORGANIZER;CN=X:${o}`]), 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n')

	it('gelijk, ongeacht hoofdletters en mailto-schrijfwijze', () => {
		expect(zelfdeOrganisator(ev('MAILTO:Karel@Klant.Test', 'mailto:karel@klant.test'), 'karel@klant.test')).toBe(true)
		expect(zelfdeOrganisator(ev('mailto:karel@klant.test'), 'KAREL@klant.test')).toBe(true)
	})

	it('andere organisator (ook in één uitzondering) of geen organisator: niet gelijk', () => {
		expect(zelfdeOrganisator(ev('mailto:piet@voorbeeld.test'), 'karel@klant.test')).toBe(false)
		expect(zelfdeOrganisator(ev('mailto:karel@klant.test', 'mailto:piet@voorbeeld.test'), 'karel@klant.test')).toBe(false)
		expect(zelfdeOrganisator(ev('mailto:karel@klant.test', null), 'karel@klant.test')).toBe(false)
		expect(zelfdeOrganisator(ev(null), 'karel@klant.test')).toBe(false)
	})

	it('geen mailto:, leeg adres of kapotte tekst: niet gelijk', () => {
		expect(zelfdeOrganisator(ev('karel@klant.test'), 'karel@klant.test')).toBe(false)
		expect(zelfdeOrganisator(ev('mailto:karel@klant.test'), '')).toBe(false)
		expect(zelfdeOrganisator('rommel', 'karel@klant.test')).toBe(false)
	})
})
