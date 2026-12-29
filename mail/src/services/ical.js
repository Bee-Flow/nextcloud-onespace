// SPDX-License-Identifier: AGPL-3.0-or-later
// Lezen van uitnodigingen (iMIP) en afspraken, en het zetten van het eigen antwoord.
import ICAL from 'ical.js'

/**
 * Een VTIMEZONE geldt alleen binnen zijn eigen kalender: ical.js zoekt de zone in dezelfde VCALENDAR.
 * Nooit bij TimezoneService registreren, want dan zou een vervalste zone uit een mail (bijv. een
 * "Europe/Amsterdam" met een andere afwijking) de tijden van andere afspraken verschuiven.
 *
 * @param {string} ics iCalendar-tekst
 * @return {ICAL.Component} VCALENDAR
 */
const lees = (ics) => new ICAL.Component(ICAL.parse(ics))

const adres = (waarde) => String(waarde || '').replace(/^mailto:/i, '').trim().toLowerCase()

/** Kortere UID's zijn verdacht: die lijken al snel op (een stuk van) de UID van een andere afspraak. */
export const MIN_UID = 8

/**
 * De afspraak waar het om gaat: alle VEVENTs met de UID van de eerste (reeks en uitzonderingen)
 * en daarvan de reeks zelf (zonder RECURRENCE-ID). Dezelfde keuze als in schoonUitnodiging.
 *
 * @param {ICAL.Component} cal VCALENDAR
 * @return {{reeks: ICAL.Component[], meester: ICAL.Component}|null}
 */
function kiesReeks(cal) {
	const alle = cal.getAllSubcomponents('vevent')
	if (!alle.length) {
		return null
	}
	const uid = alle[0].getFirstPropertyValue('uid')
	const reeks = alle.filter((v) => v.getFirstPropertyValue('uid') === uid)
	return { reeks, meester: reeks.find((v) => !v.hasProperty('recurrence-id')) || reeks[0] }
}

/**
 * Alle ORGANIZER-waarden in alle VEVENTs.
 *
 * @param {ICAL.Component} cal VCALENDAR
 * @return {{ruw: string, email: string, mailto: boolean}[]}
 */
function organisatorenIn(cal) {
	return cal.getAllSubcomponents('vevent').flatMap((v) => v.getAllProperties('organizer')).map((p) => {
		const ruw = String(p.getFirstValue() || '').trim()
		return { ruw, email: adres(ruw), mailto: /^mailto:/i.test(ruw) }
	})
}

/**
 * Samenvatting van een uitnodiging voor het scherm. Alles komt van de reeks zelf (de VEVENT zonder
 * RECURRENCE-ID), net als bij het opslaan; de volgorde van de VEVENTs maakt dus niet uit.
 *
 * @param {string} ics inhoud van het text/calendar-deel
 * @param {string[]} mijnAdressen eigen e-mailadressen (kleine letters)
 * @param {string[]} [voorkeur] eigen adressen die voorgaan (de adressen die de agendaserver kent)
 * @return {object|null} { methode, uid, titel, plek, begin, einde, heleDag, organisator, organisatoren,
 *   organisatorConflict, organisatorVerdacht, uidVerdacht, deelnemers, mijnStatus, mijnAdres, herhaalt, regel }
 */
export function leesUitnodiging(ics, mijnAdressen = [], voorkeur = []) {
	let cal
	try {
		cal = lees(ics)
	} catch {
		return null
	}
	const keuze = kiesReeks(cal)
	if (!keuze) {
		return null
	}
	const vevent = keuze.meester
	const ev = new ICAL.Event(vevent)
	const org = vevent.getFirstProperty('organizer')
	const alleOrg = organisatorenIn(cal)
	const deelnemers = vevent.getAllProperties('attendee').map((p) => ({
		email: adres(p.getFirstValue()),
		naam: p.getParameter('cn') || adres(p.getFirstValue()),
		status: (p.getParameter('partstat') || 'NEEDS-ACTION').toUpperCase(),
	}))
	// Staat de gebruiker er met meer adressen in, dan telt het adres dat de agendaserver kent (AG3)
	const ik = deelnemers.find((d) => voorkeur.includes(d.email)) || deelnemers.find((d) => mijnAdressen.includes(d.email))
	const regel = vevent.getFirstPropertyValue('rrule')
	const uid = String(ev.uid || '')
	return {
		methode: String(cal.getFirstPropertyValue('method') || 'REQUEST').toUpperCase(),
		uid,
		titel: ev.summary || '',
		plek: ev.location || '',
		begin: ev.startDate ? ev.startDate.toJSDate() : null,
		einde: ev.endDate ? ev.endDate.toJSDate() : null,
		heleDag: Boolean(ev.startDate?.isDate),
		organisator: org ? { email: adres(org.getFirstValue()), naam: org.getParameter('cn') || adres(org.getFirstValue()) } : null,
		// Alle organisatoren (ook van uitzonderingen en andere afspraken in de uitnodiging)
		organisatoren: [...new Set(alleOrg.map((o) => o.email))],
		organisatorConflict: new Set(alleOrg.map((o) => o.email)).size > 1,
		// Geen mailto: (bijv. een principal-URI): de server kan dat als jouw eigen adres zien
		organisatorVerdacht: alleOrg.some((o) => !o.mailto),
		uidVerdacht: uid.trim().length < MIN_UID,
		deelnemers,
		mijnStatus: ik ? ik.status : null,
		mijnAdres: ik ? ik.email : null,
		herhaalt: ev.isRecurring(),
		regel: regel ? regel.toString() : '',
	}
}

/**
 * Laatste controle vlak vóór het opslaan: is een ORGANIZER in de afspraak een eigen adres of geen
 * gewoon mailto:-adres (of ontbreekt hij), dan zou Nextcloud uitnodigingen uit jouw naam versturen.
 *
 * @param {string} ics iCalendar-tekst die opgeslagen gaat worden
 * @param {string[]} mijnAdressen eigen adressen (kleine letters)
 * @return {boolean} true als opslaan niet mag
 */
export function organisatorGevaarlijk(ics, mijnAdressen) {
	let cal
	try {
		cal = lees(ics)
	} catch {
		return true
	}
	const org = organisatorenIn(cal)
	return !org.length || org.some((o) => !o.mailto || mijnAdressen.includes(o.email)) || new Set(org.map((o) => o.email)).size > 1
}

/**
 * Heeft een bestaande afspraak precies deze organisator, in al zijn VEVENTs (mailto:, kleine letters)?
 * Zo niet, dan hoort een uitnodiging met dezelfde UID niet bij deze afspraak (review 19-11 N6).
 *
 * @param {string} ics iCalendar-tekst van de bestaande afspraak
 * @param {string} email organisator van de uitnodiging
 * @return {boolean}
 */
export function zelfdeOrganisator(ics, email) {
	const doel = String(email || '').trim().toLowerCase()
	if (!doel) {
		return false
	}
	let cal
	try {
		cal = lees(ics)
	} catch {
		return false
	}
	const vevents = cal.getAllSubcomponents('vevent')
	return vevents.length > 0 && vevents.every((v) => {
		const org = v.getAllProperties('organizer')
		return org.length > 0 && org.every((p) => {
			const ruw = String(p.getFirstValue() || '').trim()
			return /^mailto:/i.test(ruw) && adres(ruw) === doel
		})
	})
}

/**
 * Bevat de iCalendar-tekst een VEVENT met precies deze UID (geen deel ervan)?
 *
 * @param {string} ics iCalendar-tekst
 * @param {string} uid gezochte UID
 * @return {boolean}
 */
export function heeftUid(ics, uid) {
	if (!uid) {
		return false
	}
	try {
		return lees(ics).getAllSubcomponents('vevent').some((v) => String(v.getFirstPropertyValue('uid') || '') === uid)
	} catch {
		return false
	}
}

/**
 * Zet het eigen antwoord (PARTSTAT) in een afspraak. Werkt op de afspraak uit de agenda of, als die
 * er nog niet is, op de uitnodiging zelf (dan verdwijnt METHOD, zodat het een gewone afspraak wordt).
 * Bij weigeren telt de afspraak niet meer als bezet (TRANSP:TRANSPARENT); wordt een eerdere weigering
 * herroepen, dan weer wel. Een TRANSPARENT die de organisator zelf koos, blijft staan (AG2).
 *
 * @param {string} ics iCalendar-tekst
 * @param {string[]} mijnAdressen eigen adressen (kleine letters)
 * @param {string} status 'ACCEPTED' | 'TENTATIVE' | 'DECLINED'
 * @param {string[]|null} [alleen] alleen deze voorkomens beantwoorden (zie voorkomensIn); null: alles
 * @return {string|null} nieuwe iCalendar-tekst, of null als de gebruiker geen deelnemer is
 */
export function zetAntwoord(ics, mijnAdressen, status, alleen = null) {
	const cal = lees(ics)
	let gevonden = false
	for (const vevent of cal.getAllSubcomponents('vevent')) {
		if (alleen && !alleen.includes(voorkomenSleutel(vevent))) {
			continue
		}
		let mijn = false
		let wasGeweigerd = false
		for (const p of vevent.getAllProperties('attendee')) {
			if (mijnAdressen.includes(adres(p.getFirstValue()))) {
				wasGeweigerd ||= String(p.getParameter('partstat') || '').toUpperCase() === 'DECLINED'
				p.setParameter('partstat', status)
				p.removeParameter('rsvp')
				mijn = true
			}
		}
		if (mijn && status === 'DECLINED') {
			vevent.updatePropertyWithValue('transp', 'TRANSPARENT')
		} else if (mijn && wasGeweigerd) {
			vevent.updatePropertyWithValue('transp', 'OPAQUE')
		}
		if (mijn) {
			// Nextcloud stuurt het antwoord bij een afspraak die al in de agenda staat alleen door als
			// LAST-MODIFIED (of SEQUENCE) verandert; anders hoort de organisator niets
			vevent.updatePropertyWithValue('last-modified', ICAL.Time.fromJSDate(new Date(), true))
		}
		gevonden ||= mijn
	}
	if (!gevonden) {
		return null
	}
	cal.removeAllProperties('method')
	return cal.toString()
}

/**
 * Geeft elke afspraak met een tijd (reeks en uitzonderingen) een eigen herinnering 10 minuten vooraf,
 * in dezelfde vorm als Calendar (AG5). Bedoeld voor een zojuist geaccepteerde uitnodiging, die door
 * schoonUitnodiging geen herinneringen meer heeft.
 *
 * @param {string} ics iCalendar-tekst
 * @return {string}
 */
export function metHerinnering(ics) {
	const cal = lees(ics)
	for (const vevent of cal.getAllSubcomponents('vevent')) {
		const start = vevent.getFirstPropertyValue('dtstart')
		if (!start || start.isDate || vevent.getAllSubcomponents('valarm').length) {
			continue
		}
		const alarm = new ICAL.Component('valarm')
		alarm.addPropertyWithValue('action', 'DISPLAY')
		alarm.addPropertyWithValue('description', String(vevent.getFirstPropertyValue('summary') || '') || 'Herinnering')
		const trigger = new ICAL.Property('trigger')
		trigger.setValue(ICAL.Duration.fromSeconds(-600))
		trigger.setParameter('related', 'START')
		alarm.addProperty(trigger)
		vevent.addSubcomponent(alarm)
	}
	return cal.toString()
}

// Wat van een binnengekomen uitnodiging in de eigen agenda mag komen (per eigenschap: toegestane parameters).
const DATUM = ['tzid', 'value']
const BEWAAR = {
	uid: [],
	dtstamp: [],
	dtstart: DATUM,
	dtend: DATUM,
	duration: [],
	rrule: [],
	rdate: DATUM,
	exdate: DATUM,
	'recurrence-id': [...DATUM, 'range'],
	sequence: [],
	summary: ['language'],
	location: ['language'],
	description: ['language'],
	status: [],
	transp: [],
	organizer: ['cn'],
	attendee: ['cn', 'partstat', 'role', 'rsvp', 'cutype'],
}
const TIJDZONE_IN = ['dtstart', 'dtend', 'rdate', 'exdate', 'recurrence-id']

/**
 * Kopie van een eigenschap met alleen de toegestane parameters.
 *
 * @param {ICAL.Property} p bron
 * @return {ICAL.Property}
 */
function kopieer(p) {
	const nieuw = new ICAL.Property(p.toJSON())
	for (const naam of Object.keys(p.toJSON()[1] || {})) {
		if (!BEWAAR[p.name].includes(naam)) {
			nieuw.removeParameter(naam)
		}
	}
	return nieuw
}

/**
 * Bouwt van een binnengekomen uitnodiging een schone afspraak voor de eigen agenda: alleen de
 * afspraak zelf (één UID: de reeks en haar uitzonderingen) met de gewone velden, de tijdzones die
 * daarvoor nodig zijn en overal de organisator van de reeks. Herinneringen (VALARM, ook met
 * ACTION:EMAIL), bijlagen, URL's, X-eigenschappen, SCHEDULE-*-parameters, VTODO's en andere
 * afspraken vallen weg.
 *
 * @param {string} ics iCalendar-tekst uit de mail
 * @return {string|null} nieuwe iCalendar-tekst (nog met METHOD weg), of null zonder VEVENT
 */
export function schoonUitnodiging(ics) {
	const bron = lees(ics)
	const keuze = kiesReeks(bron)
	if (!keuze) {
		return null
	}
	const { reeks, meester } = keuze
	const organisator = meester.getFirstProperty('organizer')
	const cal = new ICAL.Component('vcalendar')
	cal.addPropertyWithValue('prodid', '-//OneSpace//Mail//NL')
	cal.addPropertyWithValue('version', '2.0')
	const zones = new Set()
	const afspraken = reeks.map((v) => {
		const nieuw = new ICAL.Component('vevent')
		for (const p of v.getAllProperties()) {
			if (!BEWAAR[p.name] || p.name === 'organizer') {
				continue
			}
			if (TIJDZONE_IN.includes(p.name) && p.getParameter('tzid')) {
				zones.add(p.getParameter('tzid'))
			}
			nieuw.addProperty(kopieer(p))
		}
		// Eén organisator voor de hele reeks: een uitzondering mag die niet stilletjes vervangen
		if (organisator) {
			nieuw.addProperty(kopieer(organisator))
		}
		return nieuw
	})
	for (const tz of bron.getAllSubcomponents('vtimezone')) {
		if (zones.has(tz.getFirstPropertyValue('tzid'))) {
			cal.addSubcomponent(new ICAL.Component(tz.toJSON()))
		}
	}
	afspraken.forEach((v) => cal.addSubcomponent(v))
	return cal.toString()
}

/**
 * Gaan twee kalenders over precies dezelfde afspraak, en bevat de tweede verder niets?
 *
 * @param {ICAL.Component} nieuw VCALENDAR uit de mail
 * @param {ICAL.Component} oud VCALENDAR uit de agenda
 * @return {boolean}
 */
function zelfdeUid(nieuw, oud) {
	const uid = String(kiesReeks(nieuw)?.meester.getFirstPropertyValue('uid') || '')
	const alle = oud.getAllSubcomponents('vevent')
	return Boolean(uid) && alle.length > 0 && alle.every((v) => String(v.getFirstPropertyValue('uid') || '') === uid)
}

/**
 * Sleutel van een VEVENT binnen een reeks: leeg voor de reeks zelf, anders het tijdstip van RECURRENCE-ID.
 *
 * @param {ICAL.Component} v VEVENT
 * @return {string}
 */
function voorkomenSleutel(v) {
	const p = v.getFirstProperty('recurrence-id')
	if (!p) {
		return ''
	}
	const w = p.getFirstValue()
	try {
		return String(w.toUnixTime())
	} catch {
		return String(w)
	}
}

/**
 * Voorkomens waar een uitnodiging over gaat, als hij alleen losse voorkomens van een reeks bevat.
 *
 * @param {string} uitnodiging iCalendar-tekst uit de mail
 * @return {string[]|null} sleutels van de voorkomens, of null als de uitnodiging de hele afspraak betreft
 */
export function voorkomensIn(uitnodiging) {
	const keuze = kiesReeks(lees(uitnodiging))
	if (!keuze || keuze.reeks.some((v) => !v.hasProperty('recurrence-id'))) {
		return null
	}
	return keuze.reeks.map(voorkomenSleutel)
}

/**
 * Het eigen antwoord dat in de agenda staat voor dát deel van de afspraak waar de uitnodiging over gaat:
 * het losse voorkomen als dat een eigen antwoord heeft, anders de reeks.
 *
 * @param {string} bestaand iCalendar-tekst uit de agenda
 * @param {string} uitnodiging iCalendar-tekst uit de mail
 * @param {string[]} mijnAdressen eigen adressen (kleine letters)
 * @return {string} PARTSTAT, of leeg als je geen deelnemer bent
 */
export function antwoordIn(bestaand, uitnodiging, mijnAdressen) {
	const keuze = kiesReeks(lees(bestaand))
	const sleutel = voorkomensIn(uitnodiging)?.[0] || ''
	const deel = keuze?.reeks.find((v) => voorkomenSleutel(v) === sleutel) || keuze?.meester
	return deel ? mijnStatusIn(deel, mijnAdressen) : ''
}

/**
 * @param {ICAL.Component} v VEVENT
 * @return {number[]} [SEQUENCE, DTSTAMP in s]
 */
function versieVan(v) {
	const stempel = v.getFirstPropertyValue('dtstamp')
	let s
	try {
		s = stempel ? stempel.toUnixTime() : 0
	} catch {
		s = 0
	}
	return [Number(v.getFirstPropertyValue('sequence') || 0), s]
}

const vergelijk = (a, b) => (a[0] - b[0]) || (a[1] - b[1])

/**
 * Tijd, plaats en herhaling van een VEVENT, om te zien of een update daar iets aan verandert.
 *
 * @param {ICAL.Component} v VEVENT
 * @return {string}
 */
function kern(v) {
	try {
		const ev = new ICAL.Event(v)
		return JSON.stringify([ev.startDate?.toUnixTime(), ev.endDate?.toUnixTime(), ev.location || '', String(v.getFirstPropertyValue('rrule') || '')])
	} catch {
		return ''
	}
}

/**
 * Is een uitnodiging (of annulering) nieuwer dan de afspraak in de agenda? Per VEVENT telt SEQUENCE,
 * bij gelijke SEQUENCE DTSTAMP (RFC 5546). Een voorkomen dat nog niet in de agenda staat, is nieuw.
 *
 * @param {string} uitnodiging iCalendar-tekst uit de mail
 * @param {string} bestaand iCalendar-tekst uit de agenda
 * @return {{versie: 'nieuwer'|'gelijk'|'ouder'|'onbekend', gewijzigd: boolean}} gewijzigd: tijd, plaats of herhaling anders
 */
export function vergelijkVersie(uitnodiging, bestaand) {
	let nieuw
	let oud
	try {
		nieuw = kiesReeks(lees(uitnodiging))
		oud = kiesReeks(lees(bestaand))
	} catch {
		return { versie: 'onbekend', gewijzigd: false }
	}
	if (!nieuw || !oud) {
		return { versie: 'onbekend', gewijzigd: false }
	}
	const oudPer = new Map(oud.reeks.map((v) => [voorkomenSleutel(v), v]))
	let nieuwer = false
	let ouder = false
	let gewijzigd = false
	for (const v of nieuw.reeks) {
		const tegen = oudPer.get(voorkomenSleutel(v))
		const c = vergelijk(versieVan(v), versieVan(tegen || oudPer.get('') || oud.meester))
		if (!tegen && c >= 0) {
			nieuwer = true
			gewijzigd = true
		} else if (c > 0) {
			nieuwer = true
			gewijzigd ||= kern(v) !== kern(tegen)
		} else if (c < 0) {
			ouder = true
		}
	}
	return { versie: nieuwer ? 'nieuwer' : (ouder ? 'ouder' : 'gelijk'), gewijzigd }
}

/**
 * Bouwt de afspraak uit de agenda opnieuw op met een nieuwere uitnodiging (andere tijd of plaats, AG6).
 * De uitnodiging gaat eerst door schoonUitnodiging; de eigen herinneringen (alleen DISPLAY en AUDIO)
 * uit de agenda blijven. Bevat de uitnodiging de reeks zelf, dan vervangt hij alles; bevat hij alleen
 * losse voorkomens, dan worden alleen die vervangen of toegevoegd.
 *
 * @param {string} bestaand iCalendar-tekst uit de agenda
 * @param {string} uitnodiging iCalendar-tekst uit de mail
 * @return {string|null} nieuwe iCalendar-tekst (zonder METHOD), of null zonder VEVENT of als UID of
 *   organisator niet precies gelijk is
 */
export function werkBij(bestaand, uitnodiging) {
	const schoon = schoonUitnodiging(uitnodiging)
	if (!schoon) {
		return null
	}
	const nieuw = lees(schoon)
	const oud = lees(bestaand)
	const oudKeuze = kiesReeks(oud)
	// Nooit een andere afspraak of die van een andere organisator wijzigen (N3, N6), ook als de aanroeper dat vergeet
	const organisator = adres(nieuw.getFirstSubcomponent('vevent').getFirstPropertyValue('organizer'))
	if (!zelfdeUid(nieuw, oud) || !zelfdeOrganisator(bestaand, organisator)) {
		return null
	}
	const oudPer = new Map(oudKeuze.reeks.map((v) => [voorkomenSleutel(v), v]))
	const eigenAlarmen = (v) => (v?.getAllSubcomponents('valarm') || [])
		.filter((a) => ['DISPLAY', 'AUDIO'].includes(String(a.getFirstPropertyValue('action') || '').toUpperCase()))
		.map((a) => new ICAL.Component(a.toJSON()))
	const vevents = nieuw.getAllSubcomponents('vevent')
	for (const v of vevents) {
		eigenAlarmen(oudPer.get(voorkomenSleutel(v)) || oudPer.get('')).forEach((a) => v.addSubcomponent(a))
	}
	if (vevents.some((v) => !v.hasProperty('recurrence-id'))) {
		return nieuw.toString()
	}
	const vervangen = new Set(vevents.map(voorkomenSleutel))
	oudKeuze.reeks.filter((v) => v.hasProperty('recurrence-id') && vervangen.has(voorkomenSleutel(v))).forEach((v) => oud.removeSubcomponent(v))
	const zones = new Set(oud.getAllSubcomponents('vtimezone').map((z) => z.getFirstPropertyValue('tzid')))
	for (const tz of nieuw.getAllSubcomponents('vtimezone')) {
		if (!zones.has(tz.getFirstPropertyValue('tzid'))) {
			oud.addSubcomponent(new ICAL.Component(tz.toJSON()))
		}
	}
	vevents.forEach((v) => oud.addSubcomponent(new ICAL.Component(v.toJSON())))
	oud.removeAllProperties('method')
	return oud.toString()
}

/**
 * Verwerkt een annulering (METHOD:CANCEL) in de afspraak uit de agenda.
 *
 * @param {string} bestaand iCalendar-tekst uit de agenda
 * @param {string} annulering iCalendar-tekst uit de mail
 * @return {string|null} null als de hele afspraak weg moet; anders de afspraak zonder de
 *   geannuleerde voorkomens (EXDATE bij de reeks)
 */
export function annuleer(bestaand, annulering) {
	const bron = lees(annulering)
	const cal = lees(bestaand)
	// null betekent hier "alles weg": bij een andere afspraak dus nooit null
	if (!zelfdeUid(bron, cal)) {
		throw new Error('andere UID')
	}
	const weg = kiesReeks(bron)
	const keuze = kiesReeks(cal)
	if (weg.reeks.some((v) => !v.hasProperty('recurrence-id'))) {
		return null
	}
	const meester = keuze.reeks.find((v) => !v.hasProperty('recurrence-id'))
	for (const v of weg.reeks) {
		const sleutel = voorkomenSleutel(v)
		keuze.reeks.filter((o) => o.hasProperty('recurrence-id') && voorkomenSleutel(o) === sleutel).forEach((o) => cal.removeSubcomponent(o))
		if (meester) {
			const r = v.getFirstProperty('recurrence-id')
			const tijd = r.getFirstValue()
			const ex = new ICAL.Property('exdate')
			// In UTC, zodat de agenda geen tijdzone uit de mail nodig heeft
			ex.setValue(!tijd.isDate && r.getParameter('tzid') ? tijd.convertToZone(ICAL.Timezone.utcTimezone) : tijd.clone())
			meester.addProperty(ex)
		}
	}
	if (!cal.getAllSubcomponents('vevent').length) {
		return null
	}
	cal.removeAllProperties('method')
	return cal.toString()
}

/**
 * Afspraken uit een (door de server uitgeklapt) agenda-antwoord.
 *
 * @param {string} ics iCalendar-tekst
 * @param {string[]} [mijnAdressen] eigen adressen (kleine letters), voor het eigen antwoord
 * @return {object[]} { uid, titel, plek, begin, einde, heleDag, geannuleerd, mijnStatus }
 *   (mijnStatus: PARTSTAT als je deelnemer bent, anders leeg)
 */
export function leesAfspraken(ics, mijnAdressen = []) {
	let cal
	try {
		cal = lees(ics)
	} catch {
		return []
	}
	return cal.getAllSubcomponents('vevent').map((vevent) => {
		const ev = new ICAL.Event(vevent)
		return {
			uid: ev.uid,
			titel: ev.summary || '',
			plek: ev.location || '',
			begin: ev.startDate.toJSDate(),
			einde: ev.endDate ? ev.endDate.toJSDate() : ev.startDate.toJSDate(),
			heleDag: Boolean(ev.startDate.isDate),
			transparant: String(vevent.getFirstPropertyValue('transp') || '').toUpperCase() === 'TRANSPARENT',
			geannuleerd: String(vevent.getFirstPropertyValue('status') || '').toUpperCase() === 'CANCELLED',
			mijnStatus: mijnStatusIn(vevent, mijnAdressen),
		}
	})
}

/**
 * @param {ICAL.Component} vevent VEVENT
 * @param {string[]} mijnAdressen eigen adressen (kleine letters)
 * @return {string} eigen PARTSTAT, of leeg als je geen deelnemer bent
 */
function mijnStatusIn(vevent, mijnAdressen) {
	const ik = vevent.getAllProperties('attendee').find((p) => mijnAdressen.includes(adres(p.getFirstValue())))
	return ik ? String(ik.getParameter('partstat') || 'NEEDS-ACTION').toUpperCase() : ''
}

const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const tekst = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')

/**
 * Vouwt een regel op 75 tekens (RFC 5545).
 *
 * @param {string} regel onopgevouwen regel
 * @return {string}
 */
function vouw(regel) {
	const delen = []
	let rest = regel
	while (rest.length > 74) {
		delen.push(rest.slice(0, 74))
		rest = ' ' + rest.slice(74)
	}
	delen.push(rest)
	return delen.join('\r\n')
}

/**
 * Nieuwe afspraak als iCalendar-tekst (tijden in UTC).
 *
 * @param {object} a { uid, titel, begin: Date, einde: Date, plek, beschrijving }
 * @return {string}
 */
export function maakAfspraak(a) {
	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//OneSpace//Mail//NL',
		'BEGIN:VEVENT',
		`UID:${a.uid}`,
		`DTSTAMP:${utc(new Date())}`,
		`DTSTART:${utc(a.begin)}`,
		`DTEND:${utc(a.einde)}`,
		`SUMMARY:${tekst(a.titel)}`,
		...(a.plek ? [`LOCATION:${tekst(a.plek)}`] : []),
		...(a.beschrijving ? [`DESCRIPTION:${tekst(a.beschrijving)}`] : []),
		'END:VEVENT',
		'END:VCALENDAR',
		'',
	].map(vouw).join('\r\n')
}
