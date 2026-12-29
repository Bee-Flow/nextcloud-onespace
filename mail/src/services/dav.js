// SPDX-License-Identifier: AGPL-3.0-or-later
// WebDAV/CalDAV en een paar OCS-aanroepen van Nextcloud zelf: agenda's (afspraken van vandaag,
// uitnodiging beantwoorden, afspraak maken), Bestanden (kiezen, deellink) en Talk.
import axios from '@nextcloud/axios'
import { generateOcsUrl, generateRemoteUrl } from '@nextcloud/router'
import { perAgenda } from '../agenda/services/parallel.js'
import { heeftUid, leesAfspraken } from './ical.js'

const D = 'DAV:'
const C = 'urn:ietf:params:xml:ns:caldav'
const A = 'http://apple.com/ns/ical/'
const O = 'http://owncloud.org/ns'
const NC = 'http://nextcloud.com/ns'

/**
 * @param {string} methode HTTP-methode
 * @param {string} url pad op de CalDAV-server
 * @param {string} body XML-inhoud van het verzoek
 * @param {object} [headers] extra verzoekheaders
 * @param {AbortSignal} [signal] onderbreek een verouderde aanvraag
 */
async function dav(methode, url, body, headers = {}, signal) {
	const r = await axios.request({
		method: methode,
		url,
		data: body,
		headers: { 'Content-Type': 'application/xml; charset=utf-8', ...headers },
		responseType: 'text',
		signal,
		transformResponse: (x) => x,
	})
	return r
}
const xml = (tekst) => new DOMParser().parseFromString(tekst, 'application/xml')
const eerste = (el, ns, naam) => el.getElementsByTagNameNS(ns, naam)[0]
const waarde = (el, ns, naam) => eerste(el, ns, naam)?.textContent ?? ''

// ---------- Agenda ----------

/**
 * Agenda's van de gebruiker die afspraken kunnen bevatten.
 *
 * @param {string} uid gebruikersnaam
 * @param {AbortSignal} [signal] onderbreek een verouderde aanvraag
 * @return {Promise<object[]>} { url, naam, kleur, schrijfbaar, eigen } (eigen = niet door een ander gedeeld)
 */
export async function agendas(uid, signal) {
	const basis = generateRemoteUrl(`dav/calendars/${encodeURIComponent(uid)}/`)
	const r = await dav('PROPFIND', basis, `<?xml version="1.0"?><d:propfind xmlns:d="${D}" xmlns:c="${C}" xmlns:a="${A}" xmlns:o="${O}" xmlns:nc="${NC}"><d:prop><d:resourcetype/><d:displayname/><a:calendar-color/><c:supported-calendar-component-set/><d:current-user-privilege-set/><o:calendar-enabled/><o:owner-principal/><nc:deleted-at/></d:prop></d:propfind>`, { Depth: '1' }, signal)
	const doc = xml(r.data)
	if (!eerste(doc, D, 'multistatus')) {
		throw new Error('CalDAV')
	}
	const uit = []
	for (const resp of doc.getElementsByTagNameNS(D, 'response')) {
		const soort = eerste(resp, D, 'resourcetype')
		if (!soort || !eerste(soort, C, 'calendar') || soort.getElementsByTagNameNS('http://calendarserver.org/ns/', 'subscribed').length) {
			continue
		}
		if (eerste(soort, NC, 'deleted-calendar') || waarde(resp, NC, 'deleted-at')) {
			continue
		}
		const onderdelen = [...resp.getElementsByTagNameNS(C, 'comp')].map((c) => c.getAttribute('name'))
		if (onderdelen.length && !onderdelen.includes('VEVENT')) {
			continue
		}
		const href = waarde(resp, D, 'href')
		const eigenaar = waarde(resp, O, 'owner-principal').replace(/\/+$/, '')
		uit.push({
			url: new URL(href, window.location.origin).pathname,
			naam: waarde(resp, D, 'displayname') || decodeURIComponent(href.replace(/\/$/, '').split('/').pop()),
			kleur: (waarde(resp, A, 'calendar-color') || '').slice(0, 7) || null,
			schrijfbaar: Boolean(eerste(resp, D, 'write-content') || eerste(resp, D, 'write') || eerste(resp, D, 'bind')),
			// Een door een collega gedeelde agenda heeft een andere eigenaar (en _shared_by_ in de naam)
			eigen: !/_shared_by_/.test(href) && (!eigenaar || eigenaar.endsWith(`principals/users/${encodeURIComponent(uid)}`)),
		})
	}
	return uit
}

let principalCache = null

/**
 * Gegevens van de principal van de gebruiker (één keer per sessie opgehaald): de standaardagenda
 * voor uitnodigingen (schedule-default-calendar-URL, RFC 6638; Nextcloud geeft die op de principal,
 * niet op de inbox) en de adressen die de server als "jij" ziet (calendar-user-address-set).
 *
 * @param {string} uid gebruikersnaam
 * @return {Promise<{standaard: string, adressen: string[]}>}
 */
function principal(uid) {
	if (principalCache?.uid === uid) {
		return principalCache.belofte
	}
	const belofte = (async () => {
		const r = await dav('PROPFIND', generateRemoteUrl(`dav/principals/users/${encodeURIComponent(uid)}/`), `<?xml version="1.0"?><d:propfind xmlns:d="${D}" xmlns:c="${C}"><d:prop><c:schedule-default-calendar-URL/><c:calendar-user-address-set/></d:prop></d:propfind>`, { Depth: '0' })
		const doc = xml(r.data)
		const el = eerste(doc, C, 'schedule-default-calendar-URL')
		const href = el ? waarde(el, D, 'href') : ''
		const set = eerste(doc, C, 'calendar-user-address-set')
		const adressen = set
			? [...set.getElementsByTagNameNS(D, 'href')].map((h) => h.textContent.trim().replace(/^mailto:/i, '').toLowerCase()).filter(Boolean)
			: []
		return { standaard: href ? new URL(href, window.location.origin).pathname.replace(/\/?$/, '/') : '', adressen }
	})()
	principalCache = { uid, belofte }
	belofte.catch(() => {
		if (principalCache?.belofte === belofte) {
			principalCache = null
		}
	})
	return belofte
}

/**
 * @param {string} uid gebruikersnaam
 * @return {Promise<string>} pad van de standaardagenda (met / aan het eind), of leeg als die niet bekend is
 */
export async function standaardAgenda(uid) {
	try {
		return (await principal(uid)).standaard
	} catch {
		return ''
	}
}

/**
 * Alle adressen die de agendaserver als die van de gebruiker ziet (mailto-adressen, de principal-URI
 * en eventuele extra adressen), in kleine letters en zonder mailto:.
 *
 * @param {string} uid gebruikersnaam
 * @return {Promise<string[]|null>} null als ze niet opgehaald konden worden
 */
export async function eigenAdressen(uid) {
	try {
		return (await principal(uid)).adressen
	} catch {
		return null
	}
}

/**
 * Kies de agenda waarin een nieuwe uitnodiging komt: de standaardagenda als die van de gebruiker
 * zelf en schrijfbaar is, anders de eerste eigen schrijfbare. Nooit een gedeelde agenda van een ander.
 *
 * @param {object[]} lijst agenda's (zie agendas)
 * @param {string} standaard pad van de standaardagenda (zie standaardAgenda)
 * @return {object|null}
 */
export function doelAgenda(lijst, standaard) {
	const eigen = lijst.filter((a) => a.eigen && a.schrijfbaar)
	return eigen.find((a) => a.url.replace(/\/?$/, '/') === standaard) || eigen[0] || null
}

const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/**
 * Afspraken tussen begin en einde in alle agenda's; herhalingen klapt de server uit.
 *
 * @param {object[]} lijst agenda's (zie agendas)
 * @param {Date} begin begin van de periode
 * @param {Date} einde einde van de periode
 * @param {string[]} [mijnAdressen] eigen adressen (kleine letters); dan krijgt elke afspraak mijnStatus mee
 * @param {AbortSignal} [signal] onderbreek bij het wisselen van week
 * @return {Promise<object>} afspraken op begintijd en niet geladen agenda's
 */
export async function afspraken(lijst, begin, einde, mijnAdressen = [], signal) {
	const body = `<?xml version="1.0"?><c:calendar-query xmlns:d="${D}" xmlns:c="${C}"><d:prop><c:calendar-data><c:expand start="${utc(begin)}" end="${utc(einde)}"/></c:calendar-data></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${utc(begin)}" end="${utc(einde)}"/></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>`
	const mislukt = []
	const perKalender = await perAgenda(lijst, signal, async (agenda) => {
		try {
			const r = await dav('REPORT', agenda.url, body, { Depth: '1' }, signal)
			const uit = []
			const doc = xml(r.data)
			if (!eerste(doc, D, 'multistatus')) {
				throw new Error('CalDAV')
			}
			let onvolledig = false
			for (const item of doc.getElementsByTagNameNS(D, 'response')) {
				const el = eerste(item, C, 'calendar-data')
				let evenementen
				try {
					evenementen = el && leesAfspraken(el.textContent, mijnAdressen)
				} catch {
					onvolledig = true
					continue
				}
				if (!evenementen || (!evenementen.length && /BEGIN:VEVENT/i.test(el.textContent))) {
					onvolledig = true
					continue
				}
				for (const a of evenementen) {
					if (!a.geannuleerd) {
						uit.push({ ...a, agenda: agenda.naam, agendaUrl: agenda.url, kleur: agenda.kleur })
					}
				}
			}
			if (onvolledig) {
				mislukt.push(agenda.naam)
			}
			return uit
		} catch {
			mislukt.push(agenda.naam)
			return []
		}
	})
	return { lijst: perKalender.flat().sort((a, b) => (b.heleDag - a.heleDag) || (a.begin - b.begin)), mislukt }
}

/**
 * Zoekt een afspraak op UID in de agenda's. De server zoekt op een deel van de UID; daarom telt
 * alleen een afspraak waarvan de UID precies gelijk is.
 *
 * @param {object[]} lijst agenda's
 * @param {string} uid UID van de afspraak
 * @return {Promise<{href: string, etag: string, ics: string}|null>}
 */
export async function zoekAfspraak(lijst, uid) {
	if (!uid) {
		return null
	}
	const veilig = uid.replace(/&/g, '&amp;').replace(/</g, '&lt;')
	const body = `<?xml version="1.0"?><c:calendar-query xmlns:d="${D}" xmlns:c="${C}"><d:prop><d:getetag/><c:calendar-data/></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:prop-filter name="UID"><c:text-match collation="i;octet">${veilig}</c:text-match></c:prop-filter></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>`
	for (const agenda of lijst) {
		try {
			const r = await dav('REPORT', agenda.url, body, { Depth: '1' })
			for (const resp of xml(r.data).getElementsByTagNameNS(D, 'response')) {
				const ics = waarde(resp, C, 'calendar-data')
				if (ics && heeftUid(ics, uid)) {
					return { href: new URL(waarde(resp, D, 'href'), window.location.origin).pathname, etag: waarde(resp, D, 'getetag'), ics, agenda }
				}
			}
		} catch {
			// volgende agenda proberen
		}
	}
	return null
}

/**
 * @param {string} href pad van het .ics-bestand
 * @param {string} ics inhoud
 * @param {string} [etag] alleen overschrijven als de afspraak niet intussen gewijzigd is
 * @param {object} [opties] opties
 * @param {boolean} [opties.stil] de server geen antwoord naar de organisator laten sturen (Schedule-Reply: F)
 */
export function zetAfspraak(href, ics, etag, { stil = false } = {}) {
	return dav('PUT', href, ics, {
		'Content-Type': 'text/calendar; charset=utf-8',
		...(etag ? { 'If-Match': etag } : { 'If-None-Match': '*' }),
		...(stil ? { 'Schedule-Reply': 'F' } : {}),
	})
}

/**
 * Verwijdert een afspraak zonder dat de server de organisator een afwijzing stuurt (Schedule-Reply: F,
 * RFC 6638); bedoeld voor een afspraak die de organisator zelf al geannuleerd heeft.
 *
 * @param {string} href pad van het .ics-bestand
 * @param {string} etag alleen verwijderen als de afspraak niet intussen gewijzigd is
 */
export function verwijderAfspraak(href, etag) {
	return dav('DELETE', href, undefined, { ...(etag ? { 'If-Match': etag } : {}), 'Schedule-Reply': 'F' })
}

// ---------- Bestanden ----------

const bestandenBasis = (uid) => generateRemoteUrl(`dav/files/${encodeURIComponent(uid)}`)
const codeer = (pad) => pad.split('/').map(encodeURIComponent).join('/')

/**
 * Inhoud van een map in Nextcloud Bestanden.
 *
 * @param {string} uid gebruikersnaam
 * @param {string} pad map, bijvoorbeeld "/" of "/Documenten"
 * @return {Promise<object[]>} { naam, pad, map, grootte, soort }, mappen eerst
 */
export async function bestanden(uid, pad) {
	const basis = bestandenBasis(uid)
	const r = await dav('PROPFIND', basis + codeer(pad), `<?xml version="1.0"?><d:propfind xmlns:d="${D}"><d:prop><d:resourcetype/><d:getcontentlength/><d:getcontenttype/><d:getlastmodified/></d:prop></d:propfind>`, { Depth: '1' })
	const wortel = new URL(basis).pathname
	const zelf = (wortel + codeer(pad)).replace(/\/+$/, '')
	const uit = []
	for (const resp of xml(r.data).getElementsByTagNameNS(D, 'response')) {
		const href = waarde(resp, D, 'href').replace(/\/+$/, '')
		if (href === zelf) {
			continue
		}
		const rel = decodeURIComponent(href.slice(wortel.length))
		uit.push({
			naam: rel.split('/').pop(),
			pad: rel,
			map: Boolean(eerste(eerste(resp, D, 'resourcetype') || resp, D, 'collection')),
			grootte: Number(waarde(resp, D, 'getcontentlength') || 0),
			soort: waarde(resp, D, 'getcontenttype'),
		})
	}
	return uit.sort((a, b) => (b.map - a.map) || a.naam.localeCompare(b.naam))
}

/**
 * Maakt een openbare deellink voor een bestand.
 *
 * @param {string} pad pad in Bestanden
 * @return {Promise<string>} de link
 */
export async function deelLink(pad) {
	const r = await axios.post(generateOcsUrl('apps/files_sharing/api/v1/shares'), { path: pad, shareType: 3 })
	return r.data.ocs.data.url
}

// ---------- Talk ----------

/**
 * Start (of opent) een één-op-één-gesprek met een Nextcloud-gebruiker.
 *
 * @param {string} uid gebruikersnaam van de ander
 * @return {Promise<string>} token van het gesprek
 */
export async function talkGesprek(uid) {
	const r = await axios.post(generateOcsUrl('apps/spreed/api/v4/room'), { roomType: 1, invite: uid })
	return r.data.ocs.data.token
}
