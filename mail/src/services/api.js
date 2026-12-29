// SPDX-License-Identifier: AGPL-3.0-or-later
// Alle verzoeken aan de HTTP-API van Nextcloud Mail (/apps/mail/api/...). De sessie van de
// ingelogde gebruiker wordt gebruikt; @nextcloud/axios zet het CSRF-token (requesttoken) erbij.
import axios from '@nextcloud/axios'
import { generateOcsUrl, generateUrl } from '@nextcloud/router'

const u = (pad, params) => generateUrl('/apps/mail/api/' + pad, params)
const data = (r) => r.data
/**
 * Sommige endpoints van Mail verpakken het antwoord als { status, data }.
 *
 * @param {object} r antwoord van de Mail-API
 */
const uitgepakt = (r) => (r.data && r.data.status && 'data' in r.data ? r.data.data : r.data)

/**
 * Mail antwoordt met 409 als een map net door een ander verzoek of de achtergrondtaak wordt
 * gesynchroniseerd. Dat is tijdelijk: even wachten en opnieuw proberen.
 *
 * @param {() => Promise<unknown>} verzoek functie die het verzoek doet
 * @param {number} [pogingen] hoe vaak opnieuw
 * @param {AbortSignal} [signal] afbreken bij navigatie
 */
async function bijBezet(verzoek, pogingen = 6, signal = undefined) {
	for (let i = 0; ; i++) {
		try {
			return await verzoek()
		} catch (e) {
			if (e?.response?.status !== 409 || i >= pogingen || signal?.aborted) {
				throw e
			}
			await wachtEven(i, signal, 400)
		}
	}
}

/**
 * Is dit een afgebroken (verouderd) verzoek? Dan geen foutmelding tonen.
 *
 * @param {unknown} e fout tijdens het verzoek
 */
export const isAfgebroken = (e) => axios.isCancel?.(e) || e?.name === 'CanceledError' || e?.code === 'ERR_CANCELED' || e?.name === 'AbortError'

// --- Accounts ---
/**
 * De eerste pagina uit de Mail-cache van de ingelogde gebruiker.
 * Bij een afwijkende API of trage database neemt de normale route het over.
 *
 * @param {boolean} prioriteit eerste tabblad
 * @param {boolean} gesprekken groepeer op gesprek
 * @param {object} [opties] map, tabblad, paginagrootte en afbreken bij navigatie
 * @param {boolean} [opties.overige] tabblad Overige
 * @param {number} [opties.mapId] één eigen postvak
 * @param {number} [opties.limiet] aantal rijen per postvak bij navigatie
 * @param {boolean} [opties.tellers] vraag ook de ongelezen aantallen per map op
 * @param {AbortSignal} [opties.signal] afbreken bij navigatie
 */
export function postvak(prioriteit, gesprekken, { overige, mapId, limiet, tellers, signal } = {}) {
	const keuze = { prioriteit, gesprekken, overige, mapId, limiet }
	if (tellers) {
		keuze.tellers = true
	}
	return axios.post(generateUrl('/apps/onespace/mail/postvak'), keuze, { timeout: 1500, signal }).then(data).catch(() => null)
}

export const accounts = () => axios.get(u('accounts')).then(data)
export const patchAccount = (id, velden) => axios.patch(u('accounts/{id}', { id }), velden).then(data)
export const bewaarHandtekening = (id, signature) => axios.put(u('accounts/{id}/signature', { id }), { signature }).then(data)

/**
 * De labels (tags) en voorkeuren van Mail staan niet in een eigen GET-endpoint; Mail levert ze als
 * beginstatus op zijn eigen pagina. We lezen die pagina als tekst (er wordt niets van uitgevoerd)
 * en halen er alleen de JSON-blokken uit.
 */
export async function beginstatusMail() {
	const r = await axios.get(generateUrl('/apps/mail/'), { responseType: 'text', transformResponse: (x) => x })
	const doc = new DOMParser().parseFromString(String(r.data), 'text/html')
	const lees = (naam) => {
		const el = doc.getElementById('initial-state-mail-' + naam)
		if (!el) {
			return undefined
		}
		try {
			return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(el.value), (c) => c.charCodeAt(0))))
		} catch {
			return undefined
		}
	}
	return { tags: lees('tags'), voorkeuren: lees('preferences'), sortering: lees('sort-order') }
}

// --- Mappen ---
/**
 * @param {number} accountId account
 * @param {boolean} [forceSync] Mail haalt de mappen en tellers opnieuw van de mailserver (één IMAP-verbinding)
 */
export const mappen = (accountId, forceSync = false) => axios.get(u('mailboxes'), { params: { accountId, forceSync: forceSync || undefined } }).then(data)
/**
 * Zet "op de achtergrond synchroniseren" van Mail aan of uit voor een map (LI1, AG1).
 *
 * @param {number} id mapnummer
 * @param {boolean} aan inschakelen voor deze map
 */
export const zetAchtergrondSync = (id, aan) => axios.patch(u('mailboxes/{id}', { id }), { syncInBackground: aan }).then(data)
export const maakMap = (accountId, name) => axios.post(u('mailboxes'), { accountId, name }).then(data)
export const hernoemMap = (id, name) => axios.patch(u('mailboxes/{id}', { id }), { name }).then(data)
export const verwijderMap = (id) => axios.delete(u('mailboxes/{id}', { id })).then(data)
export const allesGelezen = (id) => axios.post(u('mailboxes/{id}/read', { id })).then(data)
export const leegMap = (id) => axios.post(u('mailboxes/{id}/clear', { id })).then(data)
export const statistiek = (id) => axios.get(u('mailboxes/{id}/stats', { id })).then(data)

/** De sorteervoorkeur van de lijst (de store meldt zich hier aan), voor het anker van syncMap. */
let sorteringVan = () => 'newest'
/**
 * @param {() => string} fn huidige sorteervoorkeur
 */
export function volgSortering(fn) {
	sorteringVan = fn
}

/**
 * Wacht even (bij een 409 van Mail).
 *
 * @param {number} i aantal eerdere pogingen
 * @param {AbortSignal} signal afbreken bij een nieuwe weergave
 * @param {number} [begin] minimale wachttijd in milliseconden
 */
function wachtEven(i, signal, begin = 500) {
	let stop
	return new Promise((klaar, fout) => {
		const plafond = Math.min(8000, begin * 2 ** (i + 1))
		const timer = setTimeout(klaar, plafond * (0.5 + Math.random() / 2))
		stop = () => {
			clearTimeout(timer)
			fout(new DOMException('Afgebroken', 'AbortError'))
		}
		if (signal?.aborted) {
			stop()
		} else {
			signal?.addEventListener('abort', stop, { once: true })
		}
	}).finally(() => signal?.removeEventListener('abort', stop))
}

/** Lopende syncs per map (zie syncMap). */
const lopendeSyncs = new Map()

/**
 * Synchroniseer een map. Geeft { newMessages, changedMessages, vanishedMessages, stats }.
 * 428 = map nog niet in de cache van Mail: dan eerst een begin-sync.
 *
 * @param {number} id map
 * @param {number[]} ids bekende bericht-id's
 * @param {object} [opties] { query, sortOrder, lastMessageTimestamp, signal, wachtSignaal, pogingen, geenBeginSync: bij 428 niets doen }
 */
export function syncMap(id, ids = [], opties = {}) {
	// Eén sync per map tegelijk (10-12): twee overlappende syncs van dezelfde map lieten in Mail 5.13.6 de
	// sync-sloten tot 5 minuten staan (de tweede raakte zijn slot kwijt en gaf het niet vrij), en zolang
	// wacht de lijst. Wie alleen de tellers wil, krijgt het antwoord van de sync die al loopt.
	const vorige = lopendeSyncs.get(id)
	if (vorige && ids.length === 1 && ids[0] === -1) {
		return vorige.then(
			(d) => ({ ...d, newMessages: [], changedMessages: [], vanishedMessages: [] }),
			() => syncMap(id, ids, opties),
		)
	}
	const p = (vorige ? vorige.catch(() => {}) : Promise.resolve()).then(() => syncMapNu(id, ids, opties))
	lopendeSyncs.set(id, p)
	p.catch(() => {}).finally(() => {
		if (lopendeSyncs.get(id) === p) {
			lopendeSyncs.delete(id)
		}
	})
	return p
}

/**
 * @param {number} id berichtnummer
 * @param {number[]} ids bekende berichtnummers
 * @param {object} opties synchronisatieopties
 */
async function syncMapNu(id, ids, opties) {
	const { signal, wachtSignaal, geenBeginSync, pogingen = 5, ...velden } = opties
	// Bij snel wisselen alleen de actuele lijst nog starten. Een al gestarte
	// sync mag op de server afronden voordat de volgende aan de beurt is.
	if (wachtSignaal?.aborted) {
		throw new DOMException('Afgebroken', 'AbortError')
	}
	const alleenTellers = ids.length === 1 && ids[0] === -1
	if (alleenTellers) {
		// Alleen de mailserver bijwerken (GEEN_IDS). Vanaf Mail 5.13.4 geeft een onbekend id de hele map terug,
		// met voorbeeldteksten; "ouder dan 1 januari 1970" gaf tot 5.13.5 niets terug. Vanaf Mail 5.13.6 geeft
		// een onbekend id de eerste pagina van de lijst (gesprekken + voorbeeldteksten) en telt die datum niet
		// meer: per map per minuut een zware zoekopdracht (10-12, lijst merkbaar trager). Daarom ankeren we op
		// het nieuwste bericht dat Mail al kent; dan komen alleen echte wijzigingen terug, en die laten we weg.
		Object.assign(velden, { sortOrder: 'oldest', lastMessageTimestamp: 1 })
		// De berichtenlijst van Mail volgt de sorteervoorkeur: bij "oudste eerst" is het anker het oudste
		// bericht, en dan moet de sync ook "oldest" vragen (anders komt alles als nieuw terug)
		const anker = await ankerVan(id, signal)
		if (anker) {
			ids = [anker]
			Object.assign(velden, { sortOrder: sorteringVan() === 'oldest' ? 'oldest' : 'newest', lastMessageTimestamp: undefined })
		}
	}
	const post = (init) => axios.post(u('mailboxes/{id}/sync', { id }), { ids, init, ...velden }, {
		validateStatus: (s) => s < 500,
		signal,
		// De volgende minuut mag een inbox opnieuw proberen na een weggevallen verbinding.
		// Een eerste synchronisatie van een grote map kan legitiem langer duren.
		timeout: !init && (wachtSignaal || pogingen === 0) ? 45000 : undefined,
	})
	const leeg = { newMessages: [], changedMessages: [], vanishedMessages: [], stats: null }
	const alleenStats = (d) => (alleenTellers ? { ...leeg, ...d, newMessages: [], changedMessages: [], vanishedMessages: [] } : d)
	let r = await post(false)
	if (r.status === 428) {
		if (geenBeginSync) {
			// Alleen een teller verversen: geen volledige begin-sync starten (LI1)
			return { ...leeg, nietInCache: true }
		}
		// Begin-sync; botst die met een lopende sync (409), dan even wachten en opnieuw. Meer dan 5000
		// berichten gaat in stukken (202): dan de begin-sync nog een paar keer herhalen (ZO4)
		let b = await post(true)
		for (let i = 0, stukken = 0; (b.status === 409 && i < 5) || (b.status === 202 && stukken < 3);) {
			if (b.status === 409) {
				await wachtEven(i++, signal)
			} else {
				stukken++
			}
			b = await post(true)
		}
		if (b.status === 202) {
			return { ...leeg, onvolledig: true }
		}
		if (alleenTellers && ids[0] === -1) {
			// Nu de map in de cache staat, is er wel een anker (anders gaf Mail 5.13.6 de eerste pagina terug)
			const anker = await ankerVan(id, signal)
			if (anker) {
				ids = [anker]
				Object.assign(velden, { sortOrder: sorteringVan() === 'oldest' ? 'oldest' : 'newest', lastMessageTimestamp: undefined })
			}
		}
		r = await post(false)
	}
	for (let i = 0; r.status === 409 && i < pogingen; i++) {
		// De map wordt al gesynchroniseerd (zie bijBezet)
		await wachtEven(i, signal)
		r = await post(false)
	}
	if (r.status === 202) {
		// Mail is nog bezig met de eerste synchronisatie; de aanroeper probeert het later opnieuw
		return { ...leeg, onvolledig: true }
	}
	if (r.status >= 400) {
		throw Object.assign(new Error('sync mislukt'), { response: r })
	}
	return alleenStats(r.data)
}

/**
 * Het nieuwste bericht dat Mail van een map in zijn cache heeft (een goedkope databasevraag), of null.
 * Bezet, niet in de cache of leeg: null, dan valt syncMap terug op het onbekende id.
 *
 * @param {number} mailboxId map
 * @param {AbortSignal} [signal] afbreken
 */
async function ankerVan(mailboxId, signal) {
	try {
		const r = await axios.get(u('messages'), { params: { mailboxId, limit: 1, view: 'singleton' }, signal, timeout: 15000, validateStatus: (s) => s < 500 })
		const lijst = r.status === 200 ? data(r) : null
		return Array.isArray(lijst) && lijst[0]?.databaseId ? lijst[0].databaseId : null
	} catch {
		return null
	}
}

/** Lopende begin-syncs per map: een tweede verzoek wacht daarop in plaats van zelf te synchroniseren (ZO5). */
const beginSyncs = new Map()

/**
 * @param {number} mailboxId mapnummer
 */
function beginSync(mailboxId) {
	if (!beginSyncs.has(mailboxId)) {
		beginSyncs.set(mailboxId, syncMap(mailboxId, [-1]).finally(() => beginSyncs.delete(mailboxId)))
	}
	return beginSyncs.get(mailboxId)
}

// --- Berichten ---
let hervatBundels = 0

/**
 * Haal zoekpagina's voor één of meer eigen mappen op. Ook bij een upgrade,
 * gedelegeerd account of tijdelijk ontbrekend endpoint blijft Mail werken.
 * Een lege pagina is geldig, een ontbrekende pagina vraagt om de gewone route.
 *
 * @param {object} groep accountId, mappen, filter en limiet
 * @param {AbortSignal} signal bij navigeren of verder typen
 * @return {Promise<object>} geldige pagina's per mapnummer
 */
export async function zoekBundel(groep, signal) {
	if ((Date.now() < hervatBundels && !groep.grensId) || !groep.filter
		|| groep.filter.length > 4096 || groep.filter.split(' ').length > 24
		|| /%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(groep.filter)) {
		return {}
	}
	try {
		const { data } = await axios.post(generateUrl('/apps/onespace/mail/zoeken'), groep, { signal, timeout: 15000 })
		return Object.fromEntries(groep.mappen.flatMap((id) => {
			const pagina = data?.perMap?.[id]
			const grensId = data?.grenzen?.[id] ?? null
			return Array.isArray(pagina) && pagina.length <= groep.limiet && pagina.every((e) => e?.databaseId && e.mailboxId === id)
				&& (grensId === null || (pagina.length === groep.limiet && grensId === pagina.at(-1)?.databaseId))
				? [[id, { berichten: pagina, grensId }]]
				: []
		}))
	} catch (e) {
		if (isAfgebroken(e) || signal?.aborted) {
			throw e
		}
		if ([404, 405, 429, 501, 503].includes(e?.response?.status) || !e?.response) {
			hervatBundels = Date.now() + 60000
		}
		return {}
	}
}

/**
 * @param {number} mailboxId map
 * @param {object} [opties] paginering en filters
 * @param {number} [opties.cursor] tijdstempel van het laatste bericht
 * @param {string} [opties.filter] filter voor Mail
 * @param {number} [opties.limit] paginagrootte
 * @param {string} [opties.view] gesprekken of losse berichten
 * @param {AbortSignal} [opties.signal] afbreken als de gebruiker annuleert
 * @param {boolean} [opties.geenBeginSync] alleen de bestaande cache lezen
 * @param {number} [opties.pogingen] aantal herhalingen bij een bezette map
 */
export async function berichten(mailboxId, { cursor, filter, limit = 50, view = 'threaded', signal, pogingen = 6, geenBeginSync = false } = {}) {
	const haal = () => bijBezet(() => axios.get(u('messages'), {
		params: { mailboxId, cursor: cursor || undefined, filter: filter || undefined, limit, view },
		signal,
		timeout: pogingen === 0 ? 30000 : undefined,
	}), pogingen, signal).then(data)
	try {
		return await haal()
	} catch (e) {
		// 400 "not cached": een nieuwe map (bijv. Later herinneren) is nog nooit gesynchroniseerd
		const tekst = JSON.stringify(e?.response?.data || '')
		if (geenBeginSync || e?.response?.status !== 400 || !/cache/i.test(tekst)) {
			throw e
		}
		const r = await beginSync(mailboxId)
		if (r?.onvolledig) {
			// Een grote map die Mail nog aan het binnenhalen is: herkenbare fout, geen foutscherm (ZO4)
			throw Object.assign(new Error('Map wordt nog binnengehaald'), { code: 'onvolledig' })
		}
		return haal()
	}
}
export const bericht = (id) => axios.get(u('messages/{id}', { id })).then(data)
export const inhoud = (id) => axios.get(u('messages/{id}/body', { id })).then(data)
export const draad = (id) => axios.get(u('messages/{id}/thread', { id })).then(data)
export const htmlUrl = (id) => u('messages/{id}/html', { id }) + '?plain=true'
export const htmlTekst = (id) => axios.get(htmlUrl(id), { responseType: 'text', transformResponse: (x) => x }).then(data)
export const bronUrl = (id) => u('messages/{id}/export', { id })
export const zetVlaggen = (id, flags) => axios.put(u('messages/{id}/flags', { id }), { flags }).then(data)
export const zetLabel = (id, imapLabel) => axios.put(u('messages/{id}/tags/{imapLabel}', { id, imapLabel })).then(data)
export const wisLabel = (id, imapLabel) => axios.delete(u('messages/{id}/tags/{imapLabel}', { id, imapLabel })).then(data)
/** Wanneer we voor het laatst zelf iets naar een map verplaatsten (geen "nieuwe mail"-melding voor die map). */
export const verplaatstNaar = new Map()
export const verplaats = (id, destFolderId) => verplaatstNaar.set(destFolderId, Date.now()) && axios.post(u('messages/{id}/move', { id }), { destFolderId }).then(data)
export const verwijder = (id) => axios.delete(u('messages/{id}', { id })).then(data)
export const verplaatsDraad = (id, destMailboxId) => verplaatstNaar.set(destMailboxId, Date.now()) && axios.post(u('thread/{id}', { id }), { destMailboxId }).then(data)
export const verwijderDraad = (id) => axios.delete(u('thread/{id}', { id })).then(data)
export const sluimer = (id, unixTimestamp, destMailboxId) => axios.post(u('messages/{id}/snooze', { id }), { unixTimestamp, destMailboxId }).then(data)
export const sluimerDraad = (id, unixTimestamp, destMailboxId) => axios.post(u('thread/{id}/snooze', { id }), { unixTimestamp, destMailboxId }).then(data)
export const ontwaak = (id) => axios.post(u('messages/{id}/unsnooze', { id })).then(data)
export const bijlageUrl = (id, attachmentId) => u('messages/{id}/attachment/{attachmentId}', { id, attachmentId })
/**
 * Een bijlage als Blob (voor ingesloten afbeeldingen van een eigen concept).
 *
 * @param {number} id berichtnummer
 * @param {string|number} attachmentId bijlagenummer in het bericht
 */
export const bijlageBlob = (id, attachmentId) => axios.get(bijlageUrl(id, attachmentId), { responseType: 'blob' }).then(data)
export const alleBijlagenUrl = (id) => u('messages/{id}/attachments', { id })
export const bewaarBijlage = (id, attachmentId, targetPath) => axios.post(u('messages/{id}/attachment/{attachmentId}', { id, attachmentId }), { targetPath }).then(data)

// --- Labels (categorieën) ---
export const maakLabel = (displayName, color) => axios.post(u('tags'), { displayName, color }).then(data)
export const wijzigLabel = (id, displayName, color) => axios.put(u('tags/{id}', { id }), { displayName, color }).then(data)
export const verwijderLabel = (id, accountId) => axios.delete(u('tags/{accountId}/delete/{id}', { id, accountId })).then(data)

// --- Opstellen: concepten, uitgaand, bijlagen ---
export const maakConcept = (b) => axios.post(u('drafts'), b).then(uitgepakt)
export const wijzigConcept = (id, b) => axios.put(u('drafts/{id}', { id }), b).then(uitgepakt)
export const verwijderConcept = (id) => axios.delete(u('drafts/{id}', { id })).then(uitgepakt)
/**
 * Zet een lokaal concept in de map Concepten van het account (IMAP).
 *
 * @param {number} id nummer van het concept
 */
export const conceptNaarMap = (id) => axios.post(u('drafts/move/{id}', { id })).then(uitgepakt)
export const uitgaand = () => axios.get(u('outbox')).then(uitgepakt).then((d) => d.messages || [])
export const maakUitgaand = (b) => axios.post(u('outbox'), b).then(uitgepakt)
/**
 * Maakt van een lokaal concept een bericht in het Postvak UIT (het concept verdwijnt daarmee).
 *
 * @param {number} id nummer van het concept
 * @param {number} sendAt tijdstip van verzending in seconden
 */
export const conceptNaarUitgaand = (id, sendAt) => axios.post(u('outbox/from-draft/{id}', { id }), { sendAt }).then(uitgepakt)
export const wijzigUitgaand = (id, b) => axios.put(u('outbox/{id}', { id }), b).then(uitgepakt)
export const verstuurUitgaand = (id) => axios.post(u('outbox/{id}', { id })).then(uitgepakt)
export const verwijderUitgaand = (id) => axios.delete(u('outbox/{id}', { id })).then(uitgepakt)
/**
 * @param {File} bestand bestand van de computer
 * @param {(deel: number) => void} [voortgang] krijgt een getal 0..1
 */
export function uploadBijlage(bestand, voortgang) {
	const f = new FormData()
	f.append('attachment', bestand)
	return axios.post(u('attachments'), f, {
		onUploadProgress: (e) => voortgang && e.total && voortgang(e.loaded / e.total),
	}).then(data)
}

// --- Contacten ---
export const vulAan = (term) => axios.get(u('autoComplete'), { params: { term } }).then(data)
export const zoekContact = (mail) => axios.get(u('contactIntegration/match/{mail}', { mail })).then(data)
export const nieuwContact = (contactName, mail) => axios.put(u('contactIntegration/new'), { contactName, mail }).then(data)
/**
 * Contactkaartje van Nextcloud zelf (naam, avatar, acties) bij een e-mailadres.
 *
 * @param {string} email e-mailadres
 */
export const contactKaart = (email) => axios.post(generateUrl('/contactsmenu/findOne'), { shareType: 4, shareWith: email }).then(data)

// --- Vertrouwde afzenders (afbeeldingen altijd laden) ---
export const vertrouwd = () => axios.get(u('trustedsenders')).then(uitgepakt)
export const vertrouw = (email) => axios.put(u('trustedsenders/{email}', { email }) + '?type=individual').then(uitgepakt)
export const wantrouw = (email) => axios.delete(u('trustedsenders/{email}', { email }) + '?type=individual').then(uitgepakt)

// --- Regels (Sieve-filters) en afwezigheid ---
export const regels = (accountId) => axios.get(u('filter/{accountId}', { accountId })).then(data)
/**
 * Het hele actieve Sieve-script ({ scriptName, script }), ook regels die buiten Mail gemaakt zijn (OR1).
 *
 * @param {number} accountId nummer van het mailaccount
 */
export const sieveActief = (accountId) => axios.get(u('sieve/active/{id}', { id: accountId })).then(data)
export const bewaarRegels = (accountId, filters) => axios.put(u('filter/{accountId}', { accountId }), { filters }).then(data)
export const afwezigheid = (accountId) => axios.get(u('out-of-office/{accountId}', { accountId })).then(uitgepakt)
export const bewaarAfwezigheid = (accountId, b) => axios.post(u('out-of-office/{accountId}', { accountId }), b).then(uitgepakt)

// --- Voorkeuren van Mail zelf (gedeeld met de Mail-app) ---
export const mailVoorkeur = (key, value) => axios.put(u('preferences/{key}', { key }), { key, value }).then(data)

// --- Eigen voorkeuren van OneSpace Mail (één JSON-waarde per gebruiker) ---
/** De opgeslagen voorkeuren als JSON-tekst, vers van de server (OR10). */
export const leesVoorkeuren = () => axios.get(generateUrl('/apps/onespace/mail/voorkeuren')).then((r) => r.data?.voorkeuren || '{}')
/**
 * @param {string} waarde voorkeuren als JSON
 */
export function bewaarVoorkeuren(waarde) {
	return axios.post(
		generateOcsUrl('apps/provisioning_api/api/v1/config/users/{app}/{sleutel}', { app: 'onespace', sleutel: 'voorkeuren' }),
		{ configValue: JSON.stringify(waarde) },
	).then(data)
}

// --- Handtekeningen van OneSpace (meerdere per account, 1.5.0) ---
export const leesHandtekeningen = () => axios.get(generateUrl('/apps/onespace/mail/handtekeningen')).then((r) => r.data?.handtekeningen || '{}')
export const bewaarHandtekeningen = (tekst) => axios.put(generateUrl('/apps/onespace/mail/handtekeningen'), { handtekeningen: tekst }).then(data)

// --- Filters van OneSpace zelf (contacten en prioriteit) ---
export const filterStand = () => axios.get(generateUrl('/apps/onespace/mail/filter/stand')).then(data)
/**
 * @param {string} email adres van de afzender
 * @param {'prioriteit'|'overige'|null} prioriteit vaste keuze voor deze afzender; null haalt de keuze weg
 */
export const filterAfzender = (email, prioriteit) => axios.post(generateUrl('/apps/onespace/mail/filter/afzender'), { email, prioriteit }).then(data)
/**
 * @param {'contactenBewaren'|'prioriteitFilter'} sleutel schakelaar
 * @param {'aan'|'uit'} waarde stand
 */
export function zetFilter(sleutel, waarde) {
	return axios.post(
		generateOcsUrl('apps/provisioning_api/api/v1/config/users/{app}/{sleutel}', { app: 'onespace', sleutel }),
		{ configValue: waarde },
	).then(data)
}

/**
 * Leesbare foutmelding uit een mislukt verzoek.
 *
 * @param {Error} fout de fout van axios
 * @return {string}
 */
export function foutTekst(fout) {
	const r = fout?.response
	if (!r) {
		return fout?.message === 'Network Error' ? 'geen verbinding met de server' : String(fout?.message || fout)
	}
	const d = r.data
	const bericht = d?.message || d?.data?.message || (typeof d?.data === 'string' ? d.data : '')
	return bericht ? `${bericht} (${r.status})` : `HTTP ${r.status}`
}
