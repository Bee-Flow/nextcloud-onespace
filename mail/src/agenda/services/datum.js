// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Datumhulpjes op "wand"-datums (zie tz.js): Date-objecten waarvan de
 * UTC-velden de kloktijd in de weergavetijdzone bevatten.
 * Week begint op maandag. De notatie volgt de regio-instelling van Nextcloud.
 */
import { LOCALE } from '../../services/l10n.js'

export const DAG_MS = 24 * 3600 * 1000
export const MINUUT_MS = 60 * 1000
const TAAL = typeof document === 'undefined' ? 'nl-NL' : LOCALE

/**
 * @param {number} j jaar
 * @param {number} m maand (1-12)
 * @param {number} d dag
 * @param {number} u uur
 * @param {number} min minuut
 * @return {Date}
 */
export function wand(j, m, d, u = 0, min = 0) {
	return new Date(Date.UTC(j, m - 1, d, u, min))
}

/**
 * @param {Date} d wand-datum
 * @return {Date} dezelfde dag om 00:00
 */
export function beginVanDag(d) {
	return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

/**
 * @param {Date} d wand-datum
 * @param {number} n aantal dagen (mag negatief)
 * @return {Date}
 */
export function plusDagen(d, n) {
	return new Date(d.getTime() + n * DAG_MS)
}

/**
 * @param {Date} d wand-datum
 * @param {number} n aantal maanden (mag negatief); dag wordt afgekapt op maandlengte
 * @return {Date}
 */
export function plusMaanden(d, n) {
	const doel = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1, d.getUTCHours(), d.getUTCMinutes()))
	const laatste = new Date(Date.UTC(doel.getUTCFullYear(), doel.getUTCMonth() + 1, 0)).getUTCDate()
	doel.setUTCDate(Math.min(d.getUTCDate(), laatste))
	return doel
}

/**
 * @param {Date} d wand-datum
 * @return {Date} maandag 00:00 van de week waarin d valt
 */
export function beginVanWeek(d) {
	const dag = (d.getUTCDay() + 6) % 7 // maandag = 0
	return plusDagen(beginVanDag(d), -dag)
}

/**
 * @param {Date} d wand-datum
 * @return {Date} de eerste van de maand, 00:00
 */
export function beginVanMaand(d) {
	return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))
}

/**
 * @param {Date} a wand-datum
 * @param {Date} b wand-datum
 * @return {boolean}
 */
export function zelfdeDag(a, b) {
	return a.getUTCFullYear() === b.getUTCFullYear()
		&& a.getUTCMonth() === b.getUTCMonth()
		&& a.getUTCDate() === b.getUTCDate()
}

/**
 * @param {Date} d wand-datum
 * @return {string} JJJJ-MM-DD
 */
export function isoDatum(d) {
	return d.toISOString().slice(0, 10)
}

/**
 * @param {Date} d wand-datum
 * @return {string} UU:MM
 */
export function isoTijd(d) {
	return d.toISOString().slice(11, 16)
}

/**
 * @param {string} tekst JJJJ-MM-DD
 * @param {string} tijd optioneel UU:MM
 * @return {Date|null}
 */
export function leesIsoDatum(tekst, tijd = '00:00') {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tekst || '')
	const t = /^(\d{1,2}):(\d{2})/.exec(tijd || '')
	if (!m || !t) {
		return null
	}
	return wand(Number(m[1]), Number(m[2]), Number(m[3]), Number(t[1]), Number(t[2]))
}

/**
 * ISO-weeknummer.
 *
 * @param {Date} d wand-datum
 * @return {number}
 */
export function weekNummer(d) {
	const dag = beginVanDag(d)
	const donderdag = plusDagen(dag, 3 - ((dag.getUTCDay() + 6) % 7))
	const eersteJan = new Date(Date.UTC(donderdag.getUTCFullYear(), 0, 1))
	return 1 + Math.round((donderdag - eersteJan) / (7 * DAG_MS) - 0.4999)
}

const fmtCache = new Map()
/**
 * @param {object} opties Intl-opties
 * @return {Intl.DateTimeFormat}
 */
function fmt(opties) {
	const sleutel = JSON.stringify(opties)
	if (!fmtCache.has(sleutel)) {
		fmtCache.set(sleutel, new Intl.DateTimeFormat(TAAL, { timeZone: 'UTC', ...opties }))
	}
	return fmtCache.get(sleutel)
}

const weekdagen = Array.from({ length: 7 }, (_, i) => wand(2024, 1, i + 1)) // 1 januari 2024 was een maandag
export const WEEKDAGEN_KORT = weekdagen.map((d) => fmt({ weekday: 'short' }).format(d).replace(/\./g, ''))
export const WEEKDAGEN_LANG = weekdagen.map((d) => fmt({ weekday: 'long' }).format(d))
export const MAANDEN = Array.from({ length: 12 }, (_, i) => fmt({ month: 'long' }).format(wand(2024, i + 1, 1)))

/**
 * Index van de weekdag met maandag = 0.
 *
 * @param {Date} d wand-datum
 * @return {number}
 */
export function weekdagIndex(d) {
	return (d.getUTCDay() + 6) % 7
}

/** @param {Date} d wand-datum @return {string} bijv. "10:00" */
export const tijd = (d) => fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
/** @param {Date} d wand-datum @return {string} bijv. "vrijdag 13 november 2026" */
export const dagVoluit = (d) => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
/** @param {Date} d wand-datum @return {string} bijv. "vrijdag 13 november" */
export const dagLang = (d) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d)
/** @param {Date} d wand-datum @return {string} bijv. "vr 13 nov" */
export const dagKort = (d) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(/\./g, '')
/** @param {Date} d wand-datum @return {string} bijv. "13 nov 2026" */
export const datumKort = (d) => fmt({ day: 'numeric', month: 'short', year: 'numeric' }).format(d).replace(/\./g, '')
/** @param {Date} d wand-datum @return {string} bijv. "13-11-2026" */
export const datumCijfers = (d) => fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(d)
/** @param {Date} d wand-datum @return {string} bijv. "november 2026" */
export const maandJaar = (d) => fmt({ month: 'long', year: 'numeric' }).format(d)
/** @param {Date} d wand-datum @return {string} bijv. "nov" */
export const maandKort = (d) => fmt({ month: 'short' }).format(d).replace(/\./g, '')

/**
 * Titel voor een reeks dagen, bijv. "november 2026" of "nov – dec 2026".
 *
 * @param {Date} van eerste dag
 * @param {Date} tot laatste dag (inclusief)
 * @return {string}
 */
export function periodeTitel(van, tot) {
	if (van.getUTCFullYear() !== tot.getUTCFullYear()) {
		return `${maandKort(van)} ${van.getUTCFullYear()} – ${maandKort(tot)} ${tot.getUTCFullYear()}`
	}
	if (van.getUTCMonth() !== tot.getUTCMonth()) {
		return `${maandKort(van)} – ${maandKort(tot)} ${tot.getUTCFullYear()}`
	}
	return maandJaar(van)
}

/**
 * Leesbare tijdsaanduiding van een afspraak.
 *
 * @param {Date} start wand-begin
 * @param {Date} eind wand-einde (bij hele dag: exclusief)
 * @param {boolean} heleDag hele-dag-afspraak
 * @return {string}
 */
export function periodeTekst(start, eind, heleDag) {
	if (heleDag) {
		const laatste = plusDagen(eind, -1)
		if (laatste <= start) {
			return dagVoluit(start)
		}
		return `${dagKort(start)} – ${dagKort(laatste)} ${laatste.getUTCFullYear()}`
	}
	if (zelfdeDag(start, eind)) {
		return `${dagLang(start)} · ${tijd(start)} – ${tijd(eind)}`
	}
	return `${dagKort(start)} ${tijd(start)} – ${dagKort(eind)} ${tijd(eind)}`
}

/**
 * Lees een getypte tijd: "9", "930", "9:30", "09.30", "14u15" → "UU:MM".
 *
 * @param {string} tekst invoer
 * @return {string|null} genormaliseerde tijd, of null als het geen tijd is
 */
export function leesTijd(tekst) {
	const m = /^(\d{1,2})\s*[:.uh]?\s*(\d{2})?$/i.exec(String(tekst || '').trim())
		|| /^(\d{1,2})(\d{2})$/.exec(String(tekst || '').trim())
	if (!m) {
		return null
	}
	const uur = Number(m[1])
	const min = Number(m[2] || 0)
	if (uur > 23 || min > 59) {
		return null
	}
	return `${String(uur).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}
