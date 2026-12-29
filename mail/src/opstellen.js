// SPDX-License-Identifier: AGPL-3.0-or-later
// Opstellen en verzenden: nieuw bericht, beantwoorden, doorsturen, concepten, verzenden met
// "ongedaan maken" en later verzenden. Alles loopt via de concepten en het Postvak UIT van Mail.
import { reactive } from 'vue'
import { blokHtml, standaardVan } from './handtekeningen.js'
import * as api from './services/api.js'
import { blobNaarBeeld, GRENZEN, TOEGESTAAN } from './services/beeld.js'
import { volleDatum } from './services/datum.js'
import { t } from './services/l10n.js'
import { escapeHtml, htmlNaarTekst, kaleTekst, mailTekst, merkDelen, metVoorvoegsel, schoonOpstelHtml, tekstNaarHtml, verzendHtml, zonderExterneBronnen } from './services/tekst.js'
import { accountVan, GEEN_IDS, laadUitgaand, meld, meldFout, mijnAdressen, rolVan, sluitBericht, staat, standaardAccount, uitLijst, ververs } from './store.js'

let teller = 0
/** Verzendtijd ver in de toekomst = "in de wacht" (na Ongedaan maken), zodat Mail het niet zelf verstuurt. */
// Mail bewaart het tijdstip als 32-bits getal: later dan januari 2038 geeft een serverfout.
export const IN_DE_WACHT = 2114377200 // 1-1-2037

/** Lopende "ongedaan maken"-wachttijden: id van het uitgaande bericht -> { timer, ongedaan }. */
const wachtend = reactive(new Map())
/** Berichten die op dit moment echt verzonden worden. */
const inVerzending = new Set()
/** Laatste opsteller waarmee een bericht is klaargezet; een oudere "Ongedaan maken" doet dan niets meer. */
const verzonden = new Map()

const is404 = (e) => e?.response?.status === 404

/**
 * @param {Date} d tijdstip van verzenden
 * @return {string}
 */
export const momentTekst = (d) => d.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/**
 * Standaardhandtekening van een account als HTML-blok voor in de opsteller (1.5.0: zie handtekeningen.js).
 *
 * @param {object} account account uit de API
 * @return {string}
 */
export function handtekeningHtml(account) {
	return blokHtml(standaardVan(account))
}

/**
 * @param {object} velden beginwaarden voor de opsteller
 */
function nieuweOpsteller(velden) {
	const account = velden.account || standaardAccount()
	const inline = !staat.smal && staat.vk.leesvenster !== 'uit' && velden.plek !== 'venster' && staat.weergave.soort !== 'uitgaand' && !staat.opstellers.some((o) => o.plek === 'inline')
	const o = reactive({
		id: ++teller,
		soort: 'nieuw',
		plek: inline ? 'inline' : 'venster',
		klein: false,
		accountId: account?.id ?? null,
		to: [],
		cc: [],
		bcc: [],
		onderwerp: '',
		html: '',
		bijlagen: [],
		inReplyToMessageId: null,
		conceptId: null,
		uitgaandId: null,
		bronConcept: null,
		bronBericht: null,
		gewijzigd: false,
		/** Telt elke wijziging; een opslag zet `gewijzigd` alleen terug als er intussen niets veranderde. */
		versie: 0,
		/** Belofte van de lopende opslag (verzenden en sluiten wachten erop). */
		opslag: null,
		status: '',
		/** Waarom de laatste opslag mislukte; blijft staan tot er wel een gelukt is (OP1). */
		opslagFout: '',
		/** Tijdstip en gegevens van de laatste gelukte opslag van het lokale concept (OP1). */
		laatstBewaard: 0,
		bewaard: null,
		/** Gepland verzendtijdstip (unix) van een bericht uit het Postvak UIT dat bewerkt wordt (OP6). */
		geplandOp: null,
		/** Het bericht in het Postvak UIT is (misschien) in de wacht gezet, los van zijn planning. */
		inDeWacht: false,
		/** Lopende uploads; ze horen bij de opsteller, zodat ze een wissel van venster overleven. */
		uploads: [],
		bezig: false,
		...velden,
		account: undefined,
	})
	staat.opstellers.push(o)
	if (o.plek === 'inline' && staat.smal) {
		staat.paneel = 'lezen'
	}
	return o
}

/**
 * Nieuw, leeg bericht.
 *
 * @param {object} [velden] bijvoorbeeld { to: [{label, email}], onderwerp, tekst (platte tekst), plek: 'venster' }
 * @return {object} de opsteller
 */
export function nieuwBericht(velden = {}) {
	const { tekst, ...rest } = velden
	const account = velden.account || standaardAccount()
	return nieuweOpsteller({ ...rest, account, html: `<p>${tekst ? tekstNaarHtml(tekst) : '<br>'}</p>${handtekeningHtml(account)}` })
}

/**
 * De ingesloten afbeeldingen (png/jpeg/gif/webp) van een eigen concept als data:-URI, zodat ze na heropenen
 * weer in de tekst staan (1.5.0). Wat niet lukt, wordt zoals vroeger de tekst "[afbeelding: naam]".
 *
 * @param {object} env het concept
 * @param {object} inhoud inhoud uit de API
 * @return {Promise<Map<string, string>>} bijlage-id -> data:-URI
 */
async function eigenBeelden(env, inhoud) {
	const uit = new Map()
	for (const b of inhoud.inlineAttachments || []) {
		if (!TOEGESTAAN.includes(String(b.mime || '').toLowerCase()) || (b.size || 0) > GRENZEN.bericht.perStuk * 1.1) {
			continue
		}
		try {
			const src = await blobNaarBeeld(await api.bijlageBlob(env.databaseId, b.id))
			if (src) {
				uit.set(String(b.id), src)
			}
		} catch {
			// dan de tekst "[afbeelding: naam]"
		}
	}
	return uit
}

/**
 * @param {object} env kopregels van het bronbericht
 * @param {object} [opties] opties voor de broninhoud
 * @param {boolean} [opties.beelden] eigen afbeeldingen meenemen
 */
async function inhoudVan(env, { beelden = false } = {}) {
	const inhoud = staat.open.inhoud[env.databaseId] && !staat.open.inhoud[env.databaseId].fout
		? staat.open.inhoud[env.databaseId]
		: await api.inhoud(env.databaseId)
	let html
	let omgezet = new Map()
	if (inhoud.hasHtmlBody) {
		// De door Mail opgeschoonde HTML, hier nog een keer opgeschoond voordat ze de pagina in gaat. Externe
		// afbeeldingen worden in de opsteller niet geladen; hun adres gaat wel mee met het bericht (OP4).
		const bijlagen = [...(inhoud.inlineAttachments || []), ...(inhoud.attachments || [])]
		omgezet = beelden ? await eigenBeelden(env, inhoud) : omgezet
		html = zonderExterneBronnen(await api.htmlTekst(env.databaseId), (id) => {
			const b = bijlagen.find((x) => String(x.id) === id)
			return b?.fileName ? t('[afbeelding: {naam}]', { naam: b.fileName }) : t('[afbeelding]')
		}, false, (id) => (id === null ? null : omgezet.get(id) || null))
		// Alleen wat echt in de tekst terechtkwam, telt als omgezet
		omgezet = new Map([...omgezet].filter(([, src]) => html.includes(src.slice(0, 80))))
	} else {
		html = tekstNaarHtml(mailTekst(inhoud.body))
	}
	return { inhoud, html, omgezet }
}

/**
 * De bijlagen van een bericht (ook de ingesloten afbeeldingen) als bijlagen voor de opsteller.
 *
 * @param {object} env het bericht
 * @param {object} inhoud inhoud uit de API
 * @param {Map<string, string>} [inTekst] ingesloten afbeeldingen die al in de tekst staan (geen bijlage)
 * @return {object[]}
 */
function bijlagenVan(env, inhoud, inTekst = new Map()) {
	const alle = [...(inhoud.attachments || []), ...(inhoud.inlineAttachments || [])].filter((b) => !inTekst.has(String(b.id)))
	return alle.filter((b, i) => alle.findIndex((x) => x.id === b.id) === i).map((b) => ({
		type: 'message-attachment',
		id: b.id,
		mailboxId: env.mailboxId,
		uid: inhoud.uid,
		fileName: b.fileName,
		naam: b.fileName || t('bijlage'),
		grootte: b.size,
	}))
}

const naam = (a) => (a.label && a.label !== a.email ? `${a.label} <${a.email}>` : a.email)

/**
 * Beantwoord een bericht (aan de afzender of aan iedereen).
 *
 * @param {object} env het bericht
 * @param {boolean} allen ook de andere ontvangers
 * @param {object} [extra] extra velden voor de opsteller
 */
export async function beantwoord(env, allen = false, extra = {}) {
	try {
		const { inhoud, html } = await inhoudVan(env)
		const account = accountVan(env.mailboxId) || standaardAccount()
		const ik = mijnAdressen()
		const afzender = (inhoud.replyTo?.length ? inhoud.replyTo : env.from) || []
		const vanMij = env.from?.some((a) => ik.includes(a.email.toLowerCase()))
		const to = vanMij ? [...(env.to || [])] : [...afzender]
		let cc = []
		if (allen) {
			const al = new Set(to.map((a) => a.email.toLowerCase()))
			const rest = [...(vanMij ? [] : env.to || []), ...(env.cc || [])].filter((a) => !ik.includes(a.email.toLowerCase()) && !al.has(a.email.toLowerCase()))
			cc = rest.filter((a, i) => rest.findIndex((b) => b.email.toLowerCase() === a.email.toLowerCase()) === i)
		}
		const kop = t('Op {datum} schreef {naam}:', { datum: volleDatum(env.dateInt * 1000), naam: escapeHtml(naam(env.from?.[0] || { email: '' })) })
		return nieuweOpsteller({
			soort: allen ? 'allen' : 'antwoord',
			account,
			to,
			cc,
			onderwerp: metVoorvoegsel(env.subject, 'Re'),
			inReplyToMessageId: env.messageId,
			bronBericht: env,
			html: `<p><br></p>${handtekeningHtml(account)}<p data-citaat="1">${kop}</p><blockquote>${html}</blockquote><p><br></p>`,
			...extra,
		})
	} catch (e) {
		meldFout(t('Het bericht kon niet geladen worden om te beantwoorden: {fout}', { fout: api.foutTekst(e) }))
		return null
	}
}

/**
 * Stuur een bericht door, met de bijlagen erbij.
 *
 * @param {object} env het bericht
 */
export async function stuurDoor(env) {
	try {
		const { inhoud, html } = await inhoudVan(env)
		const account = accountVan(env.mailboxId) || standaardAccount()
		const regels = [
			`<b>${t('Van:')}</b> ${escapeHtml((env.from || []).map(naam).join(', '))}`,
			`<b>${t('Verzonden:')}</b> ${escapeHtml(volleDatum(env.dateInt * 1000))}`,
			`<b>${t('Aan:')}</b> ${escapeHtml((env.to || []).map(naam).join(', '))}`,
			...(env.cc?.length ? [`<b>${t('CC:')}</b> ${escapeHtml(env.cc.map(naam).join(', '))}`] : []),
			`<b>${t('Onderwerp:')}</b> ${escapeHtml(env.subject || '')}`,
		]
		return nieuweOpsteller({
			soort: 'doorsturen',
			account,
			onderwerp: metVoorvoegsel(env.subject, 'Fwd'),
			bronBericht: env,
			bijlagen: bijlagenVan(env, inhoud),
			html: `<p><br></p>${handtekeningHtml(account)}<p data-citaat="1">---------- ${t('Doorgestuurd bericht')} ----------<br>${regels.join('<br>')}</p><div data-citaat="1">${html}</div><p><br></p>`,
		})
	} catch (e) {
		meldFout(t('Het bericht kon niet geladen worden om door te sturen: {fout}', { fout: api.foutTekst(e) }))
		return null
	}
}

/** De regel boven een citaat of doorgestuurd bericht, in beide talen van de app. */
const KOPREGELS = [/^Op .+ schreef .+:$/s, /^On .+ wrote:$/s, /^-{5,}\s*(Doorgestuurd bericht|Forwarded message)\s*-{5,}/]

/**
 * Open een concept uit de map Concepten om verder te schrijven.
 *
 * @param {object} env het concept
 */
export async function openConcept(env) {
	const bestaand = staat.opstellers.find((o) => o.bronConcept?.databaseId === env.databaseId)
	if (bestaand) {
		bestaand.klein = false
		return bestaand
	}
	try {
		const { inhoud, html, omgezet } = await inhoudVan(env, { beelden: true })
		return nieuweOpsteller({
			soort: 'concept',
			account: accountVan(env.mailboxId),
			to: [...(env.to || [])],
			cc: [...(env.cc || [])],
			bcc: [...(env.bcc || [])],
			onderwerp: env.subject || '',
			bronConcept: env,
			inReplyToMessageId: env.inReplyTo || null,
			bijlagen: bijlagenVan(env, inhoud, omgezet),
			html: merkDelen(html, KOPREGELS),
		})
	} catch (e) {
		meldFout(t('Het concept kon niet geopend worden: {fout}', { fout: api.foutTekst(e) }))
		return null
	}
}

/**
 * Open een bericht uit het Postvak UIT om het te bewerken.
 *
 * @param {object} m bericht uit het Postvak UIT
 */
export function bewerkUitgaand(m) {
	const bestaand = staat.opstellers.find((o) => o.uitgaandId === m.id)
	if (bestaand) {
		bestaand.klein = false
		return bestaand
	}
	if (inVerzending.has(m.id)) {
		meld(t('Bericht wordt verzonden…'))
		return null
	}
	if (wachtend.has(m.id)) {
		// De bedenktijd loopt nog: hetzelfde als Ongedaan maken, met de oorspronkelijke opsteller (OP6)
		return wachtend.get(m.id).ongedaan()
	}
	verzonden.delete(m.id)
	const gepland = m.sendAt && m.sendAt * 1000 > Date.now() + 30000 && m.sendAt < IN_DE_WACHT - 86400
	const adres = (r) => ({ label: r.label || r.email, email: r.email })
	return nieuweOpsteller({
		soort: 'uitgaand',
		plek: 'venster',
		account: staat.accounts.find((a) => a.id === m.accountId),
		to: (m.to || []).map(adres),
		cc: (m.cc || []).map(adres),
		bcc: (m.bcc || []).map(adres),
		onderwerp: m.subject || '',
		html: zonderExterneBronnen(m.editorBody || m.bodyHtml || tekstNaarHtml(m.bodyPlain || ''), () => t('[afbeelding]'), true),
		bijlagen: (m.attachments || []).map((b) => ({ type: 'local', id: b.id, fileName: b.fileName, naam: b.fileName })),
		inReplyToMessageId: m.inReplyToMessageId || null,
		uitgaandId: m.id,
		geplandOp: gepland ? m.sendAt : null,
	})
}

/**
 * @param {object} o opsteller
 * @param {string} html huidige inhoud van de opsteller
 */
function pakket(o, html) {
	const schoon = verzendHtml(html)
	return {
		accountId: o.accountId,
		subject: o.onderwerp,
		bodyPlain: htmlNaarTekst(schoon),
		bodyHtml: schoon,
		// Alleen voor onszelf (met merktekens en zonder externe afbeeldingen); gaat niet mee met het bericht
		editorBody: schoonOpstelHtml(html),
		isHtml: true,
		smimeSign: false,
		smimeEncrypt: false,
		to: o.to,
		cc: o.cc,
		bcc: o.bcc,
		attachments: o.bijlagen.map((b) => (b.type === 'local'
			? { type: 'local', id: b.id }
			: b.type === 'cloud'
				? { type: 'cloud', fileName: b.fileName }
				: { type: b.type, id: b.id, mailboxId: b.mailboxId, uid: b.uid, fileName: b.fileName })),
		inReplyToMessageId: o.inReplyToMessageId || null,
	}
}

/**
 * Na het opslaan geeft Mail de bijlagen als lokale bijlagen terug; zo sturen we ze niet dubbel. Wat er
 * tijdens het opslaan is bijgekomen of weggehaald, blijft zoals het is.
 *
 * @param {object} o de opsteller
 * @param {object} bewaard het opgeslagen bericht uit de API
 * @param {object[]} verstuurd de bijlagen zoals ze meegestuurd zijn
 */
function neemBijlagenOver(o, bewaard, verstuurd) {
	if (!Array.isArray(bewaard?.attachments) || bewaard.attachments.length !== verstuurd.length) {
		return
	}
	const over = [...bewaard.attachments]
	const pak = (test) => {
		const i = over.findIndex(test)
		return i < 0 ? null : over.splice(i, 1)[0]
	}
	const nieuw = new Map()
	for (const b of verstuurd.filter((x) => x.type === 'local')) {
		nieuw.set(b, pak((x) => x.id === b.id))
	}
	for (const b of verstuurd.filter((x) => x.type !== 'local')) {
		nieuw.set(b, pak((x) => x.fileName === b.fileName || x.fileName === b.naam))
	}
	for (const b of verstuurd.filter((x) => !nieuw.get(x))) {
		nieuw.set(b, over.shift())
	}
	o.bijlagen = o.bijlagen.map((b) => {
		const n = nieuw.get(b)
		return n ? { type: 'local', id: n.id, fileName: n.fileName, naam: n.fileName, grootte: b.grootte } : b
	})
}

/**
 * Bijlagen die Mail bij verzenden nog uit het oorspronkelijke bericht (map + uid) haalt.
 *
 * @param {object} b bijlage van het bronbericht
 */
const uitBronbericht = (b) => b.type === 'message-attachment' || b.type === 'message'

const adresSleutel = (b) => [...(b.to || []), ...(b.cc || []), ...(b.bcc || [])].map((a) => a.email.toLowerCase()).sort().join(' ')

/**
 * Onthoud wat er in het lokale concept staat, om het terug te vinden als Mail het naar de map
 * Concepten verplaatst (zie haalTerug).
 *
 * @param {object} o de opsteller
 * @param {object} p het opgeslagen pakket
 * @param {object} m het antwoord van Mail
 * @param {number} op begin van de opslag
 */
function onthoud(o, p, m, op) {
	o.laatstBewaard = op
	o.bewaard = {
		op,
		accountId: p.accountId,
		onderwerp: (p.subject || '').trim(),
		adressen: adresSleutel(p),
		tekst: kaleTekst(p.bodyHtml),
		bijlagen: (m?.attachments || []).map((b) => b.id),
	}
}

/**
 * Mail zet een lokaal concept dat 5 minuten niet is bijgewerkt zelf in de map Concepten. Zoek het daar.
 * Streng (tijd, onderwerp, ontvangers én tekst): wat hier gevonden wordt, wordt bij het volgende
 * opslaan vervangen, dus het mag nooit een ander concept zijn.
 *
 * @param {object} o de opsteller
 * @return {Promise<object|null>} het concept (envelop)
 */
async function zoekVerplaatst(o) {
	const b = o.bewaard
	const mapId = staat.accounts.find((a) => a.id === b?.accountId)?.draftsMailboxId
	if (!mapId) {
		return null
	}
	await api.syncMap(mapId, GEEN_IDS)
	const lijst = await api.berichten(mapId, { filter: `start:${Math.floor(b.op / 1000)}`, limit: 50, view: 'singleton' })
	const kandidaten = (lijst || [])
		.filter((e) => e.dateInt * 1000 >= b.op && (e.subject || '').trim() === b.onderwerp && adresSleutel(e) === b.adressen)
		.filter((e) => !staat.opstellers.some((x) => x !== o && x.bronConcept?.databaseId === e.databaseId))
		.sort((x, y) => y.dateInt - x.dateInt)
	for (const e of kandidaten) {
		if (kaleTekst(await api.htmlTekst(e.databaseId)).slice(0, 500) === b.tekst.slice(0, 500)) {
			return e
		}
	}
	return null
}

/**
 * Het lokale concept bestaat niet meer: Mail heeft het naar de map Concepten verplaatst (OP1). Neem dat
 * concept als nieuwe bron, met zijn bijlagen; de lokale bijlagen zijn samen met het concept verdwenen.
 *
 * @param {object} o de opsteller
 */
async function haalTerug(o) {
	const kwijt = (b) => b.type === 'local' && (o.bewaard?.bijlagen || []).includes(b.id)
	const env = await zoekVerplaatst(o)
	if (!env) {
		if (o.bijlagen.some(kwijt)) {
			throw new Error(t('Mail heeft je concept intussen in Concepten gezet. Open het daar met Verder schrijven.'))
		}
		o.conceptId = null
		return
	}
	const vrij = bijlagenVan(env, await api.inhoud(env.databaseId))
	const bijlagen = o.bijlagen.map((b) => {
		if (!kwijt(b)) {
			return b
		}
		const i = vrij.findIndex((v) => v.fileName === b.fileName)
		if (i < 0) {
			throw new Error(t('Mail heeft je concept intussen in Concepten gezet. Open het daar met Verder schrijven.'))
		}
		return vrij.splice(i, 1)[0]
	})
	o.bijlagen = bijlagen
	o.bronConcept = env
	o.conceptId = null
}

/**
 * Maak een nieuw lokaal concept. Staat er nog een bronconcept in de map Concepten, dan ruimt Mail dat
 * hierbij op (draftId): het staat nooit dubbel en komt niet in de Prullenbak (OP8).
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 */
async function maakNieuwConcept(o, html) {
	const op = Date.now()
	const bron = o.bronConcept
	// Mail zoekt het uid van draftId altijd in de map Concepten van het account waarmee bewaard wordt.
	// Staat het bronconcept ergens anders, dan zou daar een willekeurig ander concept verdwijnen.
	const viaMail = Boolean(bron) && staat.accounts.find((a) => a.id === o.accountId)?.draftsMailboxId === bron.mailboxId
	const p = pakket(o, html)
	const bijlagen = [...o.bijlagen]
	let m
	try {
		m = await api.maakConcept(viaMail ? { ...p, draftId: bron.databaseId } : p)
	} catch (e) {
		if (viaMail && is404(e)) {
			// Het bronconcept is al weg; niet bij elke poging opnieuw proberen
			o.bronConcept = null
		}
		throw e
	}
	if (o.uitgaandId || (!o.dicht && !staat.opstellers.includes(o))) {
		// Intussen verzonden of weg: dit concept zou blijven hangen (en na 5 minuten in Concepten staan)
		api.verwijderConcept(m.id).catch(() => {})
		return
	}
	o.conceptId = m.id
	neemBijlagenOver(o, m, bijlagen)
	onthoud(o, p, m, op)
	if (bron) {
		o.bronConcept = null
		vergeetBron(bron)
		if (!viaMail) {
			await api.verwijder(bron.databaseId).catch(() => {})
		}
	}
}

/**
 * Haal een bronconcept uit de lijst en uit het leesvenster: anders is de oude versie nog te openen.
 *
 * @param {object} bron het concept (envelop)
 */
function vergeetBron(bron) {
	uitLijst([bron.databaseId])
	if (staat.open.id === bron.databaseId) {
		sluitBericht()
		if (staat.smal) {
			staat.paneel = 'lijst'
		}
	}
}

/**
 * Schrijf de inhoud weg: in het Postvak UIT, in het lokale concept of in een nieuw lokaal concept.
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 */
async function schrijfWeg(o, html) {
	if (o.uitgaandId) {
		const bijlagen = [...o.bijlagen]
		o.inDeWacht = true
		neemBijlagenOver(o, await api.wijzigUitgaand(o.uitgaandId, { ...pakket(o, html), sendAt: IN_DE_WACHT }), bijlagen)
		return
	}
	if (!o.conceptId) {
		await maakNieuwConcept(o, html)
		return
	}
	const op = Date.now()
	const p = pakket(o, html)
	const bijlagen = [...o.bijlagen]
	try {
		const m = await api.wijzigConcept(o.conceptId, p)
		neemBijlagenOver(o, m, bijlagen)
		onthoud(o, p, m, op)
	} catch (e) {
		// Een 404 kan ook een verdwenen bijlage uit een ander bericht zijn; dan bestaat het concept nog
		if (!is404(e) || bijlagen.some(uitBronbericht)) {
			throw e
		}
		await haalTerug(o)
		await maakNieuwConcept(o, html)
	}
}

/**
 * Eén keer opslaan (concept, of het bericht in het Postvak UIT).
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 * @param {object} [opties] foutafhandeling
 * @param {boolean} [opties.gooi] fout ook aan de aanroeper doorgeven
 * @return {Promise<boolean>} gelukt?
 */
async function bewaarEens(o, html, { gooi = false } = {}) {
	const versie = o.versie
	o.bewaren = true
	try {
		await schrijfWeg(o, html)
		if (o.versie === versie) {
			// Alleen als er tijdens het opslaan niet getypt is: anders is de nieuwste tekst nog niet bewaard
			o.gewijzigd = false
		}
		o.opslagFout = ''
		o.status = t('Concept opgeslagen om {tijd}', { tijd: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
		return true
	} catch (e) {
		o.status = t('Concept opslaan mislukt: {fout}', { fout: api.foutTekst(e) })
		o.opslagFout = o.status
		if (gooi) {
			throw e
		}
		return false
	} finally {
		o.bewaren = false
	}
}

/**
 * Zet een stuk werk als "lopende opslag" op de opsteller, zodat verzenden en sluiten erop wachten.
 *
 * @param {object} o de opsteller
 * @param {Promise} werk het werk
 * @return {Promise}
 */
function alsOpslag(o, werk) {
	o.opslag = werk
	werk.finally(() => {
		if (o.opslag === werk) {
			o.opslag = null
		}
	}).catch(() => {})
	return werk
}

/**
 * Sla de opsteller op als concept (automatisch, tijdens het typen). Loopt er al een opslag, dan
 * volgt er direct daarna nog één met de nieuwste inhoud.
 *
 * @param {object} o de opsteller
 * @param {string} html huidige inhoud
 * @return {Promise<void>}
 */
export function bewaarConcept(o, html) {
	if (o.bezig || o.dicht) {
		return o.opslag || Promise.resolve()
	}
	if (o.opslag) {
		o.opnieuw = html
		return o.opslag
	}
	return alsOpslag(o, (async () => {
		let inhoud = html
		while (inhoud !== null) {
			o.opnieuw = null
			await bewaarEens(o, inhoud)
			// Verzenden of sluiten nemen het vanaf hier over, met de nieuwste inhoud
			inhoud = o.opnieuw !== null && !o.bezig && !o.dicht && staat.opstellers.includes(o) ? o.opnieuw : null
		}
		o.opnieuw = null
	})())
}

/**
 * Van account wisselen terwijl er bijlagen van het oorspronkelijke bericht in zitten: Mail haalt die
 * bij verzenden op met het verzendende account, en dat kent dat bericht niet (fout 404, of erger: een
 * ander bericht met hetzelfde uid). Daarom eerst opslaan met het oude account; Mail maakt er dan
 * gewone bijlagen van.
 *
 * @param {object} o de opsteller (met nog het oude accountId)
 * @param {string} html inhoud
 * @return {Promise<boolean>} of er geen bijlagen uit het bronbericht meer in zitten
 */
export async function zetBijlagenVast(o, html) {
	if (o.opslag) {
		await o.opslag
	}
	if (!o.bijlagen.some(uitBronbericht)) {
		return true
	}
	return alsOpslag(o, (async () => {
		await bewaarEens(o, html)
		return !o.bijlagen.some(uitBronbericht)
	})())
}

/**
 * @param {object} o opsteller
 */
function haalWeg(o) {
	const i = staat.opstellers.indexOf(o)
	if (i >= 0) {
		staat.opstellers.splice(i, 1)
	}
}

/**
 * Sluit de opsteller. Staat er iets in, dan blijft het als concept bewaard in de map Concepten.
 *
 * @param {object} o de opsteller
 * @param {string} html huidige inhoud
 * @param {boolean} weggooien niets bewaren
 */
export async function sluitOpsteller(o, html, weggooien = false) {
	if (o.bezig || o.dicht) {
		// Wordt al verzonden of gesloten: daarna niets meer opslaan
		return
	}
	o.dicht = true
	haalWeg(o)
	if (o.opslag) {
		// Eerst de lopende automatische opslag afmaken, anders ontstaat er een tweede concept
		await o.opslag
	}
	try {
		if (o.uitgaandId) {
			if (weggooien) {
				await api.verwijderUitgaand(o.uitgaandId)
			} else {
				await sluitUitgaand(o, html)
			}
			await laadUitgaand()
			return
		}
		if (weggooien) {
			if (o.conceptId) {
				try {
					await api.verwijderConcept(o.conceptId)
				} catch (e) {
					if (!is404(e)) {
						throw e
					}
					// Mail heeft het al in Concepten gezet: daar moet het dan weg
					o.bronConcept = await zoekVerplaatst(o)
				}
			}
			if (o.bronConcept) {
				vergeetBron(o.bronConcept)
				await api.verwijder(o.bronConcept.databaseId)
			}
			return
		}
		// Ook een geopend concept dat al automatisch is opgeslagen: anders blijft het een lokaal concept
		if (o.gewijzigd || o.conceptId) {
			if (o.gewijzigd || !o.conceptId) {
				await bewaarEens(o, html, { gooi: true })
			}
			if (o.conceptId) {
				// Van het tijdelijke concept een gewoon concept in de map Concepten maken
				await zetInConcepten(o, html)
				o.conceptId = null
				meld(t('Concept bewaard in de map Concepten'), { soort: 'goed' })
				const naOpslag = staat.accounts.find((a) => a.id === o.accountId)?.draftsMailboxId
				ververs({ stil: true, naOpslag })
			}
		}
	} catch (e) {
		meldFout(t('Het concept bewaren is mislukt: {fout}', { fout: api.foutTekst(e) }))
		if (!weggooien && (o.gewijzigd || o.conceptId || o.inDeWacht) && !staat.opstellers.includes(o)) {
			// Niet bewaard: de opsteller blijft open, zodat de tekst (en de planning) niet verloren gaat.
			// Ook als alleen het verplaatsen mislukte: zo'n lokaal concept toont Mail verder nergens.
			o.dicht = false
			o.html = html
			staat.opstellers.push(o)
		}
	}
}

/**
 * Zet het lokale concept in de map Concepten. Heeft Mail dat zelf al gedaan (404), dan is het goed.
 *
 * @param {object} o de opsteller, zojuist opgeslagen
 * @param {string} html inhoud
 */
async function zetInConcepten(o, html) {
	try {
		await api.conceptNaarMap(o.conceptId)
	} catch (e) {
		if (!is404(e)) {
			throw e
		}
		// Zeker weten dat het concept weg is, en niet dat er bij het verplaatsen iets anders ontbrak
		const weg = await api.wijzigConcept(o.conceptId, pakket(o, html)).then(() => false, is404)
		if (!weg) {
			throw e
		}
	}
}

/**
 * Een bericht uit het Postvak UIT sluiten: was het gepland, dan blijft het gepland (OP6).
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 */
async function sluitUitgaand(o, html) {
	const gepland = Boolean(o.geplandOp) && o.geplandOp * 1000 > Date.now()
	// Alleen bekeken: de planning staat nog precies zo bij Mail
	if (!o.geplandOp || o.gewijzigd || o.inDeWacht) {
		const bijlagen = [...o.bijlagen]
		neemBijlagenOver(o, await api.wijzigUitgaand(o.uitgaandId, { ...pakket(o, html), sendAt: gepland ? o.geplandOp : IN_DE_WACHT }), bijlagen)
	}
	if (gepland) {
		meld(t('Het bericht wordt verzonden op {moment}', { moment: momentTekst(new Date(o.geplandOp * 1000)) }), { soort: 'goed' })
	} else if (!o.geplandOp || o.gewijzigd || o.inDeWacht) {
		meld(t('Het bericht staat in het Postvak UIT en wordt niet verzonden tot je het daar verstuurt.'))
	}
}

/**
 * @param {number} id berichtnummer
 * @param {object} o opsteller
 */
async function verstuurEcht(id, o) {
	inVerzending.add(id)
	try {
		await api.verstuurUitgaand(id)
		meld(t('Bericht verzonden'), { soort: 'goed', duur: 3000 })
		if (o.bronBericht && o.soort !== 'doorsturen') {
			const inLijst = staat.lijst.items.find((e) => e.databaseId === o.bronBericht.databaseId)
			if (inLijst) {
				inLijst.flags.answered = true
			}
		}
	} catch (e) {
		meldFout(t('Verzenden is mislukt: {fout}. Het bericht staat nog in het Postvak UIT.', { fout: api.foutTekst(e) }))
	} finally {
		inVerzending.delete(id)
	}
	await laadUitgaand()
	// Pas nu: tot het bericht weg is (of mislukt) springt het Postvak UIT niet in de mappenboom (GE9)
	wachtend.delete(id)
	ververs({ stil: true })
}

/**
 * Zet het bericht in het Postvak UIT van Mail.
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 * @param {number} sendAt tijdstip (unix)
 * @return {Promise<object>} het bericht in het Postvak UIT
 */
async function zetInUitgaand(o, html, sendAt) {
	if (o.uitgaandId) {
		o.inDeWacht = true
		return api.wijzigUitgaand(o.uitgaandId, { ...pakket(o, html), sendAt })
	}
	if (!o.conceptId && !o.bronConcept) {
		return api.maakUitgaand({ ...pakket(o, html), sendAt })
	}
	// Eerst het lokale concept bijwerken (of maken: dan ruimt Mail het bronconcept op en worden de
	// bijlagen lokaal), daarna dat als geheel naar het Postvak UIT zetten
	await bewaarEens(o, html, { gooi: true })
	try {
		return await api.conceptNaarUitgaand(o.conceptId, sendAt)
	} catch (e) {
		if (!is404(e)) {
			throw e
		}
		// Net op dat moment door Mail naar Concepten verplaatst: ophalen en nog één keer (OP1)
		await haalTerug(o)
		await bewaarEens(o, html, { gooi: true })
		return api.conceptNaarUitgaand(o.conceptId, sendAt)
	}
}

/**
 * Verstuur het bericht. Zonder tijdstip gaat het na de ingestelde bedenktijd weg (tot dan kan
 * "Ongedaan maken"); met tijdstip zet Mail het klaar en verstuurt het op dat moment. Een gepland
 * bericht dat bewerkt wordt, houdt zonder nieuw tijdstip zijn planning (OP6).
 *
 * @param {object} o de opsteller
 * @param {string} html inhoud
 * @param {Date|null} tijdstip tijdstip voor later verzenden
 * @param {boolean} [nu] niet op het geplande tijdstip maar nu
 * @return {Promise<boolean>} of het bericht is klaargezet
 */
export async function verstuur(o, html, tijdstip = null, nu = false) {
	if (o.bezig || o.dicht) {
		return false
	}
	o.bezig = true
	if (o.opslag) {
		// Een lopende automatische opslag eerst afmaken: daarna is o.conceptId bekend en wordt dat
		// concept het verzonden bericht (anders blijft er een spookconcept achter)
		await o.opslag
	}
	const gepland = !nu && o.geplandOp && o.geplandOp * 1000 > Date.now() ? new Date(o.geplandOp * 1000) : null
	const later = tijdstip || gepland
	const wacht = Math.max(0, Number(staat.vk.ongedaanSeconden) || 0)
	const sendAt = later ? Math.floor(later.getTime() / 1000) : Math.floor(Date.now() / 1000) + wacht
	try {
		const m = await zetInUitgaand(o, html, sendAt)
		neemBijlagenOver(o, m, [...o.bijlagen])
		o.conceptId = null
		o.uitgaandId = m.id
		if (nu) {
			o.geplandOp = null
		}
		verzonden.set(m.id, o)
		haalWeg(o)
		let bezig = null
		const maakOngedaan = async () => {
			if (inVerzending.has(m.id)) {
				meldFout(t('Ongedaan maken is niet meer gelukt: {fout}', { fout: t('Bericht wordt verzonden…') }))
				return null
			}
			const open = staat.opstellers.find((x) => x.uitgaandId === m.id)
			if (open || verzonden.get(m.id) !== o) {
				// Intussen al opnieuw geopend of met andere inhoud klaargezet: die versie niet overschrijven
				if (open) {
					open.klein = false
				}
				return open || null
			}
			clearTimeout(wachtend.get(m.id)?.timer)
			wachtend.delete(m.id)
			try {
				// In de wacht zetten zodat Mail het niet alsnog verstuurt, en weer openen om te bewerken
				await api.wijzigUitgaand(m.id, { ...pakket(o, html), sendAt: IN_DE_WACHT })
				verzonden.delete(m.id)
				o.inDeWacht = true
				o.bezig = false
				o.klein = false
				o.html = html
				o.gewijzigd = false
				o.opslagFout = ''
				o.status = t('Verzenden ongedaan gemaakt')
				if (o.plek === 'inline' && (staat.opstellers.some((x) => x.plek === 'inline') || staat.smal || staat.vk.leesvenster === 'uit' || staat.weergave.soort === 'uitgaand')) {
					o.plek = 'venster'
				}
				staat.opstellers.push(o)
				laadUitgaand()
				return o
			} catch (e) {
				meldFout(t('Ongedaan maken is niet meer gelukt: {fout}', { fout: api.foutTekst(e) }))
				return null
			}
		}
		// De knop in de melding en Bewerken in het Postvak UIT doen samen hooguit één keer iets
		const ongedaan = () => (bezig = bezig || maakOngedaan())
		if (later) {
			meld(t('Het bericht wordt verzonden op {moment}', { moment: momentTekst(later) }), {
				soort: 'goed',
				duur: 10000,
				actie: { tekst: t('Ongedaan maken'), doe: ongedaan },
			})
			laadUitgaand()
		} else if (wacht === 0) {
			await verstuurEcht(m.id, o)
		} else {
			wachtend.set(m.id, { timer: setTimeout(() => verstuurEcht(m.id, o), wacht * 1000), ongedaan })
			meld(t('Bericht wordt verzonden…'), { duur: wacht * 1000, aftellen: wacht, actie: { tekst: t('Ongedaan maken'), doe: ongedaan } })
			laadUitgaand()
		}
		return true
	} catch (e) {
		o.bezig = false
		if (e?.response?.status === 404 && o.bijlagen.some(uitBronbericht)) {
			meldFout(t('Verzenden is mislukt: de bijlagen van het oorspronkelijke bericht zijn niet meer te vinden. Haal ze weg of stuur het bericht opnieuw door.'))
		} else {
			meldFout(t('Verzenden is mislukt: {fout}', { fout: api.foutTekst(e) }))
		}
		return false
	}
}

/**
 * Verstuur een bericht uit het Postvak UIT nu meteen.
 *
 * @param {object} m bericht uit het Postvak UIT
 */
export async function verstuurNu(m) {
	clearTimeout(wachtend.get(m.id)?.timer)
	await verstuurEcht(m.id, { soort: 'uitgaand' })
}

export const wachtOpVerzenden = (id) => wachtend.has(id)
export const isConceptMap = (mapId) => rolVan(staat.mappen[mapId] || {}) === 'drafts'
