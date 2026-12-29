// SPDX-License-Identifier: AGPL-3.0-or-later
// Datumgroepen voor de berichtenlijst en leesbare datums.
import { LOCALE, t } from './l10n.js'

const DAG = 86400000

/**
 * @param {Date} d datum
 * @return {Date} middernacht (lokale tijd) van die dag
 */
export function dagBegin(d) {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/**
 * Maandag van de week waarin d valt.
 *
 * @param {Date} d datum
 * @return {Date}
 */
export function weekBegin(d) {
	const b = dagBegin(d)
	b.setDate(b.getDate() - ((b.getDay() + 6) % 7))
	return b
}

/**
 * Groep waarin een bericht in de lijst valt. De sleutel is stabiel (voor tests en sortering),
 * de titel is voor het scherm.
 *
 * @param {number} tijd tijdstip van het bericht in ms
 * @param {Date} nu huidig tijdstip
 * @return {{sleutel: string, titel: string}}
 */
export function datumGroep(tijd, nu = new Date()) {
	const vandaag = dagBegin(nu).getTime()
	const week = weekBegin(nu).getTime()
	const maand = new Date(nu.getFullYear(), nu.getMonth(), 1).getTime()
	const vorigeMaand = new Date(nu.getFullYear(), nu.getMonth() - 1, 1).getTime()
	if (tijd >= vandaag + DAG) {
		return { sleutel: 'toekomst', titel: t('Later') }
	}
	if (tijd >= vandaag) {
		return { sleutel: 'vandaag', titel: t('Vandaag') }
	}
	if (tijd >= vandaag - DAG) {
		return { sleutel: 'gisteren', titel: t('Gisteren') }
	}
	if (tijd >= week) {
		return { sleutel: 'dezeweek', titel: t('Eerder deze week') }
	}
	if (tijd >= week - 7 * DAG) {
		return { sleutel: 'vorigeweek', titel: t('Vorige week') }
	}
	if (tijd >= maand) {
		return { sleutel: 'dezemaand', titel: t('Eerder deze maand') }
	}
	if (tijd >= vorigeMaand) {
		return { sleutel: 'vorigemaand', titel: t('Vorige maand') }
	}
	return { sleutel: 'ouder', titel: t('Ouder') }
}

const fmt = (opties) => new Intl.DateTimeFormat(LOCALE, opties)
const TIJD = fmt({ hour: '2-digit', minute: '2-digit' })
const WEEKDAG = fmt({ weekday: 'short' })
const DAGMAAND = fmt({ day: 'numeric', month: 'short' })
const KORT = fmt({ day: 'numeric', month: 'numeric', year: '2-digit' })
const VOLUIT = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const DAGVOLUIT = fmt({ weekday: 'long', day: 'numeric', month: 'long' })

/**
 * Korte datum voor in de lijst: tijd (vandaag), weekdag (deze week), dag+maand (dit jaar), anders kort.
 *
 * @param {number} tijd ms
 * @param {Date} nu nu
 * @return {string}
 */
export function korteDatum(tijd, nu = new Date()) {
	const d = new Date(tijd)
	const vandaag = dagBegin(nu).getTime()
	if (tijd >= vandaag && tijd < vandaag + DAG) {
		return TIJD.format(d)
	}
	if (tijd >= vandaag - 6 * DAG && tijd < vandaag) {
		return `${WEEKDAG.format(d)} ${TIJD.format(d)}`
	}
	if (d.getFullYear() === nu.getFullYear()) {
		return DAGMAAND.format(d)
	}
	return KORT.format(d)
}

export const volleDatum = (tijd) => VOLUIT.format(new Date(tijd))

/**
 * Laatste dag van een hele-dag-afspraak. Het einde (DTEND) is exclusief; rekenen in kalenderdagen,
 * omdat een dag bij de overgang naar zomer- of wintertijd geen 24 uur duurt.
 *
 * @param {Date} begin begin van de eerste dag
 * @param {Date|null} [einde] exclusief einde
 * @return {Date} middernacht van de laatste dag
 */
export function laatsteDag(begin, einde) {
	const eerste = dagBegin(begin)
	if (!einde) {
		return eerste
	}
	const laatste = new Date(einde.getFullYear(), einde.getMonth(), einde.getDate() - 1)
	return laatste > eerste ? laatste : eerste
}

const inZone = new Map()

/**
 * Formatter in een vaste tijdzone (voor de agendaweergaven, die de zone van de agenda volgen).
 *
 * @param {string} soort 'tijd' | 'dag' | 'dagkort' | 'zone'
 * @param {string} tz IANA-tijdzone
 * @return {Intl.DateTimeFormat}
 */
function zoneFmt(soort, tz) {
	const sleutel = soort + '|' + tz
	if (!inZone.has(sleutel)) {
		const opties = {
			tijd: { hour: '2-digit', minute: '2-digit' },
			dag: { weekday: 'long', day: 'numeric', month: 'long' },
			dagkort: { weekday: 'short', day: 'numeric', month: 'short' },
			zone: { timeZoneName: 'short' },
		}[soort]
		let f
		try {
			f = fmt({ ...opties, timeZone: tz })
		} catch {
			f = fmt(opties)
		}
		inZone.set(sleutel, f)
	}
	return inZone.get(sleutel)
}

/**
 * @param {number|Date} tijd tijdstip
 * @param {string} [tz] tijdzone; zonder: die van de browser
 * @return {string} bijv. 09:30
 */
export const tijdTekst = (tijd, tz) => (tz ? zoneFmt('tijd', tz) : TIJD).format(new Date(tijd))

/**
 * @param {number|Date} tijd tijdstip
 * @param {string} [tz] tijdzone; zonder: die van de browser
 * @return {string} bijv. maandag 30 november
 */
export const dagTekst = (tijd, tz) => (tz ? zoneFmt('dag', tz) : DAGVOLUIT).format(new Date(tijd))

/**
 * @param {number|Date} tijd tijdstip
 * @param {string} [tz] tijdzone; zonder: die van de browser
 * @return {string} bijv. ma 30 nov
 */
export const dagKortTekst = (tijd, tz) => (tz ? zoneFmt('dagkort', tz) : fmt({ weekday: 'short', day: 'numeric', month: 'short' })).format(new Date(tijd))

/**
 * Korte naam van een tijdzone (bijv. CET), alleen als die op dat moment een andere klok heeft dan de browser.
 *
 * @param {number|Date} tijd tijdstip
 * @param {string} tz tijdzone van de agenda
 * @return {string} leeg als de klok gelijk is
 */
export function zoneVerschil(tijd, tz) {
	if (!tz) {
		return ''
	}
	const d = new Date(tijd)
	try {
		const klok = (f) => f.formatToParts(d).filter((p) => p.type === 'hour' || p.type === 'minute' || p.type === 'day').map((p) => p.value).join(':')
		const hier = fmt({ day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
		const daar = fmt({ day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz })
		if (klok(hier) === klok(daar)) {
			return ''
		}
		return zoneFmt('zone', tz).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value || tz
	} catch {
		return ''
	}
}

/**
 * JJJJ-MM-DD in lokale tijd.
 *
 * @param {Date} d datum
 * @return {string}
 */
export function isoDag(d) {
	const p = (x) => String(x).padStart(2, '0')
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/**
 * Vaste keuzes voor opvolgen en later herinneren.
 *
 * @param {string} keuze 'vandaag' | 'morgen' | 'volgendeweek' | 'vanavond' | 'weekend'
 * @param {Date} nu nu
 * @return {Date} het tijdstip (08:00 voor dagen, 18:00 voor vanavond)
 */
export function keuzeDatum(keuze, nu = new Date()) {
	const d = dagBegin(nu)
	if (keuze === 'vanavond') {
		d.setHours(18)
		return d
	}
	if (keuze === 'morgen') {
		d.setDate(d.getDate() + 1)
	} else if (keuze === 'volgendeweek') {
		const w = weekBegin(nu)
		w.setDate(w.getDate() + 7)
		d.setTime(w.getTime())
	} else if (keuze === 'weekend') {
		const w = weekBegin(nu)
		w.setDate(w.getDate() + 5)
		if (w <= d) {
			w.setDate(w.getDate() + 7)
		}
		d.setTime(w.getTime())
	}
	d.setHours(8)
	return d
}

/**
 * Tekst bij een opvolgdatum (JJJJ-MM-DD) ten opzichte van vandaag.
 *
 * @param {string} dag JJJJ-MM-DD
 * @param {Date} nu nu
 * @return {{tekst: string, telaat: boolean}}
 */
export function opvolgTekst(dag, nu = new Date()) {
	const [j, m, d] = dag.split('-').map(Number)
	const verschil = Math.round((new Date(j, m - 1, d).getTime() - dagBegin(nu).getTime()) / DAG)
	if (verschil < 0) {
		return { tekst: t('Te laat'), telaat: true }
	}
	if (verschil === 0) {
		return { tekst: t('Vandaag'), telaat: false }
	}
	if (verschil === 1) {
		return { tekst: t('Morgen'), telaat: false }
	}
	return { tekst: DAGMAAND.format(new Date(j, m - 1, d)), telaat: false }
}
