// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Herhalingsregels (RRULE) vertalen van en naar de keuzes in het
 * bewerkscherm, en leesbaar weergeven in de taal van de gebruiker.
 */

import { t } from '../../services/l10n.js'
import { utcNaarWandMs, wandNaarUtcMs } from './tz.js'
import { datumKort, MAANDEN, WEEKDAGEN_LANG, weekdagIndex } from './datum.js'

export const DAGCODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
export const RANGTELWOORD = { 1: t('eerste'), 2: t('tweede'), 3: t('derde'), 4: t('vierde'), 5: t('vijfde'), '-1': t('laatste') }

/**
 * @param {string} regel RRULE-tekst, bijv. "FREQ=WEEKLY;BYDAY=MO"
 * @return {object} onderdelen met sleutels in hoofdletters
 */
export function ontleedRegel(regel) {
	const uit = {}
	for (const deel of String(regel || '').replace(/^RRULE:/i, '').split(';')) {
		const [k, v] = deel.split('=')
		if (k && v !== undefined) {
			uit[k.toUpperCase()] = v.toUpperCase()
		}
	}
	return uit
}

/**
 * De hoeveelste weekdag van de maand is deze datum (1-5)?
 *
 * @param {Date} d wand-datum
 * @return {number}
 */
export function weekVanMaand(d) {
	return Math.ceil(d.getUTCDate() / 7)
}

/**
 * Valt deze datum in de laatste zeven dagen van de maand?
 *
 * @param {Date} d wand-datum
 * @return {boolean}
 */
function isLaatsteWeek(d) {
	const laatste = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
	return d.getUTCDate() + 7 > laatste
}

/**
 * De vaste keuzes voor het herhaalmenu, passend bij de begindatum.
 *
 * @param {Date} start wand-datum van het begin
 * @return {Array<{id: string, label: string, regel: string}>}
 */
export function keuzes(start) {
	const dag = DAGCODES[weekdagIndex(start)]
	const dagNaam = WEEKDAGEN_LANG[weekdagIndex(start)]
	const n = weekVanMaand(start)
	const lijst = [
		{ id: 'geen', label: t('Niet herhalen'), regel: '' },
		{ id: 'dagelijks', label: t('Dagelijks'), regel: 'FREQ=DAILY' },
		{ id: 'wekelijks', label: t('Wekelijks op {dag}', { dag: dagNaam }), regel: `FREQ=WEEKLY;BYDAY=${dag}` },
	]
	if (n <= 4) {
		lijst.push({ id: 'maandelijks-weekdag', label: t('Maandelijks op de {rang} {dag}', { rang: RANGTELWOORD[n], dag: dagNaam }), regel: `FREQ=MONTHLY;BYDAY=${n}${dag}` })
	}
	if (isLaatsteWeek(start)) {
		lijst.push({ id: 'maandelijks-laatste', label: t('Maandelijks op de laatste {dag}', { dag: dagNaam }), regel: `FREQ=MONTHLY;BYDAY=-1${dag}` })
	}
	lijst.push(
		{ id: 'maandelijks-dag', label: t('Maandelijks op dag {dag}', { dag: start.getUTCDate() }), regel: `FREQ=MONTHLY;BYMONTHDAY=${start.getUTCDate()}` },
		{ id: 'jaarlijks', label: t('Jaarlijks op {dag} {maand}', { dag: start.getUTCDate(), maand: MAANDEN[start.getUTCMonth()] }), regel: 'FREQ=YEARLY' },
		{ id: 'werkdagen', label: t('Elke werkdag (maandag t/m vrijdag)'), regel: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },
	)
	return lijst
}

/**
 * Normaliseer een regel zodat gelijke regels gelijk vergelijken.
 *
 * @param {string} regel RRULE-tekst
 * @return {string}
 */
function genormaliseerd(regel) {
	const d = ontleedRegel(regel)
	if (d.INTERVAL === '1') {
		delete d.INTERVAL
	}
	delete d.WKST
	if (d.BYDAY) {
		d.BYDAY = d.BYDAY.split(',').sort((a, b) => DAGCODES.indexOf(a.slice(-2)) - DAGCODES.indexOf(b.slice(-2))).join(',')
	}
	return Object.keys(d).sort().map((k) => `${k}=${d[k]}`).join(';')
}

/**
 * Welke vaste keuze hoort bij deze regel? Anders 'aangepast'.
 *
 * @param {string} regel RRULE-tekst
 * @param {Date} start wand-datum van het begin
 * @return {string} id van de keuze
 */
export function keuzeVoorRegel(regel, start) {
	if (!regel) {
		return 'geen'
	}
	const norm = genormaliseerd(regel)
	const d = ontleedRegel(regel)
	if (norm === 'FREQ=WEEKLY') {
		return 'wekelijks'
	}
	if (norm === 'FREQ=MONTHLY') {
		return 'maandelijks-dag'
	}
	if (d.FREQ === 'YEARLY' && !d.COUNT && !d.UNTIL && (!d.INTERVAL || d.INTERVAL === '1')
		&& (!d.BYMONTH || Number(d.BYMONTH) === start.getUTCMonth() + 1)
		&& (!d.BYMONTHDAY || Number(d.BYMONTHDAY) === start.getUTCDate())
		&& !d.BYDAY && !d.BYSETPOS) {
		return 'jaarlijks'
	}
	for (const k of keuzes(start)) {
		if (k.regel && genormaliseerd(k.regel) === norm) {
			return k.id
		}
	}
	return 'aangepast'
}

// UNTIL is inclusive. Display the calendar date in the same zone used to
// encode the end of day, including days when the UTC offset changes.
function endDate(until, tz) {
	const day = until.slice(0, 4) + '-' + until.slice(4, 6) + '-' + until.slice(6, 8)
	if (!tz || !/^\d{8}T\d{6}Z$/.test(until)) return day
	const at = Date.parse(day + 'T' + until.slice(9, 11) + ':' + until.slice(11, 13) + ':' + until.slice(13, 15) + 'Z')
	return Number.isFinite(at) ? new Date(utcNaarWandMs(at, tz)).toISOString().slice(0, 10) : day
}

function inclusiveEnd(day, tz, allDay) {
	if (allDay) return day.replaceAll('-', '')
	if (!tz) return day.replaceAll('-', '') + 'T235959'
	const wall = Date.parse(day + 'T23:59:59Z')
	return new Date(wandNaarUtcMs(wall, tz)).toISOString().replaceAll(/[-:]/g, '').replace('.000Z', 'Z')
}

/**
 * Zet een regel om naar de velden van het "Aangepast"-paneel.
 *
 * @param {string} regel RRULE-tekst (mag leeg zijn)
 * @param {Date} start wand-datum van het begin
 * @return {object|null} null als de regel te ingewikkeld is voor het paneel
 */
export function regelNaarAangepast(regel, start, tz = 'UTC') {
	const d = ontleedRegel(regel)
	const standaard = {
		freq: 'WEEKLY',
		interval: 1,
		dagen: [DAGCODES[weekdagIndex(start)]],
		maandModus: 'dag',
		einde: 'nooit',
		tot: '',
		aantal: 10,
	}
	if (!regel) {
		return standaard
	}
	const bekend = ['FREQ', 'INTERVAL', 'BYDAY', 'BYMONTHDAY', 'BYMONTH', 'COUNT', 'UNTIL', 'WKST']
	if (Object.keys(d).some((k) => !bekend.includes(k))) {
		return null
	}
	if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(d.FREQ)) {
		return null
	}
	const uit = { ...standaard, freq: d.FREQ, interval: Math.max(1, Number(d.INTERVAL || 1)) }
	if (d.FREQ === 'WEEKLY') {
		if (d.BYDAY) {
			const dagen = d.BYDAY.split(',')
			if (dagen.some((x) => !DAGCODES.includes(x))) {
				return null
			}
			uit.dagen = dagen
		}
		if (d.BYMONTHDAY || d.BYMONTH) {
			return null
		}
	} else if (d.FREQ === 'MONTHLY') {
		if (d.BYDAY) {
			const m = /^(-?\d)([A-Z]{2})$/.exec(d.BYDAY)
			if (!m || m[2] !== DAGCODES[weekdagIndex(start)]) {
				return null
			}
			uit.maandModus = m[1] === '-1' ? 'laatste' : 'weekdag'
		} else if (d.BYMONTHDAY && Number(d.BYMONTHDAY) !== start.getUTCDate()) {
			return null
		}
		if (d.BYMONTH) {
			return null
		}
	} else if (d.BYDAY || (d.FREQ === 'DAILY' && (d.BYMONTHDAY || d.BYMONTH))) {
		return null
	}
	if (d.COUNT) {
		uit.einde = 'na'
		uit.aantal = Number(d.COUNT)
	} else if (d.UNTIL) {
		uit.einde = 'op'
		uit.tot = endDate(d.UNTIL, tz)
	}
	return uit
}

/**
 * Bouw een regel uit de velden van het "Aangepast"-paneel.
 *
 * @param {object} a velden (zie regelNaarAangepast)
 * @param {Date} start wand-datum van het begin
 * @return {string} RRULE-tekst
 */
export function aangepastNaarRegel(a, start, tz = 'UTC', allDay = false) {
	const delen = [`FREQ=${a.freq}`]
	if (Number(a.interval) > 1) {
		delen.push(`INTERVAL=${Math.floor(Number(a.interval))}`)
	}
	const dag = DAGCODES[weekdagIndex(start)]
	if (a.freq === 'WEEKLY') {
		const dagen = (a.dagen && a.dagen.length ? a.dagen : [dag])
			.slice().sort((x, y) => DAGCODES.indexOf(x) - DAGCODES.indexOf(y))
		delen.push(`BYDAY=${dagen.join(',')}`)
	} else if (a.freq === 'MONTHLY') {
		if (a.maandModus === 'weekdag') {
			delen.push(`BYDAY=${Math.min(4, weekVanMaand(start))}${dag}`)
		} else if (a.maandModus === 'laatste') {
			delen.push(`BYDAY=-1${dag}`)
		} else {
			delen.push(`BYMONTHDAY=${start.getUTCDate()}`)
		}
	}
	if (a.einde === 'na' && Number(a.aantal) > 0) {
		delen.push(`COUNT=${Math.floor(Number(a.aantal))}`)
	} else if (a.einde === 'op' && /^\d{4}-\d{2}-\d{2}$/.test(a.tot || '')) {
		delen.push('UNTIL=' + inclusiveEnd(a.tot, tz, allDay))
	}
	return delen.join(';')
}

/**
 * Omschrijf een herhalingsregel in het Nederlands.
 *
 * @param {string} regel RRULE-tekst
 * @param {Date} start wand-datum van het begin
 * @return {string} bijv. "Elke 2 weken op dinsdag en donderdag, tot 31 dec 2026"
 */
export function beschrijfRegel(regel, start, tz = 'UTC') {
	if (!regel) {
		return t('Niet herhalen')
	}
	const d = ontleedRegel(regel)
	const n = Math.max(1, Number(d.INTERVAL || 1))
	const dagNaam = (code) => WEEKDAGEN_LANG[DAGCODES.indexOf(code)]
	const opsomming = (lijst) => lijst.length <= 1
		? lijst.join('')
		: t('{reeks} en {laatste}', { reeks: lijst.slice(0, -1).join(', '), laatste: lijst.at(-1) })
	let tekst
	switch (d.FREQ) {
		case 'DAILY':
			tekst = n === 1 ? t('Dagelijks') : t('Elke {aantal} dagen', { aantal: n })
			break
		case 'WEEKLY': {
			const dagen = d.BYDAY
				? d.BYDAY.split(',').filter((x) => DAGCODES.includes(x)).sort((a, b) => DAGCODES.indexOf(a) - DAGCODES.indexOf(b))
				: [DAGCODES[weekdagIndex(start)]]
			if (n === 1 && dagen.join(',') === 'MO,TU,WE,TH,FR') {
				tekst = t('Elke werkdag')
			} else if (n === 1 && dagen.length === 7) {
				tekst = t('Dagelijks')
			} else {
				tekst = t('{regel} op {dagen}', { regel: n === 1 ? t('Wekelijks') : t('Elke {aantal} weken', { aantal: n }), dagen: opsomming(dagen.map(dagNaam)) })
			}
			break
		}
		case 'MONTHLY': {
			const basis = n === 1 ? t('Maandelijks') : t('Elke {aantal} maanden', { aantal: n })
			const m = /^(-?\d)([A-Z]{2})$/.exec(d.BYDAY || '')
			if (m && RANGTELWOORD[m[1]]) {
				tekst = t('{regel} op de {rang} {dag}', { regel: basis, rang: RANGTELWOORD[m[1]], dag: dagNaam(m[2]) })
			} else if (d.BYDAY && d.BYSETPOS && RANGTELWOORD[d.BYSETPOS] && DAGCODES.includes(d.BYDAY)) {
				tekst = t('{regel} op de {rang} {dag}', { regel: basis, rang: RANGTELWOORD[d.BYSETPOS], dag: dagNaam(d.BYDAY) })
			} else {
				tekst = t('{regel} op dag {dag}', { regel: basis, dag: d.BYMONTHDAY || start.getUTCDate() })
			}
			break
		}
		case 'YEARLY':
			tekst = t('{regel} op {dag} {maand}', { regel: n === 1 ? t('Jaarlijks') : t('Elke {aantal} jaar', { aantal: n }), dag: start.getUTCDate(), maand: MAANDEN[start.getUTCMonth()] })
			break
		default:
			return t('Aangepaste herhaling')
	}
	if (d.COUNT) {
		tekst = t('{regel}, {aantal} keer', { regel: tekst, aantal: d.COUNT })
	} else if (d.UNTIL) {
		const tot = new Date(endDate(d.UNTIL, tz) + 'T00:00:00Z')
		tekst = t('{regel}, tot {datum}', { regel: tekst, datum: datumKort(tot) })
	}
	return tekst
}
