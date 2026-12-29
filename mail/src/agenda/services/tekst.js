// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Teksthulpjes: links herkennen, HTML uit gemigreerde beschrijvingen halen,
 * Talk-links vinden en leesbare tekstkleur kiezen.
 */

const URL_PATROON = /\bhttps?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/gi

/**
 * Splits tekst in gewone stukken en links.
 *
 * @param {string} tekst platte tekst
 * @return {Array<{tekst: string, url?: string}>}
 */
export function metLinks(tekst) {
	const uit = []
	let vorige = 0
	const bron = String(tekst || '')
	for (const m of bron.matchAll(URL_PATROON)) {
		if (m.index > vorige) {
			uit.push({ tekst: bron.slice(vorige, m.index) })
		}
		uit.push({ tekst: m[0], url: m[0] })
		vorige = m.index + m[0].length
	}
	if (vorige < bron.length) {
		uit.push({ tekst: bron.slice(vorige) })
	}
	return uit
}

/**
 * Beschrijvingen uit Google Agenda bevatten vaak HTML. Maak er platte tekst
 * van; links blijven als adres leesbaar (en worden daarna klikbaar gemaakt).
 *
 * @param {string} tekst beschrijving
 * @return {string}
 */
export function platteTekst(tekst) {
	const bron = String(tekst || '')
	if (!/<(br|p|a|div|span|b|i|u|ul|ol|li|strong|em|html-blob)\b[^>]*>/i.test(bron)) {
		return bron
	}
	return bron
		.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inhoud) => {
			const label = inhoud.replace(/<[^>]+>/g, '').trim()
			return !label || label === href ? href : `${label} (${href})`
		})
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|li|ul|ol)>/gi, '\n')
		.replace(/<li\b[^>]*>/gi, '• ')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, '\'')
		.replace(/&amp;/g, '&')
		.replace(/\n{3,}/g, '\n\n')
		.trim()
}

/**
 * Zoek een Talk-link op deze Nextcloud in locatie of beschrijving.
 *
 * @param {string} oorsprong bijv. https://cloud.voorbeeld.test
 * @param {...string} teksten velden om in te zoeken
 * @return {string} de link, of leeg
 */
export function talkLink(oorsprong, ...teksten) {
	for (const tekst of teksten) {
		for (const m of String(tekst || '').matchAll(URL_PATROON)) {
			// Echt ontleden: een tekstvergelijking laat host.evil.test en host@evil.test door
			try {
				const u = new URL(m[0])
				if (u.origin === new URL(oorsprong).origin && !u.username && !u.password
					&& /^\/(index\.php\/)?call\/[a-z0-9]+\/?$/i.test(u.pathname)) {
					return u.href
				}
			} catch {
				// geen geldige URL
			}
		}
	}
	return ''
}

/**
 * Kies zwarte of witte tekst bij een achtergrondkleur.
 *
 * @param {string} hex kleur als #rrggbb
 * @return {string} '#000000' of '#ffffff'
 */
export function contrastKleur(hex) {
	const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '')
	if (!m) {
		return '#ffffff'
	}
	const [r, g, b] = [m[1], m[2], m[3]].map((x) => {
		const v = parseInt(x, 16) / 255
		return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
	})
	const helderheid = 0.2126 * r + 0.7152 * g + 0.0722 * b
	return helderheid > 0.4 ? '#000000' : '#ffffff'
}

/** Kleuren voor losse afspraken (CSS-kleurnamen volgens RFC 7986), met Nederlandse naam. */
export const KLEUREN = [
	{ naam: 'Tomaat', css: 'tomato', hex: '#ff6347' },
	{ naam: 'Koraal', css: 'coral', hex: '#ff7f50' },
	{ naam: 'Goud', css: 'gold', hex: '#ffd700' },
	{ naam: 'Zeegroen', css: 'mediumseagreen', hex: '#3cb371' },
	{ naam: 'Bosgroen', css: 'forestgreen', hex: '#228b22' },
	{ naam: 'Turkoois', css: 'darkturquoise', hex: '#00ced1' },
	{ naam: 'Korenblauw', css: 'cornflowerblue', hex: '#6495ed' },
	{ naam: 'Koningsblauw', css: 'royalblue', hex: '#4169e1' },
	{ naam: 'Lavendel', css: 'mediumpurple', hex: '#9370db' },
	{ naam: 'Orchidee', css: 'orchid', hex: '#da70d6' },
	{ naam: 'Grafiet', css: 'dimgray', hex: '#696969' },
]

/**
 * @param {string} kleur CSS-kleurnaam of #rrggbb uit de afspraak
 * @return {string} #rrggbb of leeg als onbekend
 */
export function kleurHex(kleur) {
	const k = String(kleur || '').toLowerCase()
	if (/^#[0-9a-f]{6}$/.test(k)) {
		return k
	}
	return KLEUREN.find((x) => x.css === k)?.hex || ''
}

/** Vaste aanhef van de regel waarmee de meetinglink in de beschrijving staat. */
export const MEETING_AANHEF = 'Online meeting: '

/**
 * @param {string} link Talk-link, bijv. https://cloud.voorbeeld.test/call/ab12cd34
 * @return {string} het token van het gesprek, of leeg
 */
export function talkToken(link) {
	return /\/call\/([a-z0-9]+)/i.exec(String(link || ''))?.[1] || ''
}

/**
 * Zet de link van een online meeting in een concept: in de locatie (als die
 * nog leeg is) én als eerste regel van de beschrijving, zodat ook ontvangers
 * buiten Nextcloud hem in hun agenda of mail zien.
 *
 * @param {object} concept concept met locatie en beschrijving
 * @param {string} link Talk-link
 * @return {object} nieuw concept
 */
export function metMeetingLink(concept, link) {
	const locatie = String(concept.locatie || '').trim()
	const beschrijving = String(concept.beschrijving || '')
	const regel = MEETING_AANHEF + link
	return {
		...concept,
		locatie: locatie || link,
		beschrijving: beschrijving.includes(link)
			? beschrijving
			: regel + (beschrijving.trim() ? '\n\n' + beschrijving.replace(/^\s+/, '') : ''),
	}
}

/**
 * Haal de link van een online meeting weer uit locatie en beschrijving.
 *
 * @param {object} concept concept met locatie en beschrijving
 * @param {string} link Talk-link
 * @return {object} nieuw concept
 */
export function zonderMeetingLink(concept, link) {
	if (!link) {
		return concept
	}
	const locatie = String(concept.locatie || '').split(link).join('').replace(/\s{2,}/g, ' ').trim()
	const beschrijving = String(concept.beschrijving || '')
		.split('\n')
		.filter((regel) => {
			const kaal = regel.trim()
			return !(kaal === link || kaal === MEETING_AANHEF + link || kaal === 'Talk-gesprek: ' + link)
		})
		.join('\n')
		.split(link).join('')
		.replace(/^\s*\n/, '')
		.replace(/\n{3,}/g, '\n\n')
		.replace(/\s+$/, '')
	return { ...concept, locatie, beschrijving }
}
