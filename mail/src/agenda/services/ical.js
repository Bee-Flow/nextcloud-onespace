// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * iCalendar lezen, herhalingen uitklappen en wijzigingen terugschrijven.
 *
 * Dit bestand bevat geen netwerk- of DOM-code en is daardoor volledig
 * met unit-tests af te dekken (zie tests/).
 *
 * Uitgangspunten:
 * - Het oorspronkelijke VCALENDAR-object blijft de bron: wijzigingen worden
 *   in de componentenboom aangebracht, zodat onbekende eigenschappen van
 *   andere programma's behouden blijven.
 * - Tijdzones: kloktijd + TZID wordt via Intl naar UTC omgerekend (zie tz.js).
 *   Onbekende TZID's vallen terug op de tijdzonedatabase van
 *   @nextcloud/timezones (aliassen) of het meegeleverde VTIMEZONE-blok.
 * - Herhalingen: de RRULE wordt in kloktijd van DTSTART doorlopen (een
 *   wekelijkse afspraak om 10:00 blijft dus ook na de zomertijdwissel om
 *   10:00 staan); UNTIL, EXDATE, RDATE en RECURRENCE-ID worden daarna op
 *   echte tijdstippen vergeleken.
 */

import { getTimezoneManager } from '@nextcloud/timezones'
import ICAL from 'ical.js'
import { DAG_MS } from './datum.js'
import { isGeldigeZone, utcNaarWandMs, wandNaarUtcMs } from './tz.js'

export const PRODID = '-//OneSpace//Calendar//NL'
const MAX_STAPPEN = 50000

let zoneBeheer = null
/**
 * @return {object} tijdzonebeheer van @nextcloud/timezones, met alle zones geladen
 */
function tijdzones() {
	if (!zoneBeheer) {
		zoneBeheer = getTimezoneManager()
		if (!zoneBeheer.hasTimezoneForId('Europe/Amsterdam')) {
			zoneBeheer.registerDefaultTimezones()
		}
	}
	return zoneBeheer
}

/* ------------------------------------------------------------------ */
/* Lezen                                                               */
/* ------------------------------------------------------------------ */

/**
 * @param {string} ics iCalendar-tekst
 * @return {ICAL.Component} VCALENDAR
 */
export function ontleed(ics) {
	return new ICAL.Component(ICAL.parse(ics))
}

/**
 * Kloktijdvelden van een ICAL.Time als pseudo-UTC-ms.
 *
 * @param {ICAL.Time} t tijd
 * @return {number}
 */
function velden(t) {
	return Date.UTC(t.year, t.month - 1, t.day, t.isDate ? 0 : t.hour, t.isDate ? 0 : t.minute, t.isDate ? 0 : t.second)
}

/**
 * Bepaal hoe de tijd van een eigenschap geïnterpreteerd moet worden.
 *
 * @param {ICAL.Property} prop eigenschap (DTSTART, EXDATE, …)
 * @param {ICAL.Time} t waarde
 * @return {{soort: string, tzid?: string, ical?: ICAL.Timezone}}
 */
function zoneVan(prop, t) {
	if (t.isDate) {
		return { soort: 'datum' }
	}
	const tzid = prop?.getParameter('tzid')
	if (!tzid) {
		if (t.zone && t.zone.tzid === 'UTC') {
			return { soort: 'utc' }
		}
		return { soort: 'zwevend' }
	}
	if (tzid === 'UTC' || tzid === 'Etc/UTC' || tzid === 'Z') {
		return { soort: 'utc' }
	}
	if (isGeldigeZone(tzid)) {
		return { soort: 'zone', tzid }
	}
	// Alias (bijv. Windows-namen als "W. Europe Standard Time")
	try {
		const bekend = tijdzones().getTimezoneForId(tzid)
		if (bekend && isGeldigeZone(bekend.timezoneId)) {
			return { soort: 'zone', tzid: bekend.timezoneId }
		}
	} catch {
		// onbekend, probeer het meegeleverde VTIMEZONE-blok
	}
	if (t.zone && t.zone.component) {
		return { soort: 'ical', ical: t.zone }
	}
	return { soort: 'zwevend' }
}

/**
 * @param {number} wandMs kloktijd (pseudo-UTC-ms)
 * @param {object} zone resultaat van zoneVan
 * @param {string} tz weergavetijdzone (voor zwevende tijden)
 * @param {ICAL.Time} [t] oorspronkelijke tijd (alleen nodig bij soort 'ical')
 * @return {number} UTC-ms (bij soort 'datum': de datum als pseudo-UTC-ms)
 */
function naarUtc(wandMs, zone, tz, t) {
	switch (zone.soort) {
		case 'datum':
		case 'utc':
			return wandMs
		case 'zone':
			return wandNaarUtcMs(wandMs, zone.tzid)
		case 'ical': {
			const kopie = t ? t.clone() : ICAL.Time.fromJSDate(new Date(wandMs), true)
			if (!t) {
				kopie.zone = zone.ical
			}
			return wandMs - zone.ical.utcOffset(kopie) * 1000
		}
		default:
			return wandNaarUtcMs(wandMs, tz)
	}
}

/**
 * Tijdstip van een eigenschap met één tijdwaarde.
 *
 * @param {ICAL.Property} prop eigenschap
 * @param {string} tz weergavetijdzone
 * @return {{utc: number, heleDag: boolean, zone: object, tijd: ICAL.Time}|null}
 */
function tijdstip(prop, tz) {
	if (!prop) {
		return null
	}
	const t = prop.getFirstValue()
	if (!t || typeof t.year !== 'number') {
		return null
	}
	const zone = zoneVan(prop, t)
	return { utc: naarUtc(velden(t), zone, tz, t), heleDag: t.isDate, zone, tijd: t }
}

/**
 * @param {string} waarde bijv. "mailto:Jan@Voorbeeld.nl"
 * @return {string} e-mailadres in kleine letters (of de waarde zelf)
 */
export function adres(waarde) {
	return String(waarde || '').replace(/^mailto:/i, '').trim().toLowerCase()
}

// Preserve reminders that cannot be represented in the editor, including
// absolute alarms, repeated alarms, mail, audio and end-relative triggers.
function editableReminder(alarm) {
	const trigger = alarm.getFirstProperty('trigger')
	const value = trigger?.getFirstValue()
	return String(alarm.getFirstPropertyValue('action')).toUpperCase() === 'DISPLAY'
		&& !alarm.hasProperty('repeat')
		&& typeof value?.toSeconds === 'function'
		&& (trigger.getParameter('related') || 'START').toUpperCase() === 'START'
		? -value.toSeconds()
		: null
}

/**
 * Lees de inhoudelijke eigenschappen van een VEVENT.
 *
 * @param {ICAL.Component} vevent VEVENT
 * @return {object}
 */
export function leesVevent(vevent) {
	const tekst = (naam) => {
		const w = vevent.getFirstPropertyValue(naam)
		return w === null || w === undefined ? '' : String(w)
	}
	const deelnemers = vevent.getAllProperties('attendee').map((p) => ({
		email: adres(p.getFirstValue()),
		naam: p.getParameter('cn') || '',
		status: (p.getParameter('partstat') || 'NEEDS-ACTION').toUpperCase(),
		rol: (p.getParameter('role') || 'REQ-PARTICIPANT').toUpperCase(),
		soort: (p.getParameter('cutype') || 'INDIVIDUAL').toUpperCase(),
	}))
	const org = vevent.getFirstProperty('organizer')
	const herinneringen = []
	for (const alarm of vevent.getAllSubcomponents('valarm')) {
		const seconds = editableReminder(alarm)
		if (seconds !== null) herinneringen.push(seconds)
	}
	const regel = vevent.getFirstPropertyValue('rrule')
	return {
		uid: tekst('uid'),
		titel: tekst('summary'),
		locatie: tekst('location'),
		beschrijving: tekst('description'),
		kleur: tekst('color').toLowerCase(),
		status: tekst('status').toUpperCase(),
		transp: tekst('transp').toUpperCase() === 'TRANSPARENT' ? 'TRANSPARENT' : 'OPAQUE',
		deelnemers,
		organisator: org ? { email: adres(org.getFirstValue()), naam: org.getParameter('cn') || '' } : null,
		herinneringen: [...new Set(herinneringen)].sort((a, b) => a - b),
		rrule: regel ? regel.toString() : '',
	}
}

/**
 * Begin, einde en duur van een VEVENT.
 *
 * @param {ICAL.Component} vevent VEVENT
 * @param {string} tz weergavetijdzone
 * @return {{start: object, duur: number, heleDag: boolean}|null}
 */
function tijden(vevent, tz) {
	const start = tijdstip(vevent.getFirstProperty('dtstart'), tz)
	if (!start) {
		return null
	}
	let duur
	const eind = tijdstip(vevent.getFirstProperty('dtend'), tz)
	const duurWaarde = vevent.getFirstPropertyValue('duration')
	if (eind) {
		duur = eind.utc - start.utc
	} else if (duurWaarde && typeof duurWaarde.toSeconds === 'function') {
		duur = duurWaarde.toSeconds() * 1000
	} else {
		duur = start.heleDag ? DAG_MS : 0
	}
	if (start.heleDag) {
		duur = Math.max(DAG_MS, Math.round(duur / DAG_MS) * DAG_MS)
	}
	return { start, duur: Math.max(0, duur), heleDag: start.heleDag }
}

/**
 * Splits een VCALENDAR in hoofdafspraak en uitzonderingen.
 *
 * @param {ICAL.Component} comp VCALENDAR
 * @return {{hoofd: ICAL.Component|null, uitzonderingen: ICAL.Component[]}}
 */
export function onderdelen(comp) {
	const vevents = comp.getAllSubcomponents('vevent')
	return {
		hoofd: vevents.find((v) => !v.hasProperty('recurrence-id')) || null,
		uitzonderingen: vevents.filter((v) => v.hasProperty('recurrence-id')),
	}
}

/**
 * @param {ICAL.Component} vevent VEVENT
 * @return {boolean} heeft deze afspraak een herhaling?
 */
function herhaalt(vevent) {
	return vevent.hasProperty('rrule') || vevent.hasProperty('rdate')
}

/**
 * Alle tijdwaarden van een (meervoudige) eigenschap als sleutels.
 *
 * @param {ICAL.Component} vevent VEVENT
 * @param {string} naam 'exdate' of 'rdate'
 * @param {string} tz weergavetijdzone
 * @return {Array<{utc: number, tijd: ICAL.Time}>}
 */
function tijdLijst(vevent, naam, tz) {
	const uit = []
	for (const prop of vevent.getAllProperties(naam)) {
		for (const t of prop.getValues()) {
			if (t && typeof t.year === 'number') {
				uit.push({ utc: naarUtc(velden(t), zoneVan(prop, t), tz, t), tijd: t })
			}
		}
	}
	return uit
}

/**
 * Doorloop de begintijden van een herhalende hoofdafspraak.
 * De callback krijgt de sleutel (UTC-ms, of datum-ms bij hele dag) en kan
 * `false` teruggeven om te stoppen.
 *
 * @param {ICAL.Component} hoofd hoofd-VEVENT
 * @param {string} tz weergavetijdzone
 * @param {(...args: unknown[]) => unknown} bezoek callback(sleutel)
 * @param {number} totSleutel stop zodra een regel voorbij deze sleutel is
 */
export function doorloopReeks(hoofd, tz, bezoek, totSleutel = Infinity) {
	const begin = tijdstip(hoofd.getFirstProperty('dtstart'), tz)
	if (!begin) {
		return
	}
	const uitgesloten = new Set(tijdLijst(hoofd, 'exdate', tz).map((e) => e.utc))
	const sleutels = new Set()
	const kandidaten = []

	const voegToe = (sleutel) => {
		if (!sleutels.has(sleutel) && !uitgesloten.has(sleutel)) {
			sleutels.add(sleutel)
			kandidaten.push(sleutel)
		}
	}

	const regels = hoofd.getAllProperties('rrule').map((p) => p.getFirstValue()).filter(Boolean)
	if (regels.length === 0 || !regels.some((r) => r.count)) {
		voegToe(begin.utc)
	}
	for (const { utc } of tijdLijst(hoofd, 'rdate', tz)) {
		if (utc <= totSleutel) {
			voegToe(utc)
		}
	}

	for (const regel of regels) {
		const zonderEind = regel.clone()
		zonderEind.until = null
		let grens = Infinity
		let grensOpVelden = false
		if (regel.until) {
			if (regel.until.isDate) {
				// t/m die dag, in kloktijd van de afspraak
				grens = velden(regel.until) + DAG_MS - 1
				grensOpVelden = true
			} else if (regel.until.zone && regel.until.zone.tzid === 'UTC') {
				grens = velden(regel.until)
			} else {
				grens = velden(regel.until)
				grensOpVelden = true
			}
		}
		let iterator
		try {
			iterator = zonderEind.iterator(begin.tijd)
		} catch {
			continue
		}
		let stappen = 0
		let volgende
		while (stappen++ < MAX_STAPPEN && (volgende = iterator.next())) {
			const wandMs = velden(volgende)
			const sleutel = naarUtc(wandMs, begin.zone, tz, volgende)
			if ((grensOpVelden ? wandMs : sleutel) > grens || sleutel > totSleutel) {
				break
			}
			voegToe(sleutel)
		}
	}

	kandidaten.sort((a, b) => a - b)
	for (const sleutel of kandidaten) {
		if (bezoek(sleutel) === false) {
			return
		}
	}
}

/**
 * Klap een agenda-object uit tot losse voorkomens binnen een periode.
 *
 * @param {ICAL.Component} comp VCALENDAR
 * @param {Date} vanWand begin van de periode (wand-datum)
 * @param {Date} totWand einde van de periode (wand-datum, exclusief)
 * @param {string} tz weergavetijdzone
 * @return {Array<object>} voorkomens
 */
export function klapUit(comp, vanWand, totWand, tz) {
	const { hoofd, uitzonderingen } = onderdelen(comp)
	const uit = []
	const van = vanWand.getTime()
	const tot = totWand.getTime()

	const maak = (vevent, startSleutel, duur, heleDag, recurrentieId, isUitzondering, reeks) => {
		const wandStart = heleDag ? startSleutel : utcNaarWandMs(startSleutel, tz)
		const wandEind = heleDag ? startSleutel + duur : utcNaarWandMs(startSleutel + duur, tz)
		if (wandStart >= tot || (wandEind <= van && !(wandEind === wandStart && wandStart >= van))) {
			return
		}
		const gegevens = leesVevent(vevent)
		if (gegevens.status === 'CANCELLED') {
			return
		}
		uit.push({
			...gegevens,
			heleDag,
			start: heleDag ? null : startSleutel,
			eind: heleDag ? null : startSleutel + duur,
			wandStart: new Date(wandStart),
			wandEind: new Date(wandEind),
			herhalend: reeks,
			reeksZone: opslagZone(hoofd || vevent, tz),
			recurrentieId,
			isUitzondering,
			reeksRegel: reeks && hoofd ? (leesVevent(hoofd).rrule || '') : '',
		})
	}

	const uitzonderingSleutels = new Set()
	for (const vevent of uitzonderingen) {
		const rid = tijdstip(vevent.getFirstProperty('recurrence-id'), tz)
		const t = tijden(vevent, tz)
		if (!rid || !t) {
			continue
		}
		uitzonderingSleutels.add(rid.utc)
		maak(vevent, t.start.utc, t.duur, t.heleDag, rid.utc, true, true)
	}

	if (hoofd) {
		const t = tijden(hoofd, tz)
		if (t) {
			if (!herhaalt(hoofd)) {
				maak(hoofd, t.start.utc, t.duur, t.heleDag, null, false, false)
			} else {
				// ruime bovengrens: kloktijd kan hooguit ±14 uur van UTC afwijken
				const totSleutel = tot + 15 * 3600 * 1000
				doorloopReeks(hoofd, tz, (sleutel) => {
					if (uitzonderingSleutels.has(sleutel)) {
						return
					}
					if (sleutel + t.duur < van - 15 * 3600 * 1000) {
						return
					}
					maak(hoofd, sleutel, t.duur, t.heleDag, sleutel, false, true)
				}, totSleutel)
			}
		}
	}
	return uit
}

/* ------------------------------------------------------------------ */
/* Schrijven                                                           */
/* ------------------------------------------------------------------ */

/**
 * @return {string} nieuwe UID
 */
export function nieuweUid() {
	const c = globalThis.crypto
	if (c && typeof c.randomUUID === 'function') {
		return c.randomUUID()
	}
	return 'bf-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12)
}

/**
 * @param {number} ms pseudo-UTC-ms
 * @param {boolean} alsDatum alleen datum
 * @param {boolean} utc als UTC-tijd (met Z)
 * @return {ICAL.Time}
 */
function maakTijd(ms, alsDatum = false, utc = false) {
	const d = new Date(ms)
	const gegevens = {
		year: d.getUTCFullYear(),
		month: d.getUTCMonth() + 1,
		day: d.getUTCDate(),
		isDate: alsDatum,
	}
	if (!alsDatum) {
		gegevens.hour = d.getUTCHours()
		gegevens.minute = d.getUTCMinutes()
		gegevens.second = d.getUTCSeconds()
	}
	return new ICAL.Time(gegevens, utc ? ICAL.Timezone.utcTimezone : undefined)
}

/**
 * @return {ICAL.Time} nu, in UTC
 */
function nuUtc() {
	return maakTijd(Math.floor(Date.now() / 1000) * 1000, false, true)
}

/**
 * Zorg dat het VCALENDAR een VTIMEZONE-blok voor de zone bevat.
 *
 * @param {ICAL.Component} comp VCALENDAR
 * @param {string} tzid tijdzone
 */
function borgTijdzone(comp, tzid) {
	const aanwezig = comp.getAllSubcomponents('vtimezone')
		.some((z) => z.getFirstPropertyValue('tzid') === tzid)
	if (aanwezig) {
		return
	}
	const zone = tijdzones().getTimezoneForId(tzid)?.toICALJs()
	if (!zone) {
		return
	}
	const blok = new ICAL.Component(JSON.parse(JSON.stringify(zone.toJSON())))
	// VTIMEZONE hoort vóór de VEVENT's
	const vevents = [...comp.getAllSubcomponents('vevent')]
	vevents.forEach((v) => comp.removeSubcomponent(v))
	comp.addSubcomponent(blok)
	vevents.forEach((v) => comp.addSubcomponent(v))
}

/**
 * Zet een tijd-eigenschap (DTSTART, DTEND, RECURRENCE-ID).
 *
 * @param {ICAL.Component} vevent VEVENT
 * @param {string} naam naam van de eigenschap
 * @param {number} wandMs kloktijd in de weergavetijdzone (of datum bij hele dag)
 * @param {boolean} heleDag hele dag
 * @param {string} tzid tijdzone waarin wordt opgeslagen
 * @param {string} tz weergavetijdzone
 */
function zetTijd(vevent, naam, wandMs, heleDag, tzid, tz) {
	vevent.removeAllProperties(naam)
	const prop = new ICAL.Property(naam)
	if (heleDag) {
		prop.setValue(maakTijd(wandMs, true))
	} else {
		const inZone = !tzid || tzid === tz ? wandMs : utcNaarWandMs(wandNaarUtcMs(wandMs, tz), tzid)
		const utc = ['Etc/UTC', 'UTC', 'GMT', 'Etc/GMT'].includes(tzid)
		prop.setValue(maakTijd(inZone, false, utc))
		if (tzid && !utc) prop.setParameter('tzid', tzid)
	}
	vevent.addProperty(prop)
}

/**
 * @param {ICAL.Component} vevent VEVENT
 * @param {string} naam eigenschap
 * @param {string} waarde tekst; leeg verwijdert de eigenschap
 */
function zetTekst(vevent, naam, waarde) {
	if (waarde === null || waarde === undefined || waarde === '') {
		vevent.removeAllProperties(naam)
	} else {
		vevent.updatePropertyWithValue(naam, waarde)
	}
}

/**
 * In welke tijdzone moet deze afspraak opgeslagen worden?
 *
 * @param {ICAL.Component|null} vevent bestaand VEVENT
 * @param {string} tz weergavetijdzone
 * @return {string}
 */
function opslagZone(vevent, tz) {
	const prop = vevent?.getFirstProperty('dtstart')
	if (prop) {
		const zone = zoneVan(prop, prop.getFirstValue())
		if (zone.soort === 'utc') return 'UTC'
		if (zone.soort === 'zwevend') return ''
		if (zone.soort === 'zone') {
			return zone.tzid
		}
	}
	return tz
}

/**
 * Zet de inhoud van een concept in een VEVENT.
 *
 * @param {ICAL.Component} comp VCALENDAR waar het VEVENT in zit
 * @param {ICAL.Component} vevent VEVENT
 * @param {object} concept bewerkte gegevens
 * @param {object} ctx { tz, gebruiker }
 * @param {object} opties { metRegel: herhaling overnemen uit concept }
 * @param {boolean} opties.metRegel herhaling overnemen uit het concept
 */
export function pasVeventAan(comp, vevent, concept, ctx, { metRegel = true } = {}) {
	const tz = ctx.tz
	const tzid = opslagZone(vevent, tz)
	const oudeStart = vevent.getFirstProperty('dtstart')?.toICALString()
	const oudeEind = vevent.getFirstProperty('dtend')?.toICALString()

	zetTekst(vevent, 'summary', concept.titel || '(Geen titel)')
	zetTekst(vevent, 'location', concept.locatie)
	zetTekst(vevent, 'description', concept.beschrijving)
	zetTekst(vevent, 'color', concept.kleur)
	vevent.updatePropertyWithValue('transp', concept.transp === 'TRANSPARENT' ? 'TRANSPARENT' : 'OPAQUE')

	const start = concept.start.getTime()
	let eind = concept.eind.getTime()
	if (concept.heleDag && eind <= start) {
		eind = start + DAG_MS
	}
	if (!concept.heleDag && eind < start) {
		eind = start
	}
	zetTijd(vevent, 'dtstart', start, concept.heleDag, tzid, tz)
	zetTijd(vevent, 'dtend', eind, concept.heleDag, tzid, tz)
	vevent.removeAllProperties('duration')
	if (!concept.heleDag && tzid && tzid !== 'UTC') {
		borgTijdzone(comp, tzid)
	}

	if (metRegel) {
		vevent.removeAllProperties('rrule')
		if (concept.rrule) {
			vevent.addPropertyWithValue('rrule', ICAL.Recur.fromString(concept.rrule))
		}
	}

	// Herinneringen: alleen de relatieve (t.o.v. het begin) worden beheerd
	const wanted = new Set(concept.herinneringen || [])
	const kept = new Set()
	for (const alarm of [...vevent.getAllSubcomponents('valarm')]) {
		const seconds = editableReminder(alarm)
		if (seconds === null) continue
		if (wanted.has(seconds)) kept.add(seconds)
		else vevent.removeSubcomponent(alarm)
	}
	for (const seconden of wanted) {
		if (kept.has(seconden)) continue
		const alarm = new ICAL.Component('valarm')
		alarm.addPropertyWithValue('action', 'DISPLAY')
		alarm.addPropertyWithValue('description', concept.titel || 'Herinnering')
		const trigger = new ICAL.Property('trigger')
		trigger.setValue(ICAL.Duration.fromSeconds(-seconden))
		trigger.setParameter('related', 'START')
		alarm.addProperty(trigger)
		vevent.addSubcomponent(alarm)
	}

	// Deelnemers: bestaande regels (met antwoordstatus) blijven staan
	const gewenst = new Map((concept.deelnemers || []).map((d) => [d.email.toLowerCase(), d]))
	for (const prop of vevent.getAllProperties('attendee')) {
		const email = adres(prop.getFirstValue())
		if (gewenst.has(email)) {
			gewenst.delete(email)
		} else {
			vevent.removeProperty(prop)
		}
	}
	for (const d of gewenst.values()) {
		const prop = new ICAL.Property('attendee')
		prop.setValue('mailto:' + d.email)
		if (d.naam) {
			prop.setParameter('cn', d.naam)
		}
		prop.setParameter('cutype', d.soort || 'INDIVIDUAL')
		prop.setParameter('role', d.rol || 'REQ-PARTICIPANT')
		prop.setParameter('partstat', 'NEEDS-ACTION')
		prop.setParameter('rsvp', 'TRUE')
		vevent.addProperty(prop)
	}
	const heeftDeelnemers = vevent.getAllProperties('attendee').length > 0
	if (heeftDeelnemers && !vevent.hasProperty('organizer') && ctx.gebruiker?.email) {
		const org = new ICAL.Property('organizer')
		org.setValue('mailto:' + ctx.gebruiker.email)
		if (ctx.gebruiker.naam) {
			org.setParameter('cn', ctx.gebruiker.naam)
		}
		vevent.addProperty(org)
	}
	if (!heeftDeelnemers) {
		vevent.removeAllProperties('organizer')
	}

	const nu = nuUtc()
	vevent.updatePropertyWithValue('dtstamp', nu)
	vevent.updatePropertyWithValue('last-modified', nu)
	if (!vevent.hasProperty('created')) {
		vevent.updatePropertyWithValue('created', nu)
	}
	const tijdGewijzigd = oudeStart !== vevent.getFirstProperty('dtstart').toICALString()
		|| oudeEind !== vevent.getFirstProperty('dtend').toICALString()
	const volgnummer = Number(vevent.getFirstPropertyValue('sequence') || 0)
	vevent.updatePropertyWithValue('sequence', oudeStart && tijdGewijzigd ? volgnummer + 1 : volgnummer)
}

/**
 * Maak een nieuw agenda-object.
 *
 * @param {object} concept gegevens van de afspraak
 * @param {object} ctx { tz, gebruiker }
 * @return {{ics: string, uid: string}}
 */
export function nieuwObject(concept, ctx) {
	const comp = new ICAL.Component('vcalendar')
	comp.addPropertyWithValue('version', '2.0')
	comp.addPropertyWithValue('prodid', PRODID)
	comp.addPropertyWithValue('calscale', 'GREGORIAN')
	const vevent = new ICAL.Component('vevent')
	const uid = nieuweUid()
	vevent.addPropertyWithValue('uid', uid)
	comp.addSubcomponent(vevent)
	pasVeventAan(comp, vevent, concept, ctx)
	return { ics: comp.toString(), uid }
}

/**
 * Concept (bewerkbare kopie) op basis van een voorkomen.
 *
 * @param {object} v voorkomen uit klapUit
 * @return {object}
 */
export function conceptVan(v) {
	return {
		titel: v.titel,
		locatie: v.locatie,
		beschrijving: v.beschrijving,
		kleur: v.kleur,
		transp: v.transp,
		heleDag: v.heleDag,
		start: new Date(v.wandStart),
		eind: new Date(v.wandEind),
		rrule: v.herhalend ? v.reeksRegel : '',
		herinneringen: [...v.herinneringen],
		deelnemers: v.deelnemers.map((d) => ({ ...d })),
	}
}

/**
 * Verschuif een tijd-eigenschap (kloktijd) met een aantal ms.
 *
 * @param {ICAL.Property} prop eigenschap met één of meer tijdwaarden
 * @param {number} delta verschuiving in ms
 */
function verschuif(prop, delta) {
	const waarden = prop.getValues().map((t) => {
		if (!t || typeof t.year !== 'number') {
			return t
		}
		const isUtc = !t.isDate && t.zone && t.zone.tzid === 'UTC'
		return maakTijd(velden(t) + (t.isDate ? Math.round(delta / DAG_MS) * DAG_MS : delta), t.isDate, isUtc)
	})
	if (waarden.length === 1) {
		prop.setValue(waarden[0])
	} else {
		prop.setValues(waarden)
	}
}

/**
 * Vind het VEVENT dat bij een voorkomen hoort.
 *
 * @param {ICAL.Component} comp VCALENDAR
 * @param {object} voorkomen voorkomen
 * @param {string} tz weergavetijdzone
 * @return {ICAL.Component|null}
 */
function veventVan(comp, voorkomen, tz) {
	const { hoofd, uitzonderingen } = onderdelen(comp)
	if (voorkomen.isUitzondering) {
		return uitzonderingen.find((v) => tijdstip(v.getFirstProperty('recurrence-id'), tz)?.utc === voorkomen.recurrentieId) || null
	}
	return hoofd
}

/**
 * Wijzig de hele afspraak (of de hele reeks).
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {object} voorkomen het voorkomen dat bewerkt werd
 * @param {object} concept nieuwe gegevens
 * @param {object} ctx { tz, gebruiker }
 * @return {string} nieuwe iCalendar-tekst
 */
export function wijzigAlle(comp, voorkomen, concept, ctx) {
	const { hoofd, uitzonderingen } = onderdelen(comp)
	if (!hoofd || !voorkomen.herhalend) {
		const doel = hoofd || veventVan(comp, voorkomen, ctx.tz)
		pasVeventAan(comp, doel, concept, ctx, { metRegel: Boolean(hoofd) })
		return comp.toString()
	}
	const t = tijden(hoofd, ctx.tz)
	const hoofdWand = t.heleDag ? t.start.utc : utcNaarWandMs(t.start.utc, ctx.tz)
	const delta = concept.start.getTime() - voorkomen.wandStart.getTime()
	const soortGewijzigd = t.heleDag !== concept.heleDag
	const regelGewijzigd = (concept.rrule || '') !== (leesVevent(hoofd).rrule || '')
	let nieuweStart = hoofdWand + delta
	if (concept.heleDag) {
		nieuweStart = Math.floor(nieuweStart / DAG_MS) * DAG_MS
	}
	const duur = concept.eind.getTime() - concept.start.getTime()
	pasVeventAan(comp, hoofd, {
		...concept,
		start: new Date(nieuweStart),
		eind: new Date(nieuweStart + duur),
	}, ctx)

	if (soortGewijzigd || regelGewijzigd) {
		// De oude uitzonderingen passen niet meer bij de nieuwe reeks
		uitzonderingen.forEach((v) => comp.removeSubcomponent(v))
		hoofd.removeAllProperties('exdate')
	} else if (delta !== 0) {
		hoofd.getAllProperties('exdate').forEach((p) => verschuif(p, delta))
		uitzonderingen.forEach((v) => {
			const rid = v.getFirstProperty('recurrence-id')
			if (rid) {
				verschuif(rid, delta)
			}
		})
	}
	return comp.toString()
}

/**
 * Wijzig alleen dit ene voorkomen van een reeks (maakt een uitzondering).
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {object} voorkomen het voorkomen
 * @param {object} concept nieuwe gegevens
 * @param {object} ctx { tz, gebruiker }
 * @return {string} nieuwe iCalendar-tekst
 */
export function wijzigDeze(comp, voorkomen, concept, ctx) {
	const { hoofd } = onderdelen(comp)
	let doel = voorkomen.isUitzondering ? veventVan(comp, voorkomen, ctx.tz) : null
	if (!doel) {
		if (!hoofd) {
			throw new Error('Afspraak niet gevonden')
		}
		doel = new ICAL.Component(JSON.parse(JSON.stringify(hoofd.toJSON())))
		for (const naam of ['rrule', 'rdate', 'exdate', 'recurrence-id']) {
			doel.removeAllProperties(naam)
		}
		// RECURRENCE-ID in dezelfde vorm als DTSTART van de reeks
		const begin = tijdstip(hoofd.getFirstProperty('dtstart'), ctx.tz)
		const rid = new ICAL.Property('recurrence-id')
		if (begin.heleDag) {
			rid.setValue(maakTijd(voorkomen.recurrentieId, true))
		} else if (begin.zone.soort === 'utc') {
			rid.setValue(maakTijd(voorkomen.recurrentieId, false, true))
		} else if (begin.zone.soort === 'zone') {
			rid.setValue(maakTijd(utcNaarWandMs(voorkomen.recurrentieId, begin.zone.tzid)))
			rid.setParameter('tzid', hoofd.getFirstProperty('dtstart').getParameter('tzid'))
		} else if (begin.zone.soort === 'ical') {
			const utcTijd = maakTijd(voorkomen.recurrentieId, false, true)
			const lokaal = utcTijd.convertToZone(begin.zone.ical)
			rid.setValue(maakTijd(velden(lokaal)))
			rid.setParameter('tzid', hoofd.getFirstProperty('dtstart').getParameter('tzid'))
		} else {
			rid.setValue(maakTijd(utcNaarWandMs(voorkomen.recurrentieId, ctx.tz)))
		}
		doel.addProperty(rid)
		comp.addSubcomponent(doel)
	}
	pasVeventAan(comp, doel, concept, ctx, { metRegel: false })
	return comp.toString()
}

// Partition multi-value properties without losing TZID or VALUE=DATE.
function keepDates(event, tz, keep, delta = 0) {
	for (const name of ['rdate', 'exdate']) {
		for (const prop of [...event.getAllProperties(name)]) {
			const dates = prop.getValues().filter((time) => {
				if (typeof time?.year !== 'number') throw new Error('Unsupported calendar period')
				return keep(naarUtc(velden(time), zoneVan(prop, time), tz, time))
			})
			if (!dates.length) event.removeProperty(prop)
			else {
				prop.setValues(dates)
				if (delta) verschuif(prop, delta)
			}
		}
	}
}

// An extra RDATE is not a new anchor for a weekly/monthly rule. Re-anchoring
// there would also extend an expired COUNT. Keep single-date edits available.
export function checkSplit(comp, key, tz) {
	const { hoofd } = onderdelen(comp)
	if (!hoofd?.hasProperty('rrule') || !hoofd.hasProperty('rdate')) return
	if (!tijdLijst(hoofd, 'rdate', tz).some(({ utc }) => utc === key)) return
	const rule = new ICAL.Component(JSON.parse(JSON.stringify(hoofd.toJSON())))
	rule.removeAllProperties('rdate')
	rule.removeAllProperties('exdate')
	let regular = false
	doorloopReeks(rule, tz, (s) => { if (s === key) regular = true }, key)
	if (!regular) throw Object.assign(new Error('Cannot split at an extra occurrence'), { code: 'EXTRA_DATE' })
}

/**
 * Beëindig een reeks vlak vóór een voorkomen.
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {number} sleutel recurrentieId van het eerste voorkomen dat vervalt
 * @param {string} tz weergavetijdzone
 * @param {boolean} [vanAnder] reeks van een andere organisator: zijn versienummer niet ophogen
 * @return {number} aantal voorkomens dat overblijft (volgens de regel, vóór uitsluitingen)
 */
export function kapAf(comp, sleutel, tz, vanAnder = false) {
	const { hoofd, uitzonderingen } = onderdelen(comp)
	const begin = tijdstip(hoofd.getFirstProperty('dtstart'), tz)
	// COUNT describes the original rule, before EXDATE and RDATE adjustments.
	const ruleOnly = new ICAL.Component(JSON.parse(JSON.stringify(hoofd.toJSON())))
	ruleOnly.removeAllProperties('rdate')
	ruleOnly.removeAllProperties('exdate')
	keepDates(hoofd, tz, (time) => time < sleutel)
	let ervoor = 0
	doorloopReeks(ruleOnly, tz, (s) => {
		if (s >= sleutel) {
			return false
		}
		ervoor++
	}, sleutel)
	for (const prop of hoofd.getAllProperties('rrule')) {
		const regel = prop.getFirstValue().clone()
		regel.count = null
		if (begin.heleDag) regel.until = maakTijd(sleutel - DAG_MS, true)
		else if (begin.zone.soort === 'zwevend') regel.until = maakTijd(utcNaarWandMs(sleutel - 1000, tz))
		else regel.until = maakTijd(sleutel - 1000, false, true)
		prop.setValue(regel)
	}
	for (const v of uitzonderingen) {
		const rid = tijdstip(v.getFirstProperty('recurrence-id'), tz)
		if (rid && rid.utc >= sleutel) {
			comp.removeSubcomponent(v)
		}
	}
	const nu = nuUtc()
	hoofd.updatePropertyWithValue('last-modified', nu)
	// SEQUENCE en DTSTAMP zijn van de organisator: anders lijkt zijn volgende update of annulering ouder (AG6)
	if (!vanAnder) {
		hoofd.updatePropertyWithValue('dtstamp', nu)
		hoofd.updatePropertyWithValue('sequence', Number(hoofd.getFirstPropertyValue('sequence') || 0) + 1)
	}
	return ervoor
}

/**
 * Is dit voorkomen het eerste van de reeks?
 *
 * @param {ICAL.Component} comp VCALENDAR
 * @param {object} voorkomen voorkomen
 * @param {string} tz weergavetijdzone
 * @return {boolean}
 */
export function isEerste(comp, voorkomen, tz) {
	const { hoofd } = onderdelen(comp)
	if (!hoofd) {
		return true
	}
	let eerste = null
	doorloopReeks(hoofd, tz, (s) => {
		eerste = s
		return false
	}, voorkomen.recurrentieId)
	return eerste === null || voorkomen.recurrentieId <= eerste
}

/**
 * Wijzig dit en alle volgende voorkomens: de oude reeks stopt, een nieuwe begint.
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast tot de ingekorte reeks)
 * @param {object} voorkomen het voorkomen
 * @param {object} concept nieuwe gegevens
 * @param {object} ctx { tz, gebruiker }
 * @return {{oud: string|null, nieuw: string|null, alle: string|null}} `alle` is gevuld als de hele reeks gewijzigd is
 */
export function wijzigVolgende(comp, voorkomen, concept, ctx) {
	checkSplit(comp, voorkomen.recurrentieId, ctx.tz)
	if (isEerste(comp, voorkomen, ctx.tz)) {
		return { oud: null, nieuw: null, alle: wijzigAlle(comp, voorkomen, concept, ctx) }
	}
	const { hoofd } = onderdelen(comp)
	const oudeRegel = leesVevent(hoofd).rrule || ''
	const origineel = JSON.parse(JSON.stringify(hoofd.toJSON()))
	const split = voorkomen.recurrentieId
	const delta = concept.start.getTime() - voorkomen.wandStart.getTime()
	const following = onderdelen(comp).uitzonderingen.filter((event) =>
		tijdstip(event.getFirstProperty('recurrence-id'), ctx.tz)?.utc >= split)
	const ervoor = kapAf(comp, split, ctx.tz)

	const nieuw = new ICAL.Component('vcalendar')
	nieuw.addPropertyWithValue('version', '2.0')
	nieuw.addPropertyWithValue('prodid', PRODID)
	nieuw.addPropertyWithValue('calscale', 'GREGORIAN')
	const vevent = new ICAL.Component(origineel)
	keepDates(vevent, ctx.tz, (time) => time >= split, delta)
	for (const naam of ['recurrence-id', 'sequence', 'created']) {
		vevent.removeAllProperties(naam)
	}
	// antwoorden gelden niet voor de nieuwe reeks
	vevent.removeAllProperties('attendee')
	const uid = nieuweUid()
	vevent.updatePropertyWithValue('uid', uid)
	nieuw.addSubcomponent(vevent)
	for (const zone of comp.getAllSubcomponents('vtimezone')) {
		nieuw.addSubcomponent(new ICAL.Component(JSON.parse(JSON.stringify(zone.toJSON()))))
	}
	for (const event of following) {
		event.updatePropertyWithValue('uid', uid)
		if (delta) verschuif(event.getFirstProperty('recurrence-id'), delta)
		nieuw.addSubcomponent(event)
	}

	let regel = concept.rrule || ''
	if (regel && regel === oudeRegel) {
		const aantal = /(?:^|;)COUNT=(\d+)/i.exec(regel)
		if (aantal) {
			const rest = Math.max(1, Number(aantal[1]) - ervoor)
			regel = regel.replace(/COUNT=\d+/i, 'COUNT=' + rest)
		}
	}
	pasVeventAan(nieuw, vevent, { ...concept, rrule: regel }, ctx)
	return { oud: comp.toString(), nieuw: nieuw.toString(), alle: null }
}

/**
 * Wat er bij het verwijderen met de organisator moet gebeuren (AG4). Zonder keuze van de gebruiker
 * gaat er nooit een afwijzing uit.
 *
 * @param {object} v voorkomen
 * @param {string} bereik 'deze' | 'volgende' | 'alle'
 * @return {'nvt'|'stil'|'vraag'|'vraagStil'} nvt: geen uitnodiging; stil: al geweigerd; vraag: afmelden of stil;
 *   vraagStil: afmelden kan niet (je bent geen deelnemer, het is de agenda van een collega, of een deel van de
 *   reeks vanaf een dag: daarvoor kent de server geen afwijzing)
 */
export function verwijderBericht(v, bereik) {
	if (!v.uitgenodigd) {
		return 'nvt'
	}
	// In de agenda van een collega zou de server uit zíjn naam afwijzen
	if (!v.mijnStatus || v.agenda?.gedeeld) {
		return 'vraagStil'
	}
	if (v.mijnStatus === 'DECLINED') {
		return 'stil'
	}
	return bereik === 'volgende' ? 'vraagStil' : 'vraag'
}

/**
 * Verwijder alleen dit voorkomen uit een reeks.
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {object} voorkomen het voorkomen
 * @param {string} tz weergavetijdzone
 * @return {string|null} nieuwe iCalendar-tekst, of null als het object helemaal weg moet
 */
export function verwijderDeze(comp, voorkomen, tz) {
	const { hoofd } = onderdelen(comp)
	if (voorkomen.isUitzondering) {
		const v = veventVan(comp, voorkomen, tz)
		if (v) {
			comp.removeSubcomponent(v)
		}
	}
	if (!hoofd) {
		return comp.getAllSubcomponents('vevent').length ? comp.toString() : null
	}
	const dtstart = hoofd.getFirstProperty('dtstart')
	const begin = tijdstip(dtstart, tz)
	const ex = new ICAL.Property('exdate')
	if (begin.heleDag) {
		ex.setValue(maakTijd(voorkomen.recurrentieId, true))
	} else if (begin.zone.soort === 'zone') {
		ex.setValue(maakTijd(utcNaarWandMs(voorkomen.recurrentieId, begin.zone.tzid)))
		ex.setParameter('tzid', dtstart.getParameter('tzid'))
	} else {
		ex.setValue(maakTijd(voorkomen.recurrentieId, false, true))
	}
	hoofd.addProperty(ex)
	const nu = nuUtc()
	hoofd.updatePropertyWithValue('last-modified', nu)
	if (!voorkomen.uitgenodigd) {
		hoofd.updatePropertyWithValue('sequence', Number(hoofd.getFirstPropertyValue('sequence') || 0) + 1)
	}
	return comp.toString()
}

/**
 * Verwijder dit en alle volgende voorkomens.
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {object} voorkomen het voorkomen
 * @param {string} tz weergavetijdzone
 * @return {string|null} nieuwe iCalendar-tekst, of null als het object helemaal weg moet
 */
export function verwijderVolgende(comp, voorkomen, tz) {
	const { hoofd, uitzonderingen } = onderdelen(comp)
	if (!hoofd) {
		// A detached series may contain several separate exceptions in a single resource.
		for (const event of uitzonderingen) {
			const key = tijdstip(event.getFirstProperty('recurrence-id'), tz)?.utc
			if (key != null && key >= voorkomen.recurrentieId) comp.removeSubcomponent(event)
		}
		return comp.getAllSubcomponents('vevent').length ? comp.toString() : null
	}
	checkSplit(comp, voorkomen.recurrentieId, tz)
	if (isEerste(comp, voorkomen, tz)) {
		return null
	}
	kapAf(comp, voorkomen.recurrentieId, tz, voorkomen.uitgenodigd)
	return comp.toString()
}

/**
 * Zet het antwoord (PARTSTAT) van een deelnemer. Bij weigeren telt de afspraak niet meer als bezet
 * (TRANSP:TRANSPARENT); wordt een weigering herroepen, dan weer wel. Een TRANSPARENT die de
 * organisator zelf koos, blijft staan (AG2).
 *
 * @param {ICAL.Component} comp VCALENDAR (wordt aangepast)
 * @param {string|string[]} adressen eigen adres(sen) van de deelnemer
 * @param {string} status ACCEPTED, TENTATIVE of DECLINED
 * @return {string} nieuwe iCalendar-tekst
 */
export function zetAntwoord(comp, adressen, status) {
	const mijn = (Array.isArray(adressen) ? adressen : [adressen]).map((a) => String(a || '').toLowerCase()).filter(Boolean)
	for (const vevent of comp.getAllSubcomponents('vevent')) {
		let gevonden = false
		let wasGeweigerd = false
		for (const prop of vevent.getAllProperties('attendee')) {
			if (mijn.includes(adres(prop.getFirstValue()))) {
				wasGeweigerd ||= String(prop.getParameter('partstat') || '').toUpperCase() === 'DECLINED'
				prop.setParameter('partstat', status)
				prop.removeParameter('rsvp')
				gevonden = true
			}
		}
		if (gevonden && status === 'DECLINED') {
			vevent.updatePropertyWithValue('transp', 'TRANSPARENT')
		} else if (gevonden && wasGeweigerd) {
			vevent.updatePropertyWithValue('transp', 'OPAQUE')
		}
	}
	return comp.toString()
}

/**
 * Lees de bezette perioden uit een VFREEBUSY-antwoord.
 *
 * @param {string} ics iCalendar-tekst met VFREEBUSY
 * @return {Array<{start: number, eind: number, soort: string}>} perioden in UTC-ms
 */
export function leesVrijBezet(ics) {
	const uit = []
	const comp = ontleed(ics)
	for (const fb of comp.getAllSubcomponents('vfreebusy')) {
		for (const prop of fb.getAllProperties('freebusy')) {
			const soort = (prop.getParameter('fbtype') || 'BUSY').toUpperCase()
			if (soort === 'FREE') {
				continue
			}
			for (const periode of prop.getValues()) {
				const start = periode.start
				const eind = periode.end || (periode.duration
					? (() => {
							const e = periode.start.clone()
							e.addDuration(periode.duration)
							return e
						})()
					: null)
				if (start && eind) {
					uit.push({ start: velden(start), eind: velden(eind), soort })
				}
			}
		}
	}
	return uit.sort((a, b) => a.start - b.start)
}

/**
 * Bouw een VFREEBUSY-verzoek voor de scheduling-outbox.
 *
 * @param {object} gegevens { organisator, deelnemers: string[], van: number, tot: number } (UTC-ms)
 * @param {string} gegevens.organisator e-mailadres van de aanvrager
 * @param {string[]} gegevens.deelnemers e-mailadressen
 * @param {number} gegevens.van begin in UTC-ms
 * @param {number} gegevens.tot einde in UTC-ms
 * @return {string} iCalendar-tekst
 */
export function vrijBezetVerzoek({ organisator, deelnemers, van, tot }) {
	const comp = new ICAL.Component('vcalendar')
	comp.addPropertyWithValue('version', '2.0')
	comp.addPropertyWithValue('prodid', PRODID)
	comp.addPropertyWithValue('method', 'REQUEST')
	const fb = new ICAL.Component('vfreebusy')
	fb.addPropertyWithValue('uid', nieuweUid())
	fb.addPropertyWithValue('dtstamp', nuUtc())
	fb.addPropertyWithValue('dtstart', maakTijd(van, false, true))
	fb.addPropertyWithValue('dtend', maakTijd(tot, false, true))
	fb.addPropertyWithValue('organizer', 'mailto:' + organisator)
	for (const email of deelnemers) {
		fb.addPropertyWithValue('attendee', 'mailto:' + email)
	}
	comp.addSubcomponent(fb)
	return comp.toString()
}
