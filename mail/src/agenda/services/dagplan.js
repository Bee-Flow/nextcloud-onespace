// SPDX-License-Identifier: AGPL-3.0-or-later
// Voor het weekoverzicht in Mail rekenen we met kalenderdagen in de
// agenda-tijdzone. De twee daggrenzen kunnen 23, 24 of 25 uur uit elkaar liggen.
import { beginVanDag, beginVanWeek, DAG_MS, isoDatum, MINUUT_MS, plusDagen, wand } from './datum.js'
import { utcNaarWand, wandNaarUtc } from './tz.js'

/**
 * Zet een lokale ICAL-datum zonder tijd om zonder de datum te verschuiven.
 *
 * @param {Date} d lokale datum
 */
const kalenderdag = (d) => wand(d.getFullYear(), d.getMonth() + 1, d.getDate())

/**
 * Lijst en compacte maand delen dezelfde daggrenzen en sortering. Een afspraak
 * die precies om middernacht eindigt hoort alleen op de voorgaande dag.
 *
 * @param {object[]} voorkomens afspraken met wandStart en wandEind
 * @param {Date} van eerste kalenderdag
 * @param {Date} tot eerste dag na de periode
 * @return {Map<number, object[]>} afspraken per dag, hele dag eerst
 */
export function dagGroepen(voorkomens, van, tot) {
	const perDag = new Map()
	for (const v of voorkomens) {
		const eerste = Math.max(+beginVanDag(v.wandStart), +van)
		const laatste = Math.min(Math.max(+v.wandStart, +v.wandEind - 1), +tot - 1)
		for (let d = eerste; d <= laatste; d += DAG_MS) {
			if (!perDag.has(d)) {
				perDag.set(d, [])
			}
			perDag.get(d).push(v)
		}
	}
	for (const items of perDag.values()) {
		items.sort((a, b) => Number(Boolean(b.heleDag)) - Number(Boolean(a.heleDag)) || a.wandStart - b.wandStart)
	}
	return perDag
}

/**
 * @param {Date} dag wand-datum binnen de week
 * @param {string} tz tijdzone van de agenda
 * @return {{begin: Date, einde: Date}} de week als echte tijdstippen, inclusief zwevende datums
 */
export function weekBereik(dag, tz) {
	const maandag = beginVanWeek(dag)
	const volgende = plusDagen(maandag, 7)
	return {
		begin: new Date(Math.min(+maandag, wandNaarUtc(maandag, tz))),
		einde: new Date(Math.max(+volgende, wandNaarUtc(volgende, tz))),
	}
}

/**
 * @param {Date} dag een wand-datum in de gekozen week
 * @param {object[]} afspraken gebeurtenissen uit CalDAV, begin en einde als Date
 * @param {string} tz tijdzone van de agenda
 * @return {object[]} zeven dagen met de afspraken die een deel van die dag beslaan
 */
export function weekIndeling(dag, afspraken, tz) {
	const maandag = beginVanWeek(dag)
	const week = Array.from({ length: 7 }, (_, index) => {
		const datum = plusDagen(maandag, index)
		return { datum, iso: isoDatum(datum), begin: wandNaarUtc(datum, tz), einde: wandNaarUtc(plusDagen(datum, 1), tz), afspraken: [] }
	})
	for (const a of afspraken) {
		if (!Number.isFinite(+a.begin) || !Number.isFinite(+a.einde) || a.geannuleerd || a.mijnStatus === 'DECLINED') {
			continue
		}
		const begin = a.heleDag ? wandNaarUtc(kalenderdag(a.begin), tz) : +a.begin
		const einde = a.heleDag ? wandNaarUtc(kalenderdag(a.einde), tz) : +a.einde
		for (const d of week) {
			// Een eindtijd op middernacht telt niet mee op de volgende dag.
			if (begin < d.einde && Math.max(begin + 1, einde) > d.begin) {
				d.afspraken.push(a)
			}
		}
	}
	return week
}

/**
 * Maximaal drie vrije halve uren, gespreid over de werkdag van 9 tot 17 uur.
 * Alleen suggesties. Het bewerkscherm beslist over opslaan.
 *
 * @param {object} dag één dag uit weekIndeling
 * @param {string} tz tijdzone
 * @param {number} nu huidig tijdstip in ms
 * @return {Date[]} begin van elk voorstel, als wand-datum
 */
export function vrijeMomenten(dag, tz, nu) {
	const bezet = dag.afspraken.filter((a) => !a.transparant)
	if (dag.einde <= nu || bezet.some((a) => a.heleDag)) {
		return []
	}
	const vrij = []
	for (let half = 18; half < 34; half++) {
		const tijd = new Date(+beginVanDag(dag.datum) + half * 30 * MINUUT_MS)
		const start = wandNaarUtc(tijd, tz)
		const eind = start + 30 * MINUUT_MS
		if (start <= nu || +utcNaarWand(start, tz) !== +tijd || bezet.some((a) => +a.begin < eind && +a.einde > start && +a.einde > +a.begin)) {
			continue
		}
		vrij.push(tijd)
	}
	return vrij.length <= 3 ? vrij : [vrij[0], vrij[Math.floor(vrij.length / 2)], vrij.at(-1)]
}

/**
 * @param {object[]} lijst afspraken van de gekozen dag
 * @param {string} [sleutel] afspraak die nu bewerkt wordt
 * @return {object[]} alleen de tijden die echte bezetting vormen
 */
function bezetteTijden(lijst, sleutel) {
	return lijst.filter((v) => (!sleutel || v.sleutel !== sleutel)
		&& v.transp !== 'TRANSPARENT' && v.mijnStatus !== 'DECLINED' && v.status !== 'CANCELLED'
		&& v.wandEind > v.wandStart)
}

/**
 * @param {object} concept de nog niet opgeslagen afspraak
 * @param {object[]} bezig bezette perioden in de agenda
 * @param {Date} nu huidige tijd in de agendatijdzone
 * @return {Date[]} beginmomenten waarop de hele afspraak past
 */
function starttijden(concept, bezig, nu) {
	const { start, eind, rrule, deelnemers } = concept
	const duur = eind - start
	const begin = +beginVanDag(start)
	if (duur <= 0 || concept.heleDag || concept.transp === 'TRANSPARENT' || rrule || deelnemers?.length || +eind > +plusDagen(new Date(begin), 1)) {
		return []
	}
	const kwartier = 15 * MINUUT_MS
	const min = Math.max(begin + 9 * 60 * MINUUT_MS, +nu || 0)
	const max = begin + 17 * 60 * MINUUT_MS - duur
	const momenten = []
	for (let tijd = Math.ceil(min / kwartier) * kwartier; tijd <= max; tijd += kwartier) {
		if (!bezig.some((v) => v.wandStart < tijd + duur && v.wandEind > tijd)) {
			momenten.push(new Date(tijd))
		}
	}
	return momenten
}

/**
 * @param {object} concept de nog niet opgeslagen afspraak
 * @param {object[]} lijst zichtbare afspraken
 * @param {string} sleutel afspraak die nu bewerkt wordt
 * @param {Date} nu huidige tijd in de agendatijdzone
 * @return {Date[]} tot drie alternatieven met behoud van duur
 */
export function dagAlternatieven(concept, lijst, sleutel, nu) {
	const opties = starttijden(concept, bezetteTijden(lijst, sleutel), nu).filter((d) => +d !== +concept.start)
	return opties.length <= 3 ? opties : [opties[0], opties[Math.floor(opties.length / 2)], opties.at(-1)]
}

/**
 * Controleer één afspraak tegenover de zichtbare agenda's. Toon eventueel
 * een later tijdstip op dezelfde dag, met dezelfde duur en zonder overlap.
 *
 * @param {object} concept invoer uit de editor in de agendatijdzone
 * @param {object[]} lijst afspraken op deze dag
 * @param {string} [sleutel] voorkomen dat al wordt bewerkt
 * @param {Date} [nu] wandtijd waaronder geen nieuw voorstel wordt gedaan
 * @return {{conflict: object, voorstel: Date|null}|null} advies, geen automatische wijziging
 */
export function tijdAdvies(concept, lijst, sleutel, nu) {
	const { start, eind, heleDag, transp } = concept
	const duur = eind - start
	if (duur <= 0 || heleDag || transp === 'TRANSPARENT') {
		return null
	}
	const bezig = bezetteTijden(lijst, sleutel)
	const overlapt = (tijd) => bezig.find((v) => v.wandStart < tijd + duur && v.wandEind > tijd)
	const conflict = overlapt(+start)
	if (!conflict) {
		return null
	}
	// Geen vrij-tijdsuggestie voor gasten, een hele reeks of een ander etmaal.
	return { conflict, voorstel: starttijden(concept, bezig, nu).find((tijd) => tijd >= start) || null }
}
