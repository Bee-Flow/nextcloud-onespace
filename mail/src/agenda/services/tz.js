// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Tijdzonerekenwerk zonder externe bibliotheek, op basis van Intl.
 *
 * Begrippen:
 * - "utc"  : een echt tijdstip in milliseconden sinds epoch.
 * - "wand" : kloktijd in een tijdzone, opgeslagen als Date waarvan de
 *            UTC-velden de kloktijd bevatten ("pseudo-UTC"). Alle
 *            rasterberekeningen gebruiken uitsluitend de getUTC*-velden,
 *            zodat de tijdzone van de browser er niet toe doet.
 */

const formatters = new Map()

/**
 * @param {string} tz IANA-tijdzone
 * @return {Intl.DateTimeFormat}
 */
function formatter(tz) {
	let f = formatters.get(tz)
	if (!f) {
		f = new Intl.DateTimeFormat('en-US', {
			timeZone: tz,
			hourCycle: 'h23',
			year: 'numeric',
			month: 'numeric',
			day: 'numeric',
			hour: 'numeric',
			minute: 'numeric',
			second: 'numeric',
		})
		formatters.set(tz, f)
	}
	return f
}

const geldigCache = new Map()

/**
 * Kent deze JavaScript-omgeving de tijdzone?
 *
 * @param {string} tz naam van de tijdzone
 * @return {boolean}
 */
export function isGeldigeZone(tz) {
	if (!tz || typeof tz !== 'string') {
		return false
	}
	if (!geldigCache.has(tz)) {
		try {
			formatter(tz)
			geldigCache.set(tz, true)
		} catch {
			geldigCache.set(tz, false)
		}
	}
	return geldigCache.get(tz)
}

/**
 * Kloktijd (als pseudo-UTC-milliseconden) van een tijdstip in een zone.
 *
 * @param {number} utc tijdstip in ms
 * @param {string} tz IANA-tijdzone
 * @return {number} pseudo-UTC-ms van de kloktijd
 */
export function utcNaarWandMs(utc, tz) {
	const delen = {}
	for (const { type, value } of formatter(tz).formatToParts(new Date(utc))) {
		delen[type] = value
	}
	return Date.UTC(
		Number(delen.year),
		Number(delen.month) - 1,
		Number(delen.day),
		Number(delen.hour) % 24,
		Number(delen.minute),
		Number(delen.second),
	)
}

/**
 * UTC-offset (ms, oost = positief) van een zone op een tijdstip.
 *
 * @param {number} utc tijdstip in ms
 * @param {string} tz IANA-tijdzone
 * @return {number}
 */
export function offsetMs(utc, tz) {
	const heleSeconde = Math.floor(utc / 1000) * 1000
	return utcNaarWandMs(heleSeconde, tz) - heleSeconde
}

/**
 * Zet kloktijd in een zone om naar een echt tijdstip.
 *
 * Niet-bestaande kloktijden (de overgang naar zomertijd, 02:00–03:00)
 * schuiven een uur vooruit, conform RFC 5545. Dubbele kloktijden (de
 * overgang naar wintertijd) leveren de eerste keer op (nog zomertijd).
 *
 * @param {number} wandMs kloktijd als pseudo-UTC-ms
 * @param {string} tz IANA-tijdzone
 * @return {number} tijdstip in ms
 */
export function wandNaarUtcMs(wandMs, tz) {
	// Offset vlak vóór en vlak na het vermoedelijke tijdstip
	const offsetVoor = offsetMs(wandMs - 24 * 3600 * 1000, tz)
	const offsetNa = offsetMs(wandMs + 24 * 3600 * 1000, tz)
	if (offsetVoor === offsetNa) {
		return wandMs - offsetVoor
	}
	const kandidaatVoor = wandMs - offsetVoor
	const kandidaatNa = wandMs - offsetNa
	const klopt = (k) => utcNaarWandMs(k, tz) === wandMs
	if (klopt(kandidaatVoor)) {
		// bestaat (eventueel dubbel): de eerste keer wint
		return kandidaatVoor
	}
	if (klopt(kandidaatNa)) {
		return kandidaatNa
	}
	// kloktijd bestaat niet: interpreteer met de offset van vóór de sprong
	return kandidaatVoor
}

/**
 * @param {number} utc tijdstip in ms
 * @param {string} tz IANA-tijdzone
 * @return {Date} wand-datum (pseudo-UTC)
 */
export function utcNaarWand(utc, tz) {
	return new Date(utcNaarWandMs(utc, tz))
}

/**
 * @param {Date} wand wand-datum (pseudo-UTC)
 * @param {string} tz IANA-tijdzone
 * @return {number} tijdstip in ms
 */
export function wandNaarUtc(wand, tz) {
	return wandNaarUtcMs(wand.getTime(), tz)
}
