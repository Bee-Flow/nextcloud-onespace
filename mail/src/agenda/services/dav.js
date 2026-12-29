// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Alle netwerkverkeer van de app. Uitsluitend bestaande Nextcloud-API's:
 * CalDAV/CardDAV (remote.php/dav), de Talk OCS-API en de OCS-API voor
 * gebruikersvoorkeuren. Er gaat niets naar externe diensten.
 */

import axios from '@nextcloud/axios'
import { generateOcsUrl, generateRemoteUrl, generateUrl } from '@nextcloud/router'
import ICAL from 'ical.js'
import { leesVrijBezet, vrijBezetVerzoek } from './ical.js'

const NS = {
	d: 'DAV:',
	c: 'urn:ietf:params:xml:ns:caldav',
	card: 'urn:ietf:params:xml:ns:carddav',
	cs: 'http://calendarserver.org/ns/',
	a: 'http://apple.com/ns/ical/',
	oc: 'http://owncloud.org/ns',
	nc: 'http://nextcloud.com/ns',
	s: 'http://sabredav.org/ns',
}
const XMLNS = Object.entries(NS).map(([k, v]) => `xmlns:${k}="${v}"`).join(' ')

const davBasis = () => generateRemoteUrl('dav').replace(/\/$/, '')
const davPad = () => new URL(davBasis(), window.location.origin).pathname

/**
 * @param {string} tekst platte tekst
 * @return {string} veilig voor XML
 */
function xml(tekst) {
	return String(tekst).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', '\'': '&apos;' })[c])
}

/**
 * @param {string} methode HTTP-methode
 * @param {string} url adres
 * @param {object} opties { data, headers }
 * @param {string} opties.data inhoud van het verzoek
 * @param {object} opties.headers extra HTTP-headers
 * @param {AbortSignal} [opties.signal] stoppen bij het verlaten van een periode
 * @return {Promise<object>} axios-antwoord
 */
function dav(methode, url, { data, headers = {}, signal } = {}) {
	return axios.request({
		method: methode,
		url,
		signal,
		data,
		headers: { 'Content-Type': 'application/xml; charset=utf-8', ...headers },
		responseType: 'text',
		transformResponse: (x) => x,
	})
}

/**
 * Ontleed een multistatus-antwoord.
 *
 * @param {string} tekst XML
 * @return {Array<{href: string, prop: (ns: string, naam: string) => unknown, el: (ns: string, naam: string) => unknown, els: (...args: unknown[]) => unknown}>}
 */
function multistatus(tekst) {
	const doc = new DOMParser().parseFromString(tekst, 'application/xml')
	if (doc.documentElement?.localName !== 'multistatus' || doc.documentElement.namespaceURI !== NS.d) {
		throw new Error('Onleesbaar DAV-antwoord')
	}
	const uit = []
	for (const antwoord of doc.getElementsByTagNameNS(NS.d, 'response')) {
		const href = antwoord.getElementsByTagNameNS(NS.d, 'href')[0]?.textContent || ''
		const props = []
		for (const propstat of antwoord.getElementsByTagNameNS(NS.d, 'propstat')) {
			const status = propstat.getElementsByTagNameNS(NS.d, 'status')[0]?.textContent || ''
			if (/ 2\d\d /.test(status)) {
				props.push(propstat.getElementsByTagNameNS(NS.d, 'prop')[0])
			}
		}
		const el = (ns, naam) => {
			for (const p of props) {
				const gevonden = p?.getElementsByTagNameNS(NS[ns], naam)[0]
				if (gevonden) {
					return gevonden
				}
			}
			return null
		}
		uit.push({
			href,
			el,
			prop: (ns, naam) => el(ns, naam)?.textContent ?? '',
		})
	}
	return uit
}

/* ------------------------------ agenda's ------------------------------ */

/**
 * Haal de agenda's van de gebruiker op (eigen en met hem gedeelde).
 *
 * @param {string} uid gebruikers-id
 * @return {Promise<Array<object>>}
 */
export async function haalAgendas(uid) {
	const url = `${davBasis()}/calendars/${encodeURIComponent(uid)}/`
	const { data } = await dav('PROPFIND', url, {
		headers: { Depth: '1' },
		data: `<?xml version="1.0"?><d:propfind ${XMLNS}><d:prop>
			<d:displayname/><d:resourcetype/><a:calendar-color/><a:calendar-order/>
			<c:supported-calendar-component-set/><d:current-user-privilege-set/>
			<oc:owner-principal/><nc:owner-displayname/><nc:deleted-at/>
			<oc:invite/><cs:publish-url/>
		</d:prop></d:propfind>`,
	})
	const eigenPrincipal = `${davPad()}/principals/users/${encodeURIComponent(uid)}/`
	const agendas = []
	for (const r of multistatus(data)) {
		const soort = r.el('d', 'resourcetype')
		if (!soort || !soort.getElementsByTagNameNS(NS.c, 'calendar').length) {
			continue
		}
		if (soort.getElementsByTagNameNS(NS.nc, 'deleted-calendar').length || r.prop('nc', 'deleted-at')) {
			continue
		}
		const componenten = [...(r.el('c', 'supported-calendar-component-set')?.getElementsByTagNameNS(NS.c, 'comp') || [])]
			.map((c) => c.getAttribute('name'))
		if (componenten.length && !componenten.includes('VEVENT')) {
			continue
		}
		const rechten = r.el('d', 'current-user-privilege-set')
		const schrijfbaar = Boolean(rechten && (
			rechten.getElementsByTagNameNS(NS.d, 'write').length
			|| rechten.getElementsByTagNameNS(NS.d, 'write-content').length
			|| rechten.getElementsByTagNameNS(NS.d, 'bind').length))
		const eigenaar = r.el('oc', 'owner-principal')?.textContent.trim() || ''
		const eigenaarPad = eigenaar ? decodeURIComponent(eigenaar.replace(/\/?$/, '/')) : ''
		const gedeeld = Boolean(eigenaar) && !eigenPrincipal.endsWith(eigenaarPad.replace(/^.*\/principals\//, '/principals/'))
		let kleur = (r.prop('a', 'calendar-color') || '').trim()
		if (/^#[0-9a-f]{8}$/i.test(kleur)) {
			kleur = kleur.slice(0, 7)
		}
		const pad = r.href.endsWith('/') ? r.href : r.href + '/'
		const eigenaarNaam = r.prop('nc', 'owner-displayname') || decodeURIComponent(eigenaar.split('/').filter(Boolean).pop() || '')
		let naam = r.prop('d', 'displayname') || 'Agenda'
		if (gedeeld && eigenaarNaam && naam.endsWith(` (${eigenaarNaam})`)) {
			// Nextcloud plakt de eigenaar achter de naam; die tonen we apart
			naam = naam.slice(0, -eigenaarNaam.length - 3)
		}
		agendas.push({
			url: pad,
			id: decodeURIComponent(pad.split('/').filter(Boolean).pop()),
			naam,
			kleur: /^#[0-9a-f]{3,6}$/i.test(kleur) ? kleur : '#0082c9',
			volgorde: Number(r.prop('a', 'calendar-order') || 0),
			schrijfbaar,
			gedeeld,
			eigenaar: gedeeld ? eigenaarNaam : '',
			verjaardag: decodeURIComponent(pad.split('/').filter(Boolean).pop()) === 'contact_birthdays',
			// Delen-toestand voor de zijbalk (alleen zinvol bij eigen agenda's)
			gedeeldMet: gedeeld
				? 0
				: [...(r.el('oc', 'invite')?.getElementsByTagNameNS(NS.oc, 'user') || [])]
						.map((u) => (u.getElementsByTagNameNS(NS.d, 'href')[0]?.textContent || '').trim().replace(/\/?$/, '/'))
						.filter((h) => /principals\/(users|groups)\//.test(h) && !h.endsWith(`principals/users/${encodeURIComponent(uid)}/`)).length,
			openbaar: !gedeeld && Boolean(r.el('cs', 'publish-url')?.textContent.trim()),
		})
	}
	agendas.sort((x, y) => x.volgorde - y.volgorde || x.naam.localeCompare(y.naam, 'nl'))
	return agendas
}

/**
 * @param {number} ms UTC-ms
 * @return {string} bijv. 20261113T090000Z
 */
function davTijd(ms) {
	return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
}

/**
 * Haal alle afspraken van een agenda binnen een periode op (REPORT calendar-query).
 *
 * @param {string} agendaUrl pad van de agenda
 * @param {number} van UTC-ms
 * @param {number} tot UTC-ms
 * @param {AbortSignal} [signal] onderbreek het laden bij snel bladeren
 * @return {Promise<Array<{href: string, etag: string, ics: string}>>}
 */
export async function haalObjecten(agendaUrl, van, tot, signal) {
	const { data } = await dav('REPORT', agendaUrl, {
		signal,
		headers: { Depth: '1' },
		data: `<?xml version="1.0"?><c:calendar-query ${XMLNS}>
			<d:prop><d:getetag/><c:calendar-data/></d:prop>
			<c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT">
				<c:time-range start="${davTijd(van)}" end="${davTijd(tot)}"/>
			</c:comp-filter></c:comp-filter></c:filter>
		</c:calendar-query>`,
	})
	return multistatus(data)
		.map((r) => ({ href: r.href, etag: r.prop('d', 'getetag'), ics: r.prop('c', 'calendar-data') }))
		.filter((o) => o.ics)
}

/**
 * Lees één object opnieuw (na opslaan, om ETag en serverwijzigingen op te halen).
 *
 * @param {string} href pad van het object
 * @return {Promise<{href: string, etag: string, ics: string}>}
 */
export async function haalObject(href) {
	const antwoord = await dav('GET', href)
	return { href, etag: antwoord.headers.etag || '', ics: antwoord.data }
}

/**
 * Sla een object op. Bestaande objecten alleen als de ETag nog klopt.
 *
 * @param {string} href pad van het object
 * @param {string} ics iCalendar-tekst
 * @param {string|null} etag ETag van de versie die bewerkt is; null = nieuw
 * @param {object} [opties] opties
 * @param {boolean} [opties.stil] de server geen antwoord naar de organisator laten sturen (Schedule-Reply: F, RFC 6638)
 * @return {Promise<{href: string, etag: string, ics: string}>}
 */
export async function bewaarObject(href, ics, etag, { stil = false } = {}) {
	const headers = { 'Content-Type': 'text/calendar; charset=utf-8' }
	if (etag) {
		headers['If-Match'] = etag
	} else {
		headers['If-None-Match'] = '*'
	}
	if (stil) {
		headers['Schedule-Reply'] = 'F'
	}
	const saved = await dav('PUT', href, { data: ics, headers })
	// A failed read-back does not mean that the PUT was rejected.
	try {
		const stored = await haalObject(href)
		const writtenEtag = saved.headers.etag || null
		if (writtenEtag && writtenEtag !== stored.etag) {
			throw Object.assign(new Error('Event changed after save'), { response: { status: 412 } })
		}
		return { ...stored, writtenEtag }
	} catch (error) {
		throw Object.assign(error, { putSucceeded: true })
	}
}

/**
 * @param {string} href pad van het object
 * @param {string} etag ETag van de bekende versie
 * @param {object} [opties] opties
 * @param {boolean} [opties.stil] de server geen afwijzing naar de organisator laten sturen (Schedule-Reply: F)
 * @return {Promise<void>}
 */
export async function verwijderObject(href, etag, { stil = false } = {}) {
	if (!etag) throw Object.assign(new Error('Missing version'), { response: { status: 412 } })
	await dav('DELETE', href, { headers: { 'If-Match': etag, ...(stil ? { 'Schedule-Reply': 'F' } : {}) } })
}

/* ------------------------------ deelnemers ------------------------------ */

/**
 * Zoek Nextcloud-gebruikers (DAV principal-property-search).
 *
 * @param {string} term zoektekst
 * @return {Promise<Array<{email: string, naam: string, bron: string, uid: string}>>}
 */
export async function zoekGebruikers(term) {
	const { data } = await dav('REPORT', `${davBasis()}/principals/users/`, {
		headers: { Depth: '0' },
		data: `<?xml version="1.0"?><d:principal-property-search ${XMLNS} test="anyof">
			<d:property-search><d:prop><d:displayname/></d:prop><d:match>${xml(term)}</d:match></d:property-search>
			<d:property-search><d:prop><s:email-address/></d:prop><d:match>${xml(term)}</d:match></d:property-search>
			<d:prop><d:displayname/><s:email-address/><c:calendar-user-type/></d:prop>
		</d:principal-property-search>`,
	})
	return multistatus(data)
		.filter((r) => /\/principals\/users\//.test(r.href))
		.map((r) => ({
			email: r.prop('s', 'email-address').trim().toLowerCase(),
			naam: r.prop('d', 'displayname'),
			uid: decodeURIComponent(r.href.split('/').filter(Boolean).pop()),
			bron: 'gebruiker',
		}))
		.filter((g) => g.email)
}

let adresboeken = null

/**
 * Zoek in de adresboeken van de gebruiker (CardDAV addressbook-query).
 *
 * @param {string} uid gebruikers-id
 * @param {string} term zoektekst
 * @return {Promise<Array<{email: string, naam: string, bron: string}>>}
 */
export async function zoekContacten(uid, term) {
	if (!adresboeken) {
		const { data } = await dav('PROPFIND', `${davBasis()}/addressbooks/users/${encodeURIComponent(uid)}/`, {
			headers: { Depth: '1' },
			data: `<?xml version="1.0"?><d:propfind ${XMLNS}><d:prop><d:resourcetype/></d:prop></d:propfind>`,
		})
		adresboeken = multistatus(data)
			.filter((r) => r.el('d', 'resourcetype')?.getElementsByTagNameNS(NS.card, 'addressbook').length)
			.map((r) => r.href)
	}
	const zoek = (naam) => `<card:prop-filter name="${naam}"><card:text-match collation="i;unicode-casemap" match-type="contains">${xml(term)}</card:text-match></card:prop-filter>`
	const resultaten = await Promise.all(adresboeken.map(async (boek) => {
		try {
			const { data } = await dav('REPORT', boek, {
				headers: { Depth: '1' },
				data: `<?xml version="1.0"?><card:addressbook-query ${XMLNS}>
					<d:prop><card:address-data><card:prop name="FN"/><card:prop name="EMAIL"/></card:address-data></d:prop>
					<card:filter test="anyof">${zoek('FN')}${zoek('EMAIL')}</card:filter>
					<card:limit><card:nresults>15</card:nresults></card:limit>
				</card:addressbook-query>`,
			})
			return multistatus(data).map((r) => r.prop('card', 'address-data')).filter(Boolean)
		} catch {
			return []
		}
	}))
	const uit = []
	for (const kaart of resultaten.flat()) {
		try {
			const vcard = new ICAL.Component(ICAL.parse(kaart))
			const naam = String(vcard.getFirstPropertyValue('fn') || '')
			for (const prop of vcard.getAllProperties('email')) {
				const email = String(prop.getFirstValue() || '').trim().toLowerCase()
				if (email.includes('@')) {
					uit.push({ email, naam, bron: 'contact' })
				}
			}
		} catch {
			// onleesbare kaart overslaan
		}
	}
	return uit
}

/**
 * Vraag vrij/bezet-informatie op via de scheduling-outbox.
 *
 * @param {string} uid gebruikers-id
 * @param {string} organisator e-mailadres van de aanvrager
 * @param {string[]} deelnemers e-mailadressen
 * @param {number} van UTC-ms
 * @param {number} tot UTC-ms
 * @return {Promise<object>} per e-mailadres { bekend: boolean, bezet: [{start, eind}] }
 */
export async function haalVrijBezet(uid, organisator, deelnemers, van, tot) {
	const { data } = await dav('POST', `${davBasis()}/calendars/${encodeURIComponent(uid)}/outbox/`, {
		headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
		data: vrijBezetVerzoek({ organisator, deelnemers, van, tot }),
	})
	const doc = new DOMParser().parseFromString(data, 'application/xml')
	const uit = {}
	for (const antwoord of doc.getElementsByTagNameNS(NS.c, 'response')) {
		const ontvanger = antwoord.getElementsByTagNameNS(NS.c, 'recipient')[0]
		const email = (ontvanger?.textContent || '').trim().replace(/^mailto:/i, '').toLowerCase()
		const status = antwoord.getElementsByTagNameNS(NS.c, 'request-status')[0]?.textContent || ''
		const inhoud = antwoord.getElementsByTagNameNS(NS.c, 'calendar-data')[0]?.textContent || ''
		let bezet = []
		let bekend = status.startsWith('2') && Boolean(inhoud)
		if (bekend) {
			try {
				bezet = leesVrijBezet(inhoud)
			} catch {
				bekend = false
			}
		}
		uit[email] = { bekend, bezet }
	}
	return uit
}

/* ------------------------------ Talk en voorkeuren ------------------------------ */

const OCS = { headers: { 'OCS-APIRequest': 'true', Accept: 'application/json' } }
const talkUrl = (pad, waarden) => generateOcsUrl('apps/spreed/api/v4/' + pad, waarden)

/**
 * Maak een Talk-gesprek aan. Het gesprek is openbaar, zodat externe
 * deelnemers via de link als gast kunnen meedoen.
 *
 * @param {string} naam naam van het gesprek (de titel van de afspraak)
 * @return {Promise<string>} volledige link naar het gesprek
 */
export async function maakTalkGesprek(naam) {
	const { data } = await axios.post(talkUrl('room'), { roomType: 3, roomName: (naam || 'Afspraak').slice(0, 255) }, OCS)
	const token = data?.ocs?.data?.token
	if (!token) {
		throw new Error('Geen gesprek ontvangen van Talk')
	}
	return window.location.origin + generateUrl('/call/{token}', { token })
}

/**
 * Welke Nextcloud-gebruikers zijn al lid van het gesprek?
 *
 * @param {string} token token van het gesprek
 * @return {Promise<string[]>} gebruikers-id's
 */
export async function haalGesprekLeden(token) {
	const { data } = await axios.get(talkUrl('room/{token}/participants', { token }), OCS)
	return (data?.ocs?.data || []).filter((p) => p.actorType === 'users').map((p) => p.actorId)
}

/**
 * Maak een Nextcloud-gebruiker lid van het gesprek.
 *
 * @param {string} token token van het gesprek
 * @param {string} uid gebruikers-id
 * @return {Promise<void>}
 */
export async function voegGesprekLidToe(token, uid) {
	await axios.post(talkUrl('room/{token}/participants', { token }), { newParticipant: uid, source: 'users' }, OCS)
}

/**
 * Verwijder een Talk-gesprek (alleen mogelijk voor een moderator ervan).
 *
 * @param {string} token token van het gesprek
 * @return {Promise<void>}
 */
export async function verwijderTalkGesprek(token) {
	await axios.delete(talkUrl('room/{token}', { token }), OCS)
}

const uidCache = new Map()

/**
 * Zoek bij een e-mailadres de Nextcloud-gebruiker (als die bestaat).
 *
 * @param {string} email e-mailadres
 * @return {Promise<string>} gebruikers-id, of leeg bij een extern adres
 */
export async function gebruikerBijEmail(email) {
	const adres = String(email || '').toLowerCase()
	if (!uidCache.has(adres)) {
		const gevonden = await zoekGebruikers(adres)
		uidCache.set(adres, gevonden.find((g) => g.email === adres)?.uid || '')
	}
	return uidCache.get(adres)
}

/**
 * Bewaar de weergavevoorkeuren van de gebruiker (standaard Nextcloud-voorkeuren-API).
 *
 * @param {object} voorkeuren voorkeuren
 * @return {Promise<void>}
 */
export async function bewaarVoorkeuren(voorkeuren) {
	await axios.post(
		generateOcsUrl('apps/provisioning_api/api/v1/config/users/{app}/{sleutel}', { app: 'onespace', sleutel: 'agendaVoorkeuren' }),
		{ configValue: JSON.stringify(voorkeuren) },
		{ headers: { 'OCS-APIRequest': 'true' } },
	)
}

/**
 * Verplaats een object naar een andere agenda (WebDAV MOVE).
 *
 * @param {string} href huidig pad
 * @param {string} doelHref nieuw pad
 * @param {string} etag ETag of the saved source
 * @return {Promise<{href: string, etag: string, ics: string}>}
 */
export async function verplaatsObject(href, doelHref, etag) {
	if (!etag) throw Object.assign(new Error('Missing version'), { response: { status: 412 } })
	await dav('MOVE', href, { headers: { 'If-Match': etag, Destination: new URL(doelHref, window.location.origin).href, Overwrite: 'F' } })
	return haalObject(doelHref)
}

/* ------------------------------ agenda delen ------------------------------ */

/**
 * Lees met wie een eigen agenda gedeeld is en of hij openbaar is.
 * Nextcloud levert dit via {http://owncloud.org/ns}invite en
 * {http://calendarserver.org/ns/}publish-url.
 *
 * @param {string} agendaUrl pad van de agenda
 * @return {Promise<{deelnemers: Array<{href: string, naam: string, soort: string, id: string, bewerken: boolean}>, publiekeUrl: string}>}
 */
export async function haalDelen(agendaUrl) {
	const { data } = await dav('PROPFIND', agendaUrl, {
		headers: { Depth: '0' },
		data: `<?xml version="1.0"?><d:propfind ${XMLNS}><d:prop><oc:invite/><cs:publish-url/></d:prop></d:propfind>`,
	})
	const r = multistatus(data)[0]
	// Nextcloud zet de eigenaar zelf ook in de invite-lijst; die is geen deelnemer
	const eigenaar = decodeURIComponent(agendaUrl.match(/\/calendars\/([^/]+)\//)?.[1] || '')
	const deelnemers = []
	for (const u of r?.el('oc', 'invite')?.getElementsByTagNameNS(NS.oc, 'user') || []) {
		const href = u.getElementsByTagNameNS(NS.d, 'href')[0]?.textContent.trim() || ''
		const m = href.match(/principals\/(users|groups)\/([^/]+)\/?$/)
		if (!m) {
			continue
		}
		const id = decodeURIComponent(m[2])
		if (m[1] === 'users' && id === eigenaar) {
			continue
		}
		deelnemers.push({
			href,
			id,
			soort: m[1] === 'groups' ? 'groep' : 'gebruiker',
			naam: u.getElementsByTagNameNS(NS.oc, 'common-name')[0]?.textContent.trim() || id,
			bewerken: Boolean(u.getElementsByTagNameNS(NS.oc, 'read-write').length),
		})
	}
	const publiek = r?.el('cs', 'publish-url')
	const publiekeUrl = (publiek?.getElementsByTagNameNS(NS.d, 'href')[0]?.textContent || publiek?.textContent || '').trim()
	return { deelnemers, publiekeUrl }
}

/**
 * Deel een agenda met een gebruiker of groep, of pas het recht aan
 * (CalDAV-sharing van Nextcloud: POST met oc:share).
 *
 * @param {string} agendaUrl pad van de agenda
 * @param {string} soort 'gebruiker' of 'groep'
 * @param {string} id gebruikers- of groeps-id
 * @param {boolean} bewerken mag de ander bewerken?
 * @return {Promise<void>}
 */
export async function deelAgenda(agendaUrl, soort, id, bewerken) {
	const principal = `principal:principals/${soort === 'groep' ? 'groups' : 'users'}/${xml(encodeURIComponent(id))}`
	await dav('POST', agendaUrl, {
		data: `<?xml version="1.0"?><o:share xmlns:d="DAV:" xmlns:o="http://owncloud.org/ns"><o:set><d:href>${principal}</d:href>${bewerken ? '<o:read-write/>' : ''}</o:set></o:share>`,
	})
}

/**
 * Stop met delen met een gebruiker of groep.
 *
 * @param {string} agendaUrl pad van de agenda
 * @param {string} href principal zoals in oc:invite (principal:principals/…)
 * @return {Promise<void>}
 */
export async function stopDelen(agendaUrl, href) {
	await dav('POST', agendaUrl, {
		data: `<?xml version="1.0"?><o:share xmlns:d="DAV:" xmlns:o="http://owncloud.org/ns"><o:remove><d:href>${xml(href)}</d:href></o:remove></o:share>`,
	})
}

/**
 * Zet de openbare (alleen-lezen) link van een agenda aan of uit.
 *
 * @param {string} agendaUrl pad van de agenda
 * @param {boolean} aan aanzetten?
 * @return {Promise<void>}
 */
export async function zetOpenbaar(agendaUrl, aan) {
	const el = aan ? 'publish-calendar' : 'unpublish-calendar'
	await dav('POST', agendaUrl, {
		data: `<?xml version="1.0"?><cs:${el} xmlns:cs="http://calendarserver.org/ns/"/>`,
	})
}

/**
 * Vul gebruikers en groepen aan (autocomplete-OCS van Nextcloud, zoals de Calendar-app).
 *
 * @param {string} term zoektekst
 * @return {Promise<Array<{id: string, naam: string, soort: string, extra: string}>>}
 */
export async function zoekDeelnemers(term) {
	const { data } = await axios.get(generateOcsUrl('core/autocomplete/get'), {
		...OCS,
		params: { search: term, itemType: ' ', itemId: ' ', shareTypes: [0, 1], limit: 10 },
	})
	return (data?.ocs?.data || [])
		.filter((x) => x.source === 'users' || x.source === 'groups')
		.map((x) => ({
			id: String(x.id),
			naam: x.label || String(x.id),
			soort: x.source === 'groups' ? 'groep' : 'gebruiker',
			extra: x.shareWithDisplayNameUnique && x.shareWithDisplayNameUnique !== x.label ? x.shareWithDisplayNameUnique : '',
		}))
}
