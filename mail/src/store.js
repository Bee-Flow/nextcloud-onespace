// SPDX-License-Identifier: AGPL-3.0-or-later
// Centrale toestand van OneSpace Mail: accounts, mappen, de berichtenlijst en het geopende bericht.
import { loadState } from '@nextcloud/initial-state'
import { reactive } from 'vue'
import { startHandtekeningen } from './handtekeningen.js'
import * as api from './services/api.js'
import { wachtendeIndeling } from './services/indeling.js'
import { n, t } from './services/l10n.js'
import { localSearch } from './services/local-search.js'
import { meld, meldFout } from './services/meldingen.js'
import { neemOver, opvolgVan } from './services/opvolg.js'
import { createSyncCoordinator } from './services/sync-coordinator.js'
import { voegVoorkeurenSamen } from './services/voorkeuren.js'
import { aanMijPast, bouwFilter, bouwTekstFilter, pastBijWoorden, tekstPagina, woorden, zoekGroepen, zoektIets } from './services/zoek.js'

/**
 * @param {string} naam naam van de opstartwaarde
 * @param {unknown} standaard terugvalwaarde
 */
function begin(naam, standaard) {
	try {
		return loadState('onespace', naam, standaard)
	} catch {
		return standaard
	}
}

export const GEBRUIKER = begin('gebruiker', { uid: '', naam: '', email: '' })
export const APPS = begin('apps', { mail: null })

const STANDAARD = {
	leesvenster: 'rechts', // 'rechts' | 'onder' | 'uit'
	dichtheid: 'normaal', // 'compact' | 'normaal' | 'ruim'
	gesprekken: true,
	prioriteit: true,
	groeperen: true,
	bevestigVerwijderen: false,
	standaardAccount: null,
	favorieten: [],
	ingeklapt: [],
	breedteMappen: 250,
	breedteLijst: 400,
	hoogteLijst: 300,
	agendaPaneel: true,
	meldingen: false,
	ongedaanSeconden: 10,
	afbeeldingenAltijd: false,
	opvolgen: {}, // opvolgdatums op bericht-id (t/m 1.3.0)
	opvolgMail: {}, // opvolgdatums op Message-ID (services/opvolg.js)
	sorteerOp: 'datum', // 'datum' | 'afzender' | 'onderwerp'
	zoekInTekst: true, // vrije tekst ook in de berichttekst zoeken (apart verzoek, zie haalTekstTreffers)
	zoekBereik: 'overal', // 'overal' (alle mappen, standaard) | 'map' (alleen de open map); ZO1
	achtergrondSync: true, // mag OneSpace Mail de achtergrondsync van submappen aanzetten? (ZO2; Instellingen)
	achtergrondDoorOns: [], // van die mappen: waar het uit stond en OneSpace Mail het dus echt aanzette
	achtergrondGezet: [], // mappen waarvoor OneSpace Mail de achtergrondsync al eens heeft aangezet (ZO2)
}

/** Verse kopie: anders deelt staat.vk zijn lijsten met STANDAARD. */
const standaard = () => structuredClone(STANDAARD)

let bewaard
try {
	bewaard = JSON.parse(begin('voorkeuren', '{}')) || {}
} catch {
	bewaard = {}
}

let coordinator
let lijstVersie = 0
const initialSearch = () => ({ chips: [], suggestions: [], terms: [], bodySearched: false, fuzzy: false, partial: false, next: null, sort: 'relevance', scope: 'default', remote: false })
export const staat = reactive({
	smart: initialSearch(),
	klaar: false,
	fout: '',
	accounts: [],
	mappen: {},
	labels: [],
	uitgaand: [],
	vertrouwd: [],
	vk: { ...standaard(), ...bewaard, opvolgen: { ...(bewaard.opvolgen || {}) }, opvolgMail: { ...(bewaard.opvolgMail || {}) } },
	sortering: 'newest',
	sorteerDoel: null,
	weergave: { soort: 'gecombineerd', mapId: null },
	tabblad: 'prioriteit',
	nieuwInTab: { prioriteit: 0, overige: 0 }, // UX-06: nieuwe ongelezen mail in het tabblad dat niet open staat
	snel: { ongelezen: false, vlag: false, bijlage: false, aanMij: false, label: '' },
	// overal: null = volg de voorkeur zoekBereik (zie zoektOveral)
	zoek: { tekst: '', van: '', aan: '', onderwerp: '', bijlage: false, vanaf: '', tot: '', overal: null, inTekst: null, ookPrullenbak: false },
	// vernieuwen: er wordt opnieuw gezocht terwijl de vorige rijen blijven staan; bezigMappen: nog open bronnen
	// bij de eerste pagina; tekstTreffers: aantal extra treffers uit de berichttekst; mislukt: mappen die bij
	// het zoeken niet te lezen waren ({ mapId, onvolledig }); bijwerken: mappen die nog gesynchroniseerd worden;
	// pauze: nog niet alles doorzocht, maar niet vanzelf verder (knop "Meer zoeken"; GE2)
	lijst: {
		items: [],
		laden: false,
		meer: false,
		einde: true,
		fout: '',
		sleutel: '',
		vernieuwen: false,
		bezigMappen: 0,
		tekstTreffers: 0,
		tekstBezig: false,
		tekstFouten: [],
		tekstMeer: false,
		mislukt: [],
		bijwerken: 0,
		pauze: false,
		bezet: false,
	},
	/** Per account: foutmelding als de mappen niet geladen konden worden (LI11). */
	mapFout: {},
	/** Per account: { enabled, end } van de afwezigheidsassistent (OR8). */
	afwezig: {},
	selectie: new Set(),
	actiefId: null,
	ankerId: null,
	open: { id: null, envelop: null, draad: [], inhoud: {}, laden: false, fout: '', uitgeklapt: new Set() },
	opstellers: [],
	dialoog: null,
	smal: false,
	paneel: 'lijst', // op een smal scherm: 'mappen' | 'lijst' | 'lezen'
	nuTik: Date.now(),
})

// ---------- Voorkeuren ----------

let voorkeurTimer = null
let voorkeurFoutGemeld = false
const kloon = (x) => JSON.parse(JSON.stringify(x))
/** Wat dit tabblad als laatste van de server las of erheen schreef (basis voor samenvoegen; OR10). */
let laatstBewaard = kloon(staat.vk)
const indeling = wachtendeIndeling(GEBRUIKER.uid)
if (Object.keys(indeling.waarden).length) {
	Object.assign(staat.vk, indeling.waarden)
	bewaarVoorkeuren()
}

/**
 * Zet een samengevoegde toestand in staat.vk zonder het object zelf te vervangen.
 *
 * @param {object} nieuw samengevoegde voorkeuren
 * @param {object} mijn toestand van dit tabblad bij het samenvoegen; wat sindsdien veranderde, blijft staan
 */
function zetVk(nieuw, mijn) {
	for (const k of Object.keys(nieuw)) {
		const s = (x) => JSON.stringify(x)
		if (s(staat.vk[k]) === s(mijn[k]) && s(staat.vk[k]) !== s(nieuw[k])) {
			staat.vk[k] = nieuw[k]
		}
	}
}

/** Lezen en schrijven van de voorkeuren gaat na elkaar, anders wint een oudere opslag van een nieuwere. */
let voorkeurKetting = Promise.resolve()
/**
 * @param {() => Promise<unknown>} f volgende bewerking van de voorkeuren
 */
function naElkaar(f) {
	voorkeurKetting = voorkeurKetting.then(f, f)
	return voorkeurKetting
}

/** Lees de actuele voorkeuren voor een wijziging. */
async function leesVerseVoorkeuren() {
	let vers
	try {
		vers = JSON.parse(await api.leesVoorkeuren()) || {}
	} catch (e) {
		if (!(e instanceof SyntaxError)) {
			throw e
		}
		vers = kloon(laatstBewaard) // onleesbaar opgeslagen: dan geldt wat dit tabblad het laatst las
	}
	return { ...vers, opvolgen: { ...(vers.opvolgen || {}) }, opvolgMail: { ...(vers.opvolgMail || {}) } }
}

/**
 * Bewaar de voorkeuren (met vertraging, zodat slepen of snel schakelen niet spamt). Eerst de verse
 * waarde van de server lezen en samenvoegen (OR10). Mislukt het, dan krijgt de gebruiker één melding,
 * tot een volgende opslag weer lukt.
 */
export function bewaarVoorkeuren() {
	clearTimeout(voorkeurTimer)
	voorkeurTimer = setTimeout(bewaarDirect, 600)
}

/** Sla ook een nog wachtende wijziging op vóór een blijvende actie in Mail. */
function bewaarDirect() {
	clearTimeout(voorkeurTimer)
	voorkeurTimer = null
	return naElkaar(async () => {
		const mijn = kloon(staat.vk)
		try {
			// Lezen mislukt: niets wegschrijven. De wijziging blijft in staat.vk en gaat met de volgende opslag mee
			const doel = { ...standaard(), ...voegVoorkeurenSamen(laatstBewaard, mijn, await leesVerseVoorkeuren()), ...indeling.waarden }
			await api.bewaarVoorkeuren(doel)
			indeling.bevestig(doel)
			laatstBewaard = kloon(doel)
			zetVk(doel, mijn)
			voorkeurFoutGemeld = false
			return true
		} catch (e) {
			if (!voorkeurFoutGemeld) {
				voorkeurFoutGemeld = true
				meldFout(t('Je instellingen konden niet worden bewaard: {fout}', { fout: api.foutTekst(e) }))
			}
			return false
		}
	})
}

/**
 * Haal de voorkeuren opnieuw op (tabblad weer in beeld), zodat wat elders veranderd is hier ook geldt.
 */
export async function vernieuwVoorkeuren() {
	if (voorkeurTimer) {
		return // eigen wijziging onderweg: die voegt zelf samen
	}
	await naElkaar(async () => {
		try {
			const vers = await leesVerseVoorkeuren()
			const mijn = kloon(staat.vk)
			const doel = { ...standaard(), ...voegVoorkeurenSamen(laatstBewaard, mijn, vers), ...indeling.waarden }
			// De basis is wat op de server staat: een eigen wijziging die nog niet bewaard is, blijft een wijziging
			laatstBewaard = kloon({ ...standaard(), ...vers })
			zetVk(doel, mijn)
		} catch {
			// niet erg: dan blijven de huidige voorkeuren staan
		}
	})
}

/**
 * @param {string} sleutel naam van de voorkeur
 * @param {unknown} waarde nieuwe waarde
 */
export function zetVoorkeur(sleutel, waarde) {
	staat.vk[sleutel] = waarde
	indeling.kies(sleutel, waarde)
	bewaarVoorkeuren()
}

// ---------- Mappen ----------

const ROLLEN = ['inbox', 'drafts', 'sent', 'archive', 'junk', 'trash']

/**
 * @param {object} map map uit de API
 * @return {string|null} 'inbox' | 'drafts' | 'sent' | 'archive' | 'junk' | 'trash' | 'snooze' | null
 */
export function rolVan(map) {
	const account = staat.accounts.find((a) => a.id === map.accountId)
	if (account) {
		for (const [veld, rol] of [['draftsMailboxId', 'drafts'], ['sentMailboxId', 'sent'], ['trashMailboxId', 'trash'], ['archiveMailboxId', 'archive'], ['junkMailboxId', 'junk'], ['snoozeMailboxId', 'snooze']]) {
			if (account[veld] === map.databaseId) {
				return rol
			}
		}
	}
	return ROLLEN.find((r) => (map.specialUse || []).includes(r)) || null
}

/**
 * @param {object} map map uit de API
 * @return {string} naam voor het scherm (standaardmappen in de taal van de gebruiker)
 */
export function mapNaam(map) {
	if (!map) {
		return ''
	}
	const rol = rolVan(map)
	const vast = {
		inbox: t('Postvak IN'),
		drafts: t('Concepten'),
		sent: t('Verzonden'),
		archive: t('Archief'),
		junk: t('Ongewenst'),
		trash: t('Prullenbak'),
		snooze: t('Later herinneren'),
	}
	if (rol && !map.ouderId) {
		return vast[rol]
	}
	return map.kort
}

/**
 * Mappen van een account als boom, standaardmappen eerst.
 *
 * @param {number} accountId account
 * @return {object[]} knopen { map, kinderen }
 */
export function mappenBoom(accountId) {
	const alle = Object.values(staat.mappen).filter((m) => m.accountId === accountId)
	const volgorde = (m) => {
		const i = ['inbox', 'drafts', 'sent', 'archive', 'snooze', 'junk', 'trash'].indexOf(rolVan(m))
		return i < 0 ? 99 : i
	}
	const bouw = (ouderId) => alle
		.filter((m) => (m.ouderId || null) === ouderId)
		.sort((a, b) => volgorde(a) - volgorde(b) || mapNaam(a).localeCompare(mapNaam(b)))
		.map((m) => ({ map: m, kinderen: bouw(m.databaseId) }))
	return bouw(null)
}

/**
 * @param {number} accountId nummer van het mailaccount
 */
export async function laadMappen(accountId) {
	verwerkMappen(accountId, await api.mappen(accountId))
}

/**
 * @param {number} accountId nummer van het mailaccount
 * @param {object} antwoord mappen uit de cache of van de server
 */
function verwerkMappen(accountId, antwoord) {
	const lijst = antwoord.mailboxes || []
	const opNaam = new Map(lijst.map((m) => [m.name, m]))
	for (const id of Object.keys(staat.mappen)) {
		if (staat.mappen[id].accountId === accountId && !lijst.some((m) => m.databaseId === Number(id))) {
			delete staat.mappen[id]
		}
	}
	for (const m of lijst) {
		const scheiding = m.delimiter || antwoord.delimiter || '/'
		const delen = m.name.split(scheiding)
		const ouder = delen.length > 1 ? opNaam.get(delen.slice(0, -1).join(scheiding)) : null
		staat.mappen[m.databaseId] = {
			...m,
			kort: m.displayName && !m.displayName.includes(scheiding) ? m.displayName : delen[delen.length - 1],
			ouderId: ouder ? ouder.databaseId : null,
			scheiding,
		}
	}
}

/** Geef de postvakken van alle geladen accounts. */
export function postvakkenIn() {
	return staat.accounts
		.map((a) => Object.values(staat.mappen).find((m) => m.accountId === a.id && rolVan(m) === 'inbox'))
		.filter(Boolean)
}

/** Ongelezen berichten in alle Postvakken IN samen (titel van het tabblad, knop Mail in de schil). */
export const ongelezenPostvakken = () => postvakkenIn().reduce((som, m) => som + (m.unread || 0), 0)

/**
 * @param {object} map map
 * @return {string} volledige naam met bovenliggende mappen, bijv. "Projecten › Website"
 */
export function mapPad(map) {
	const delen = []
	for (let m = map; m; m = m.ouderId ? staat.mappen[m.ouderId] : null) {
		delen.unshift(mapNaam(m))
	}
	return delen.join(' › ')
}

export const accountVan = (mapId) => staat.accounts.find((a) => a.id === staat.mappen[mapId]?.accountId) || null
export const mijnAdressen = () => [...new Set([GEBRUIKER.email, ...staat.accounts.flatMap((a) => [a.emailAddress, ...(a.aliases || []).map((x) => x.alias)])].filter(Boolean).map((x) => x.toLowerCase()))]

/**
 * Het account waarmee een nieuw bericht standaard verstuurd wordt.
 *
 * @return {object|null}
 */
export function standaardAccount() {
	const huidige = staat.weergave.soort === 'map' ? accountVan(staat.weergave.mapId) : null
	return huidige || staat.accounts.find((a) => a.id === staat.vk.standaardAccount) || staat.accounts[0] || null
}

/**
 * Laad de mappen van één account opnieuw en onthoud een fout (LI11).
 *
 * @param {number} accountId account
 * @return {Promise<boolean>} gelukt?
 */
export async function herlaadMappen(accountId) {
	try {
		await laadMappen(accountId)
		delete staat.mapFout[accountId]
		return true
	} catch (e) {
		staat.mapFout[accountId] = api.foutTekst(e)
		return false
	}
}

/**
 * Zet "op de achtergrond synchroniseren" van Mail aan voor een map (favoriet, doelmap van een regel),
 * zodat Mail de teller en nieuwe mail ook bijhoudt als de map dicht is (LI1, AG1). Alleen als het nog
 * uit staat; een fout is niet erg.
 *
 * @param {number} mapId map
 * @return {Promise<boolean>} staat het nu aan?
 */
export async function zetAchtergrondSync(mapId) {
	const map = staat.mappen[mapId]
	if (!map || ['trash', 'junk', 'drafts'].includes(rolVan(map))) {
		return false
	}
	if (map.syncInBackground) {
		return true
	}
	try {
		await api.zetAchtergrondSync(mapId, true)
		map.syncInBackground = true
		return true
	} catch {
		// niet erg: de teller wordt dan alleen bijgewerkt als de map open staat
		return false
	}
}

let achtergrondRonde = null

/** Een handmatige keuze en de eerste automatische ronde mogen elkaar niet inhalen. */
function zetAchtergrondSyncEenmalig() {
	achtergrondRonde ??= werkSubmappenBij().finally(() => {
		achtergrondRonde = null
	})
	return achtergrondRonde
}

/**
 * Zet achtergrondsync één keer aan voor eigen, gewone mappen. Leg vóór de
 * eerste PATCH vast welke mappen uit stonden. Na het herladen van het
 * tabblad kunnen we ze dan nog terugzetten, ook als het antwoord verloren
 * ging. Laat mappen die de gebruiker zelf al aan had altijd met rust.
 */
async function werkSubmappenBij() {
	if (!staat.vk.achtergrondSync) {
		return
	}
	const gedaan = new Set(staat.vk.achtergrondGezet)
	const mappen = Object.values(staat.mappen)
		.filter((m) => magAchtergrondSync(m) && !gedaan.has(m.databaseId))
	if (!mappen.length) {
		return
	}
	const gepland = new Set(mappen.filter((m) => !m.syncInBackground).map((m) => m.databaseId))
	const eerder = new Set(staat.vk.achtergrondDoorOns)
	if (gepland.size) {
		staat.vk.achtergrondDoorOns = [...new Set([...eerder, ...gepland])]
		if (!await bewaarDirect()) {
			staat.vk.achtergrondDoorOns = [...eerder]
			return
		}
	}
	const nieuw = new Set()
	await beperkt(mappen, 2, async (m) => {
		if (staat.vk.achtergrondSync && await zetAchtergrondSync(m.databaseId)) {
			nieuw.add(m.databaseId)
		}
	})
	staat.vk.achtergrondDoorOns = staat.vk.achtergrondDoorOns.filter((id) => !gepland.has(id) || eerder.has(id) || nieuw.has(id))
	staat.vk.achtergrondGezet = [...new Set([...staat.vk.achtergrondGezet, ...nieuw])]
	await bewaarDirect()
}

/**
 * Een gewone eigen map waar een regel mail in kan zetten: geen standaardmap, niet gedeeld, en niet onder
 * Archief, Verzonden, Concepten, Ongewenst of Prullenbak.
 *
 * @param {object} map map
 * @return {boolean}
 */
function magAchtergrondSync(map) {
	if (map.shared || (map.attributes || []).includes('\\noselect')) {
		return false
	}
	for (let m = map; m; m = m.ouderId ? staat.mappen[m.ouderId] : null) {
		const rol = rolVan(m)
		if (rol && (m === map || rol !== 'inbox')) {
			return false
		}
	}
	return true
}

/**
 * Zet het bijhouden van submappen aan of uit (Instellingen). Uit: alleen de mappen die OneSpace Mail zelf aanzette
 * gaan weer uit; favorieten houden hun eigen instelling.
 *
 * @param {boolean} aan gewenste stand
 */
export async function zetSubmappenSync(aan) {
	staat.vk.achtergrondSync = aan
	if (aan) {
		await bewaarDirect()
		await zetAchtergrondSyncEenmalig()
		return
	}
	await achtergrondRonde
	await vernieuwVoorkeuren()
	const rest = []
	await beperkt(staat.vk.achtergrondDoorOns.filter((id) => staat.mappen[id] && !staat.vk.favorieten.includes(id)), 2, async (id) => {
		try {
			await api.zetAchtergrondSync(id, false)
			staat.mappen[id].syncInBackground = false
		} catch {
			rest.push(id)
		}
	})
	staat.vk.achtergrondDoorOns = rest
	staat.vk.achtergrondGezet = []
	await bewaarDirect()
	if (rest.length) {
		meldFout(n('Voor %n map kon het bijwerken niet worden uitgezet.', 'Voor %n mappen kon het bijwerken niet worden uitgezet.', rest.length))
	}
}

// ---------- Opstarten ----------

let sorteringBekend = false

/**
 * De datumrichting is ook de paginavolgorde op de mailserver. Schrijf dus
 * serieel en laad de lijst pas als de laatste keuze is bevestigd. Bij snel
 * doorklikken vervangt de nieuwste keuze een nog niet verstuurd verzoek.
 *
 * @param {'oud'|'nieuw'|'afzender'|'onderwerp'} id gewenste sortering
 */
export async function sorteer(id) {
	const bezig = staat.sorteerDoel !== null
	staat.sorteerDoel = id
	if (bezig) {
		return
	}
	let herladen = false
	try {
		while (staat.sorteerDoel !== null) {
			const keuze = staat.sorteerDoel
			const datum = keuze === 'nieuw' || keuze === 'oud'
			const richting = keuze === 'oud' ? 'oldest' : 'newest'
			if (datum && (!sorteringBekend || staat.sortering !== richting)) {
				try {
					await api.mailVoorkeur('sort-order', richting)
					staat.sortering = richting
					sorteringBekend = true
					herladen = true
				} catch (e) {
					sorteringBekend = false
					if (keuze !== staat.sorteerDoel) {
						continue
					}
					meldFout(t('De sorteervolgorde wijzigen is mislukt: {fout}', { fout: api.foutTekst(e) }))
					break
				}
			}
			if (keuze === staat.sorteerDoel) {
				zetVoorkeur('sorteerOp', datum ? 'datum' : keuze)
				herladen = true
				break
			}
		}
	} finally {
		staat.sorteerDoel = null
		if (herladen) {
			laadLijst()
		}
	}
}

/** Initialiseer de mailweergave en laad de accounts en mappen. */
export async function start() {
	const frame = window.frameElement
	const hidden = () => document.hidden || document.body.dataset.mpWeergave === 'agenda'
		|| document.body.classList.contains('wp-overlaid') || frame?.matches('[inert],[hidden],[aria-hidden=true]')
	if (hidden()) {
		const observer = new MutationObserver(resume)
		/**
		 *
		 */
		function resume() {
			if (!hidden()) {
				observer.disconnect()
				document.removeEventListener('visibilitychange', resume)
				start()
			}
		}
		observer.observe(document.body, { attributeFilter: ['class', 'data-mp-weergave'] })
		if (frame) {
			observer.observe(frame, { attributeFilter: ['inert', 'hidden', 'aria-hidden'] })
		}
		document.addEventListener('visibilitychange', resume)
		return
	}
	if (!APPS.mail) {
		staat.fout = 'geen-mail'
		return
	}
	staat.fout = ''
	try {
		const [accounts, startlijst] = await Promise.all([
			api.accounts(),
			APPS.fastMail ? api.postvak(staat.vk.prioriteit, staat.vk.gesprekken) : null,
		])
		staat.accounts = accounts.sort((a, b) => (a.order - b.order) || (a.id - b.id))
		startHandtekeningen(staat.accounts)
		if (!staat.accounts.length) {
			staat.fout = 'geen-accounts'
			return
		}
		const paginas = {}
		if (['newest', 'oldest'].includes(startlijst?.sortering)) {
			staat.sortering = startlijst.sortering
			sorteringBekend = true
		}
		const ontbrekend = []
		for (const { id } of staat.accounts) {
			const p = startlijst?.perAccount?.[id]
			if (!Array.isArray(p?.mailboxes) || !p.mailboxes.some((m) => m.accountId === id && m.databaseId === p.mapId)
				|| !Array.isArray(p.berichten) || !Array.isArray(p.syncIds) || p.limiet !== 30) {
				ontbrekend.push(herlaadMappen(id).then(() => id))
				continue
			}
			verwerkMappen(id, p)
			paginas[p.mapId] = p
		}
		// Ook zonder snelle route is het eerste bruikbare account genoeg.
		if (!postvakkenIn().length) {
			await Promise.any(ontbrekend.map(async (taak) => {
				const id = await taak
				if (!postvakkenIn().some((m) => m.accountId === id)) {
					throw new Error('inbox')
				}
			})).catch(() => {})
		}
		const inboxen = postvakkenIn()
		const eerste = inboxen[0] || Object.values(staat.mappen)[0]
		if (!eerste) {
			// Bij geen enkel account konden de mappen geladen worden (wachtwoord gewijzigd, storing)
			staat.fout = 'geen-mappen'
			return
		}
		staat.klaar = true
		coordinator ??= createSyncCoordinator({
			uid: GEBRUIKER.uid,
			sync: () => ververs({ stil: true, postvakken: true, inboxPoll: true }),
			counters: () => verversTellers(),
			refresh: refreshFromCache,
		})
		kies(inboxen.length && staat.accounts.length > 1 ? { soort: 'gecombineerd', mapId: null } : { soort: 'map', mapId: eerste.databaseId }, paginas)
		const openLink = async () => {
			const link = window.location.hash.match(/^#\/mail\/message\/(\d+)$/)
			if (!link || !APPS.localSearch) {
				return
			}
			const version = lijstVersie
			const message = await api.bericht(Number(link[1])).catch(() => null)
			// A cached inbox can render before a delegated account has loaded
			// its folders. Do not delay the first paint or issue a second fetch.
			if (message && !staat.mappen[message.mailboxId] && ontbrekend.length) {
				await Promise.any(ontbrekend.map(async (task) => {
					await task
					if (!staat.mappen[message.mailboxId]) throw new Error('Pending mailbox')
				})).catch(() => {})
			}
			if (version === lijstVersie && message && staat.mappen[message.mailboxId] && window.location.hash === link[0]) {
				window.history.replaceState(window.history.state, '', '#/mail')
				await toonInMap(message)
			}
		}
		window.addEventListener('hashchange', openLink)
		openLink()
		for (const taak of ontbrekend) {
			taak.then(voegPostvakToe)
		}
		// Mappen die elders zijn toegevoegd of verwijderd pas na de eerste lijst controleren.
		for (const p of Object.values(paginas)) {
			if (p.mappenVerversen !== false) {
				herlaadMappen(staat.mappen[p.mapId].accountId)
			}
		}
		const beginstatus = Array.isArray(startlijst?.tags) && sorteringBekend ? Promise.resolve(startlijst) : api.beginstatusMail()
		beginstatus.then((b) => {
			if (Array.isArray(b.tags)) {
				staat.labels = b.tags
			}
			if (!sorteringBekend && (b.sortering === 'oldest' || b.sortering === 'newest')) {
				sorteringBekend = true
				if (staat.sortering !== b.sortering) {
					staat.sortering = b.sortering
					laadLijst()
				}
			}
		}).catch(() => {})
		api.vertrouwd().then((v) => {
			staat.vertrouwd = (v || []).map((x) => x.email)
		}).catch(() => {})
		laadUitgaand()
		laadAfwezigheid()
		setInterval(() => {
			staat.nuTik = Date.now()
		}, 60000)
		document.addEventListener('visibilitychange', () => {
			if (!document.hidden) {
				vernieuwVoorkeuren()
			}
		})
		// Favorieten die nog niet op de achtergrond gesynchroniseerd worden: eenmalig aanzetten (LI1)
		for (const id of staat.vk.favorieten) {
			zetAchtergrondSync(id)
		}
		setTimeout(() => coordinator.request('setup', zetAchtergrondSyncEenmalig), 45000)
	} catch (e) {
		staat.fout = api.foutTekst(e)
	}
}

/**
 * Onthoud de stand van de afwezigheidsassistent van een account (OR8).
 *
 * @param {number} accountId account
 * @param {object} toestand { enabled, end }
 */
export function zetAfwezig(accountId, toestand) {
	staat.afwezig[accountId] = { enabled: Boolean(toestand?.enabled), end: toestand?.end || null }
}

/**
 * Haal voor elk account met Sieve de stand van de afwezigheidsassistent op (OR8), stil.
 */
export async function laadAfwezigheid() {
	await Promise.allSettled(staat.accounts.filter((a) => a.sieveEnabled).map(async (a) => {
		zetAfwezig(a.id, (await api.afwezigheid(a.id))?.state)
	}))
}

/**
 * Accounts waarvan het automatische antwoord aan staat en niet al voorbij is.
 *
 * @return {Array<{account: object, einde: Date|null}>}
 */
export function afwezigAan() {
	return staat.accounts
		.map((account) => ({ account, ...staat.afwezig[account.id] }))
		.filter((x) => x.enabled && (!x.end || new Date(x.end).getTime() >= staat.nuTik))
		.map((x) => ({ account: x.account, einde: x.end ? new Date(x.end) : null }))
}

/**
 * Zet het automatische antwoord van een account uit; de tekst en datums blijven bewaard.
 *
 * @param {number} accountId account
 */
export async function zetAfwezigUit(accountId) {
	try {
		// Eerst vers lezen: een ander apparaat kan de tekst intussen gewijzigd hebben
		const s = (await api.afwezigheid(accountId))?.state
		await api.bewaarAfwezigheid(accountId, { enabled: false, start: s?.start || null, end: s?.end || null, subject: s?.subject || '', message: s?.message || '' })
		zetAfwezig(accountId, { enabled: false })
		meld(t('Afwezigheidsassistent staat uit'), { soort: 'goed' })
	} catch (e) {
		meldFout(t('Het automatische antwoord uitzetten is mislukt: {fout}', { fout: api.foutTekst(e) }))
	}
}

/** Ververs de lijst met wachtende berichten. */
export async function laadUitgaand() {
	try {
		staat.uitgaand = await api.uitgaand()
	} catch {
		// niet erg: de lijst blijft zoals hij was
	}
}

// ---------- De berichtenlijst ----------

/** Per bronmap: { cursor, einde, items } */
let bronnen = {}
/**
 * Per bronmap alle bericht-id's die OneSpace Mail al kent (geladen of al eens als nieuw gezien), ook als
 * ze niet in de lijst staan omdat een tabblad of filter ze verbergt. Zo meldt de sync een bericht
 * hooguit één keer als nieuw.
 */
let gezien = {}
/** Mail stuurt elk bekend bericht terug, ook als niets is gewijzigd. */
const SYNC_LIMIET = 60

/**
 * @param {number} mapId mapnummer
 * @param {object[]} items bekende berichten in deze map
 */
function zieAan(mapId, items) {
	const set = gezien[mapId] || (gezien[mapId] = new Set())
	for (const e of items) {
		set.add(e.databaseId)
	}
}

/** Is de gecombineerde inbox of één postvak geopend? */
export function isPostvakWeergave() {
	return staat.weergave.soort === 'gecombineerd'
		|| (staat.weergave.soort === 'map' && rolVan(staat.mappen[staat.weergave.mapId] || {}) === 'inbox')
}

const localMode = () => APPS.localSearch && !staat.smart.remote
export const zoektNu = () => zoektIets(staat.zoek)
export const toontTabbladen = () => staat.vk.prioriteit && isPostvakWeergave() && !zoektNu()

/**
 * Zoekt de zoekopdracht in alle mappen? Eigen keuze in deze zoekopdracht gaat voor de voorkeur (ZO1).
 *
 * @return {boolean}
 */
export function zoektOveral() {
	return APPS.localSearch && staat.smart.scope !== 'default'
		? staat.smart.scope !== 'folder'
		: (staat.zoek.overal ?? (staat.vk.zoekBereik !== 'map'))
}

/**
 * De mappen waaruit de huidige lijst wordt opgebouwd.
 *
 * @return {number[]}
 */
export function bronMappen() {
	const w = staat.weergave
	if (zoektNu() && zoektOveral()) {
		const accountIds = w.soort === 'map' && staat.smart.scope !== 'all' ? [staat.mappen[w.mapId]?.accountId] : staat.accounts.map((a) => a.id)
		const explicitFolder = localMode() && /(?:^|\s)(?:in|folder|map)[: ]\S/i.test(staat.zoek.tekst)
		return Object.values(staat.mappen)
			.filter((m) => accountIds.includes(m.accountId) && (explicitFolder || staat.zoek.ookPrullenbak || !['trash', 'junk', 'drafts'].includes(rolVan(m))) && !(m.attributes || []).includes('\\noselect'))
			.map((m) => m.databaseId)
	}
	if (w.soort === 'gecombineerd') {
		return postvakkenIn().map((m) => m.databaseId)
	}
	return w.soort === 'map' && staat.mappen[w.mapId] ? [w.mapId] : []
}

/**
 * @param {number} mapId mapnummer
 */
function filterVoor(mapId) {
	const account = accountVan(mapId)
	return bouwFilter({
		...staat.zoek,
		ongelezen: staat.snel.ongelezen,
		vlag: staat.snel.vlag,
		bijlage: staat.zoek.bijlage || staat.snel.bijlage,
		aanMij: staat.snel.aanMij ? account?.emailAddress : '',
		tabblad: toontTabbladen() ? staat.tabblad : '',
		// Mail filtert op het nummer van het label, niet op de IMAP-naam
		label: staat.labels.find((l) => l.imapLabel === staat.snel.label)?.id || '',
	})
}

/**
 * Filter in OneSpace Mail zelf op wat Mail niet kan combineren: alle losse woorden (ZO3) en "Aan mij" samen met
 * vrije tekst (ZO6). Geeft null als er niets na te filteren valt.
 *
 * @param {boolean} [tekstTreffer] voor treffers uit de berichttekst: daar staan de woorden in de tekst
 * @return {((e: object) => boolean)|null}
 */
function nafilter(tekstTreffer = false) {
	const z = staat.zoek
	const ws = woorden(z.tekst)
	const metVelden = Boolean(z.van || z.aan || z.onderwerp)
	const woordFilter = !tekstTreffer && ws.length > 0 && (ws.length > 1 || Boolean(z.onderwerp))
	// Met een Aan-chip erbij kan Mail "Aan mij" ook niet combineren (twee to:-waarden worden OF)
	const mijFilter = staat.snel.aanMij && (Boolean(z.aan) || (ws.length > 0 && !metVelden && !tekstTreffer))
	const onderwerpFilter = tekstTreffer && z.onderwerp ? woorden(z.onderwerp) : null
	if (!woordFilter && !mijFilter && !onderwerpFilter) {
		return null
	}
	return (e) => (!woordFilter || pastBijWoorden(e, ws))
		&& (!mijFilter || aanMijPast(e, [accountVan(e.mailboxId)?.emailAddress].filter(Boolean)))
		&& (!onderwerpFilter || pastBijWoorden({ subject: e.subject }, onderwerpFilter))
}

/**
 * Wordt de vrije tekst ook in de berichttekst gezocht? Eigen keuze in de zoekbalk gaat voor de voorkeur.
 *
 * @param {number} [mapId] map (voor de accountinstelling searchBody)
 * @return {boolean}
 */
export function zoektInTekst(mapId) {
	return staat.zoek.inTekst ?? (staat.vk.zoekInTekst || Boolean(accountVan(mapId)?.searchBody))
}

/**
 * Filter voor het aparte body:-verzoek; leeg als dat niet hoeft.
 *
 * @param {number} mapId mapnummer
 */
function tekstFilterVoor(mapId) {
	if (!zoektInTekst(mapId)) {
		return ''
	}
	const account = accountVan(mapId)
	return bouwTekstFilter({
		...staat.zoek,
		ongelezen: staat.snel.ongelezen,
		vlag: staat.snel.vlag,
		bijlage: staat.zoek.bijlage || staat.snel.bijlage,
		aanMij: staat.snel.aanMij ? account?.emailAddress : '',
		label: staat.labels.find((l) => l.imapLabel === staat.snel.label)?.id || '',
	})
}

const weergaveSoort = () => (staat.vk.gesprekken && !zoektNu() ? 'threaded' : 'singleton')
const oplopend = () => staat.sortering === 'oldest'

/** Breekt de verzoeken van een verouderde lijst/zoekopdracht af (Z7). */
let zoekSleutel = null
let lijstAfbreker = null
let versnel = null
let stelUit = null
/** Sla de resterende wachttijd voor zoeken in de berichttekst over. */
export function zoekDirect() {
	versnel?.()
}

/** Geef de nieuwe invoer voorrang boven een nog niet begonnen IMAP-zoekopdracht. */
export function zoekInvoer() {
	if (localMode() && zoekSleutel !== null) {
		lijstAfbreker?.abort()
		zoekSleutel = ''
		Object.assign(staat.smart, { suggestions: [], chips: [], partial: false })
	}
	stelUit?.()
}

/**
 * Tijdens het typen krijgen de kopregels voorrang. Enter slaat de wachttijd over.
 *
 * @param {AbortSignal} [signal] afbreken bij navigatie
 */
function typPauze(signal) {
	return new Promise((klaar) => {
		let timer
		const verder = () => {
			clearTimeout(timer)
			signal.removeEventListener('abort', verder)
			if (versnel === verder) {
				versnel = null
				stelUit = null
			}
			klaar()
		}
		timer = setTimeout(verder, 270)
		stelUit = () => {
			clearTimeout(timer)
			timer = setTimeout(verder, 270)
		}
		versnel = verder
		signal.addEventListener('abort', verder, { once: true })
	})
}
/** Extra treffers uit de berichttekst, per databaseId (Z3). */
let tekstTreffers = new Map()
// Een zoekantwoord kan onderweg zijn terwijl de gebruiker een treffer weghaalt.
const weggehaald = new Set()

/** Voeg treffers uit kopregels en berichttekst per berichtnummer samen en sorteer de lijst. */
function voegSamen() {
	const alle = new Map()
	let horizon = null
	for (const b of Object.values(bronnen)) {
		for (const e of b.items) {
			if (!weggehaald.has(e.databaseId)) {
				alle.set(e.databaseId, e)
			}
		}
		// Een bron die nog niet geantwoord heeft, houdt de snelle bronnen niet tegen (Z1)
		if (!b.einde && b.cursor !== null && !(b.bezig && !b.items.length)) {
			horizon = horizon === null ? b.cursor : (oplopend() ? Math.min(horizon, b.cursor) : Math.max(horizon, b.cursor))
		}
	}
	let items = [...alle.values()]
	if (!zoektNu() && horizon !== null && Object.keys(bronnen).length > 1) {
		// Bij meer bronnen tonen we alleen het stuk dat van elke bron compleet binnen is
		// In een zoeklijst houden we bekende treffers zichtbaar, ook als een andere
		// map vooral nog pagina's met weggefilterde kandidaten bevat.
		items = items.filter((e) => (oplopend() ? e.dateInt <= horizon : e.dateInt >= horizon))
	}
	// Treffers uit de berichttekst (apart verzoek) tellen niet mee voor horizon en einde
	for (const e of tekstTreffers.values()) {
		if (!alle.has(e.databaseId) && !weggehaald.has(e.databaseId)) {
			alle.set(e.databaseId, e)
			items.push(e)
		}
	}
	const richting = oplopend() ? 1 : -1
	const naam = (e) => (e.from?.[0]?.label || e.from?.[0]?.email || '').toLowerCase()
	if (staat.vk.sorteerOp === 'afzender') {
		items.sort((a, b) => naam(a).localeCompare(naam(b)) || b.dateInt - a.dateInt)
	} else if (staat.vk.sorteerOp === 'onderwerp') {
		const kaal = (e) => (e.subject || '').replace(/^((re|fw|fwd|antw)\s*:\s*)+/i, '').toLowerCase()
		items.sort((a, b) => kaal(a).localeCompare(kaal(b)) || b.dateInt - a.dateInt)
	} else {
		items.sort((a, b) => richting * (a.dateInt - b.dateInt) || richting * (a.databaseId - b.databaseId))
	}
	staat.lijst.items = items
	staat.lijst.einde = Object.values(bronnen).every((b) => b.einde)
	staat.lijst.tekstTreffers = tekstTreffers.size
	staat.lijst.tekstMeer = Object.values(bronnen).some((b) => Boolean(b.tekstCursor))
}

/** Hooguit zoveel mappen tegelijk bevragen. */
const MAX_TEGELIJK = 4

/**
 * Voer taken uit met hooguit `max` tegelijk, in de volgorde van de lijst.
 *
 * @param {Array} lijst invoer
 * @param {number} max aantal tegelijk
 * @param {(item: unknown) => Promise<unknown>} f async functie per element
 */
export async function beperkt(lijst, max, f) {
	let i = 0
	const werker = async () => {
		while (i < lijst.length) {
			await f(lijst[i++])
		}
	}
	await Promise.all(Array.from({ length: Math.min(max, lijst.length) }, werker))
}

/**
 * Eén gedeelde wachtrij voor de verzoeken van de lijst (koppen, berichttekst, Opvolgen): nooit meer dan
 * MAX_TEGELIJK tegelijk bij Mail, anders 409's en een trage server (ZO5, LI7).
 */
const rij = { bezig: 0, wacht: [] }

/**
 * @param {() => Promise<unknown>} f async werk
 * @param {AbortSignal} [signal] afgebroken: niet meer starten
 * @return {Promise<unknown>}
 */
async function inRij(f, signal) {
	if (rij.bezig >= MAX_TEGELIJK) {
		await new Promise((klaar) => rij.wacht.push(klaar))
	} else {
		rij.bezig++
	}
	try {
		if (signal?.aborted) {
			throw Object.assign(new Error('afgebroken'), { name: 'AbortError' })
		}
		return await f()
	} finally {
		// De plek gaat direct naar de volgende in de rij (anders kan er tussendoor iemand voorkruipen)
		const volgende = rij.wacht.shift()
		if (volgende) {
			volgende()
		} else {
			rij.bezig--
		}
	}
}

/**
 * Huidige map (of de Postvakken IN) eerst, zodat die resultaten het snelst in beeld staan.
 *
 * @param {Array<[string, object]>} entries mapnummers met hun zoekbron
 */
function opVolgorde(entries) {
	const huidig = staat.weergave.soort === 'map' ? staat.weergave.mapId : null
	const gewicht = ([id]) => (Number(id) === huidig ? 0 : (rolVan(staat.mappen[id] || {}) === 'inbox' ? 1 : 2))
	return [...entries].sort((a, b) => gewicht(a) - gewicht(b))
}

/**
 * Mail kapt af op 100; bij sorteren op naam zo weinig mogelijk verzoeken (Z6)
 *
 * @param {number} aantal nog te laden mappen
 */
const limietVoor = (aantal) => (staat.vk.sorteerOp === 'datum' ? (aantal > 3 ? 30 : 60) : 100)

/**
 * De gewone Mail-API kan een pagina midden in een seconde niet vervolgen.
 * Laat in dat geval opnieuw proberen, anders zouden treffers wegvallen.
 *
 * @param {object|undefined} pagina pagina van de zoekdienst
 * @param {number|undefined} grensId tweede sleutel van de vorige pagina
 * @param {number} mapId te doorzoeken map
 * @param {object} opties parameters voor de gewone route
 * @return {Promise<object[]>} gevonden berichten
 */
async function leesPagina(pagina, grensId, mapId, opties) {
	if (pagina) {
		return pagina.berichten
	}
	if (grensId) {
		throw new Error(t('Deze zoekpagina is nog niet volledig. Probeer het opnieuw.'))
	}
	return api.berichten(mapId, opties)
}

/**
 * Haal de volgende pagina van één bronmap op. Bij meer bronnen maakt een fout alleen deze map leeg
 * (ZO4): de treffers uit de andere mappen blijven staan.
 *
 * @param {number} versie versie van de huidige lijst
 * @param {number} id mapnummer
 * @param {object} b bronmap en opgebouwde resultaten
 * @param {number} limiet maximaal aantal berichten per map
 * @param {AbortSignal} [signal] afbreken bij navigatie
 * @param {boolean} meerdere resultaten uit meer dan één map
 * @param {object} [pagina] vooraf opgehaalde zoekpagina
 * @param {boolean} [geenBeginSync] geen volledige sync tijdens een hercontrole
 */
async function haalBron(versie, id, b, limiet, signal, meerdere, pagina, geenBeginSync = false) {
	const mapId = Number(id)
	try {
		const stuk = await leesPagina(pagina, b.grensId, mapId, { cursor: b.cursor, filter: filterVoor(mapId), limit: limiet, view: weergaveSoort(), signal, geenBeginSync })
		if (versie !== lijstVersie) {
			return
		}
		const f = nafilter()
		// Cursor en einde op de ongefilterde pagina, anders kloppen horizon en paginering niet (ZO3)
		b.items.push(...(f ? stuk.filter(f) : stuk))
		zieAan(mapId, stuk)
		b.einde = stuk.length < limiet
		b.grensId = pagina?.grensId ?? null
		if (stuk.length) {
			b.cursor = stuk[stuk.length - 1].dateInt
		}
		b.fout = null
	} catch (e) {
		if ((!meerdere && !b.grensId) || api.isAfgebroken(e) || versie !== lijstVersie) {
			throw e
		}
		b.einde = true
		b.fout = e
		if (!staat.lijst.mislukt.some((x) => x.mapId === mapId)) {
			// 409: Mail synchroniseert deze map nog; laadLijst probeert het straks vanzelf opnieuw
			staat.lijst.mislukt.push({ mapId, onvolledig: e?.code === 'onvolledig' || e?.response?.status === 409, bezet: e?.response?.status === 409 })
		}
	}
}

/**
 * Houd één wachtrij aan voor zowel snelle als gewone verzoeken. Laat de plek
 * van een bundel los vóór het inplannen van ontbrekende pagina's. Zo kan een
 * nieuw aangemaakte map de wachtrij niet blokkeren bij het synchroniseren.
 *
 * @param {number[]} ids te doorzoeken mappen
 * @param {number} limiet maximaal aantal berichten per map
 * @param {boolean} tekst zoeken in de berichttekst
 * @param {AbortSignal} [signal] afbreken bij navigatie
 * @param {(id: number, pagina?: object) => Promise<void>} verwerk verwerk het resultaat van een map
 * @param {() => void} toon toon de binnengekomen resultaten
 */
async function perZoekgroep(ids, limiet, tekst, signal, verwerk, toon) {
	const bundelen = zoektNu() && APPS.bundles
	const groepen = zoekGroepen(ids.map((mapId) => ({
		mapId,
		accountId: staat.mappen[mapId]?.accountId,
		filter: bundelen ? (tekst ? tekstFilterVoor(mapId) : filterVoor(mapId)) : '',
		cursor: tekst ? bronnen[mapId].tekstCursor : bronnen[mapId].cursor,
	})), limiet, tekst)
	await Promise.all(groepen.map(async (groep) => {
		const bron = groep.mappen.length === 1 && bronnen[groep.mappen[0]]
		const cursor = bron && (tekst ? bron.tekstCursor : bron.cursor)
		if (cursor && groep.filter) {
			groep.cursor = cursor
			groep.grensId = tekst ? bron.tekstGrensId : bron.grensId
		}
		const paginas = groep.filter && groep.accountId
			? await inRij(() => api.zoekBundel(groep, signal), signal)
			: {}
		if (signal?.aborted) {
			return
		}
		const binnen = groep.mappen.filter((id) => paginas[id])
		if (binnen.length) {
			await Promise.all(binnen.map((id) => verwerk(id, paginas[id])))
			toon()
		}
		await Promise.all(groep.mappen.filter((id) => !paginas[id]).map((id) => inRij(async () => {
			await verwerk(id)
			toon()
		}, signal)))
	}))
}

/**
 * Veel dezelfde afzenders kunnen honderden kandidaten voor één zoekwoord
 * geven. Vraag de resterende kopregels van één map in één keer op, met
 * hetzelfde maximum als de losse pagina's. Bij terugval blijft Mail per
 * gewone pagina leveren. Er komt geen extra zoekopdracht in berichttekst.
 *
 * @param {number} versie lijstversie
 * @param {number} rondes nog toegestane pagina's
 * @return {Promise<number>} aantal verwerkte pagina's
 */
async function zoekVerderInKoppen(versie, rondes) {
	const open = Object.entries(bronnen).filter(([, b]) => !b.einde)
	if (rondes > 1 && open.length === 1 && APPS.bundles) {
		const [[sleutel, bron]] = open
		const id = Number(sleutel)
		const groep = {
			accountId: staat.mappen[id]?.accountId,
			mappen: [id],
			limiet: rondes * limietVoor(1),
			filter: filterVoor(id),
			cursor: bron.cursor,
			grensId: bron.grensId,
		}
		const signal = lijstAfbreker.signal
		const paginas = await inRij(() => api.zoekBundel(groep, signal), signal)
		if (versie !== lijstVersie) {
			return rondes
		}
		if (paginas[id]) {
			await haalBron(versie, id, bron, groep.limiet, signal, true, paginas[id])
			return rondes
		}
	}
	await haalPagina(versie)
	return 1
}

/**
 * @param {number} versie versie van de huidige lijst
 * @param {boolean} [tussendoor] tonen zodra een map klaar is
 * @param {object} [paginas] eenmalige eerste pagina per postvak
 */
async function haalPagina(versie, tussendoor = false, paginas) {
	let open = opVolgorde(Object.entries(bronnen).filter(([, b]) => !b.einde && !b.bezig && !b.voorlopig))
	// Bij doorscrollen hoeft alleen het postvak dat de grens van de
	// gezamenlijke lijst bepaalt een volgende pagina op te halen.
	if (!tussendoor && !zoektNu() && open.length > 1 && open.every(([, b]) => b.cursor !== null)) {
		const grens = (oplopend() ? Math.min : Math.max)(...open.map(([, b]) => b.cursor))
		open = open.filter(([, b]) => b.cursor === grens)
	}
	const meerdere = Object.keys(bronnen).length > 1
	const limiet = limietVoor(open.length)
	const signal = lijstAfbreker?.signal
	if (tussendoor) {
		for (const [, b] of open) {
			b.bezig = true
		}
		staat.lijst.bezigMappen = open.length
		if (!paginas && open.length && (isPostvakWeergave() || staat.weergave.soort === 'map') && !zoektNu() && !Object.values(staat.snel).some(Boolean)
			&& APPS.fastMail) {
			// Bij terugkeer naar de inbox dezelfde snelle eerste pagina als bij het starten.
			// De server krijgt alleen een vaste tabkeuze, nooit een vrije zoekopdracht.
			const filter = filterVoor(Number(open[0][0]))
			const antwoord = await api.postvak(filter === 'is:pi-important', staat.vk.gesprekken, {
				overige: filter === 'is:pi-other',
				mapId: meerdere ? undefined : Number(open[0][0]),
				limiet,
				signal,
			})
			if (versie !== lijstVersie) {
				return
			}
			paginas = {}
			for (const [id] of open) {
				const p = antwoord?.perAccount?.[staat.mappen[id]?.accountId]
				if (antwoord?.sortering === staat.sortering && p?.mapId === Number(id) && p.limiet === limiet
					&& Array.isArray(p.berichten) && Array.isArray(p.syncIds)) {
					paginas[id] = p
				}
			}
		}
	}
	await perZoekgroep(open.map(([id]) => Number(id)), limiet, false, signal, async (id, pagina) => {
		const b = bronnen[id]
		try {
			const start = paginas?.[id]
			if (!tussendoor) {
				b.herlezen = 0
			}
			await haalBron(versie, id, b, start?.limiet ?? limiet, signal, meerdere, start ?? pagina)
			if (start && versie === lijstVersie) {
				b.syncIds = start.syncIds
				b.postvak = true
				b.herlezen = start.bezet || start.aanvullen ? start.limiet : 0
				if (start.bezet) {
					b.vrijVanaf = Date.now() + (start.vrijOver || 0) * 1000
					planPostvakControle(id, b, versie, true)
				}
			}
		} finally {
			b.bezig = false
			if (tussendoor && versie === lijstVersie) {
				staat.lijst.bezigMappen = Math.max(0, staat.lijst.bezigMappen - 1)
			}
		}
	}, () => {
		if (tussendoor && versie === lijstVersie) {
			// Rijen tonen zodra een map antwoordt, niet pas als de traagste klaar is (Z1)
			voegSamen()
			if (staat.lijst.items.length) {
				staat.lijst.laden = false
				staat.lijst.vernieuwen = staat.lijst.bezigMappen > 0
			}
		}
	})
	// Alleen als geen enkele map te lezen was, is het echt mislukt
	if (meerdere && open.length && open.every(([, b]) => b.fout)) {
		throw open[0][1].fout
	}
}

/**
 * Een later beschikbaar account mag de al geladen lijst en scrollpositie
 * niet wissen. Bij navigatie bepaalt de nieuwe weergave zelf de bronnen.
 *
 * @param {number} accountId account zonder startpagina
 */
async function voegPostvakToe(accountId) {
	const id = postvakkenIn().find((m) => m.accountId === accountId)?.databaseId
	if (!id || bronnen[id] || staat.weergave.soort !== 'gecombineerd' || zoektNu()) {
		return
	}
	const versie = lijstVersie
	const b = { cursor: null, items: [], einde: false, bezig: true }
	bronnen[id] = b
	try {
		await haalBron(versie, id, b, 60, lijstAfbreker.signal, true)
		b.bezig = false
		if (versie === lijstVersie && !b.fout) {
			staat.lijst.fout = ''
			voegSamen()
			const uit = await verversBron(id, b, versie)
			if (versie === lijstVersie) {
				voegSamen()
				verhuisRijen(uit.vervangen)
			}
		}
	} catch {
		// Afgebroken navigatie of tijdelijke syncfout. De volgende ronde probeert het opnieuw.
	}
}

/**
 * Een ander tabblad of een achtergrondtaak is bezig. Houd de lijst leesbaar
 * en probeer alleen dit postvak opnieuw, met oplopende tussenpozen. F9 kan
 * de wachttijd overslaan. Navigeren ruimt de timer meteen op.
 *
 * @param {number} id mapnummer
 * @param {object} b bestaande bron
 * @param {number} versie lijstversie
 * @param {boolean} leert eerste synchronisatie, zonder meldingen
 */
function planPostvakControle(id, b, versie, leert) {
	const signal = lijstAfbreker.signal
	if (!b.voorlopig) {
		b.voorlopig = true
		b.poging = 0
		staat.lijst.mislukt.push({ mapId: id, onvolledig: true, voorlopig: true })
	}
	let timer = null
	// Blijf ook bij een oud slot niet onnodig wachten nadat het is verlopen.
	const totVrij = (b.vrijVanaf || 0) - Date.now()
	const pauze = Math.min(20000, 550 * 2 ** Math.min(b.poging++, 6), totVrij > 0 ? totVrij : Infinity) + Math.random() * 250
	const verder = async (handmatig = false) => {
		clearTimeout(timer)
		signal.removeEventListener('abort', verder)
		b.opnieuw = null
		const active = () => !signal.aborted && versie === lijstVersie && bronnen[id] === b
		if (!active() || !b.voorlopig) {
			return
		}
		const run = async () => {
			if (!active()) {
				return false
			}
			const fresh = await verversInLijst(id, b, versie, leert)
			meldNieuweMail(fresh)
			return !b.voorlopig
		}
		try {
			if (handmatig === true) {
				await run()
			} else {
				// A locked page is already readable. Only visible tabs compete for
				// retries. Followers consume the same cache as the initial view.
				const done = await coordinator.request('recover-' + id, run)
				if (!done && active() && b.voorlopig && !b.opnieuw) {
					planPostvakControle(id, b, versie, leert)
				}
			}
		} catch (e) {
			if (active() && !api.isAfgebroken(e)) {
				meldFout(t('Verversen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
		}
	}
	timer = setTimeout(verder, pauze)
	b.opnieuw = verder
	signal.addEventListener('abort', verder, { once: true })
}

/**
 * Na een lopende sync kan de cache halverwege een wijziging zijn gelezen.
 * Laat Mail ook ontbrekende voorbeelden en bijlagevlaggen aanvullen. Een
 * late eerste pagina mag een langere lijst of een andere map nooit wissen.
 *
 * @param {number} id mapnummer
 * @param {object} b bestaande bron
 * @param {number} versie lijstversie
 */
async function herleesPostvak(id, b, versie) {
	const limit = b.herlezen
	const voor = b.items
	const rijen = await api.berichten(id, { limit, filter: filterVoor(id), view: weergaveSoort(), signal: lijstAfbreker.signal, pogingen: 0 })
	if (versie !== lijstVersie || bronnen[id] !== b || !b.herlezen) {
		return
	}
	b.herlezen = 0
	// Een lokale actie (bijvoorbeeld verwijderen) kan ondertussen de lijst hebben vervangen.
	if (b.items !== voor) {
		return
	}
	b.items = rijen
	b.cursor = rijen.at(-1)?.dateInt ?? null
	b.einde = rijen.length < limit
	zieAan(id, rijen)
}

/**
 * Zoek ook in berichtteksten. De cursor per map staat los van de kopregels.
 * Een volgende pagina wordt alleen op verzoek opgehaald, omdat Mail daarvoor
 * opnieuw een IMAP-zoekopdracht moet doen.
 *
 * @param {number} versie lijstversie
 * @param {number[]} [alleen] alleen deze mappen
 * @param {boolean} [geenBeginSync] geen volledige sync tijdens een hercontrole
 */
async function haalTekstTreffers(versie, alleen = null, geenBeginSync = false) {
	const ids = (alleen || opVolgorde(Object.entries(bronnen)).map(([id]) => Number(id))).filter((id) => tekstFilterVoor(id))
	const signal = lijstAfbreker?.signal
	const f = nafilter(true)
	await perZoekgroep(ids, 100, true, signal, async (mapId, pagina) => {
		const bron = bronnen[mapId]
		const cursor = bron.tekstCursor
		try {
			const antwoord = await leesPagina(pagina, bron.tekstGrensId, mapId, { filter: tekstFilterVoor(mapId), cursor, limit: 100, view: 'singleton', signal, geenBeginSync })
			if (versie !== lijstVersie || bron !== bronnen[mapId]) {
				return
			}
			if (!cursor) {
				for (const [id, e] of tekstTreffers) {
					if (e.mailboxId === mapId) {
						tekstTreffers.delete(id)
					}
				}
			}
			const stuk = tekstPagina(antwoord, oplopend())
			const laatste = stuk.at(-1)?.dateInt
			bron.tekstCursor = stuk.length >= 100 && laatste && (laatste !== cursor || bron.tekstGrensId) ? laatste : null
			bron.tekstGrensId = pagina?.grensId ?? null
			staat.lijst.tekstFouten = staat.lijst.tekstFouten.filter((id) => id !== mapId)
			for (const e of stuk) {
				if (!weggehaald.has(e.databaseId) && (!f || f(e))) {
					tekstTreffers.set(e.databaseId, e)
				}
			}
		} catch (e) {
			if (api.isAfgebroken(e)) {
				throw e
			}
			if (versie === lijstVersie && bron === bronnen[mapId] && !staat.lijst.tekstFouten.includes(mapId)) {
				staat.lijst.tekstFouten.push(mapId)
			}
		}
	}, () => {
		if (versie === lijstVersie) {
			voegSamen()
			if (staat.lijst.items.length) {
				staat.lijst.laden = false
			}
		}
	})
}

/**
 * Alleen de mislukte of nog niet volledig doorzochte mappen opnieuw bevragen.
 *
 * @param {boolean} [opnieuw] alleen de mappen met een fout opnieuw doorzoeken
 */
export async function zoekTekstVerder(opnieuw = false) {
	if (!zoektNu() || staat.lijst.tekstBezig || staat.lijst.bijwerken) {
		return
	}
	const versie = lijstVersie
	const ids = Object.keys(bronnen).map(Number)
		.filter((id) => opnieuw ? staat.lijst.tekstFouten.includes(id) : Boolean(bronnen[id].tekstCursor))
	staat.lijst.tekstBezig = true
	try {
		await haalTekstTreffers(versie, ids)
	} catch (e) {
		if (versie === lijstVersie && !api.isAfgebroken(e)) {
			meldFout(api.foutTekst(e))
		}
	} finally {
		if (versie === lijstVersie) {
			staat.lijst.tekstBezig = false
		}
	}
}

/**
 * Bij Mail betekent een lege lijst bekende id's "geef alles terug"; -1 is een id dat niet bestaat,
 * zodat alleen de mailserver wordt bijgewerkt en de tellers terugkomen.
 */
export const GEEN_IDS = [-1]
api.volgSortering(() => staat.sortering)

/** Wanneer elke map voor het laatst gesynchroniseerd is (deze sessie), en zijn laatst bekende totaal (ZO2). */
const laatsteSync = new Map()
const bekendTotaal = new Map()
const VEROUDERD = 5 * 60000
/** Mappen waarvan de sync is afgebroken: Mail kan hem toch hebben afgemaakt, na het zoekverzoek. */
const onzeker = new Set()

/**
 * @param {number} mapId mapnummer
 * @param {object} stats tellers op de server
 */
function zagSync(mapId, stats) {
	if (localMode()) {
		return
	}
	laatsteSync.set(Number(mapId), Date.now())
	if (stats) {
		bekendTotaal.set(Number(mapId), stats.total)
	}
}

/**
 * Mail zoekt alleen in zijn eigen databasecache, en houdt mappen die je niet opent (bijv. waar een regel
 * mail in zet) niet bij. Na een zoekopdracht in meer mappen synchroniseren we daarom de mappen die een
 * tijd niet bijgewerkt zijn, twee tegelijk, ná de zoekverzoeken, en zoeken daar opnieuw als er iets
 * veranderd is (ZO2).
 *
 * @param {number} versie lijstversie
 */
async function werkVerouderdeBij(versie) {
	const signal = lijstAfbreker?.signal
	const nu = Date.now()
	const ids = opVolgorde(Object.entries(bronnen)).map(([id]) => Number(id))
		.filter((id) => nu - (laatsteSync.get(id) || 0) > VEROUDERD)
	if (!ids.length) {
		return
	}
	staat.lijst.bijwerken = ids.length
	await beperkt(ids, 2, async (id) => {
		try {
			if (localMode() || versie !== lijstVersie || signal?.aborted) {
				return
			}
			// Eén keer per map per 5 minuten, niet bij elke toetsaanslag
			laatsteSync.set(id, Date.now())
			// Het nieuwste bericht dat Mail al kent: wat daarna komt, geeft de sync als nieuw terug. De tellers
			// zeggen niet genoeg: die kan Mail al bijgewerkt hebben zonder de berichten op te halen
			// (bij "oudste eerst" geeft Mail het oudste bericht; dan zoeken we de map de eerste keer gewoon opnieuw door)
			const eerste = oplopend() ? [] : await api.berichten(id, { limit: 1, view: 'singleton', signal, geenBeginSync: true })
			if (localMode() || versie !== lijstVersie || signal?.aborted) {
				laatsteSync.delete(id)
				return
			}
			const nieuwste = eerste[0]?.databaseId
			const r = await api.syncMap(id, nieuwste ? [nieuwste] : GEEN_IDS, { sortOrder: 'newest', signal, geenBeginSync: true })
			if (localMode() || versie !== lijstVersie || signal?.aborted) {
				laatsteSync.delete(id)
				onzeker.add(id)
				return
			}
			if (!r.stats) {
				return
			}
			const map = staat.mappen[id]
			const veranderd = onzeker.delete(id) || r.newMessages?.length > 0 || (nieuwste && r.vanishedMessages?.length > 0) || (!nieuwste && r.stats.total > 0 && !bekendTotaal.has(id))
				|| (bekendTotaal.has(id) && bekendTotaal.get(id) !== r.stats.total) || (map && r.stats.unread !== (map.unread || 0))
			zetOngelezen(map, r.stats.unread)
			zagSync(id, r.stats)
			if (veranderd && bronnen[id] && versie === lijstVersie) {
				// In een nieuwe bron, zodat de huidige treffers blijven staan tot de nieuwe er zijn
				const vers = { cursor: null, einde: false, items: [] }
				const limiet = limietVoor(Object.keys(bronnen).length)
				await inRij(async () => {
					const pagina = APPS.bundles
						? (await api.zoekBundel({ accountId: map.accountId, mappen: [id], filter: filterVoor(id), limiet }, signal))[id]
						: undefined
					await haalBron(versie, id, vers, limiet, signal, true, pagina, true)
				}, signal)
				if (versie !== lijstVersie || vers.fout) {
					return // bij een fout blijven de oude treffers staan; de voet biedt "Opnieuw"
				}
				bronnen[id] = vers
				if (tekstFilterVoor(id)) {
					await haalTekstTreffers(versie, [id], true)
				}
				if (versie === lijstVersie) {
					voegSamen()
				}
			}
		} catch {
			// afgebroken of niet gelukt: de zoekresultaten blijven zoals ze zijn. Bij afbreken (verder getypt)
			// is de map niet bijgewerkt: de volgende zoekopdracht probeert het dan opnieuw
			if (signal?.aborted) {
				laatsteSync.delete(id)
				onzeker.add(id)
			}
		} finally {
			if (versie === lijstVersie) {
				staat.lijst.bijwerken = Math.max(0, staat.lijst.bijwerken - 1)
			}
		}
	})
}

/**
 * Probeer de mappen die bij het zoeken mislukten opnieuw (knop "Opnieuw" in de voet; ZO4).
 */
export async function probeerMislukteOpnieuw() {
	const versie = lijstVersie
	const ids = staat.lijst.mislukt.map((x) => x.mapId).filter((id) => bronnen[id])
	staat.lijst.mislukt = []
	if (!ids.length) {
		return
	}
	const signal = lijstAfbreker?.signal
	staat.lijst.bezigMappen = ids.length
	for (const id of ids) {
		bronnen[id].einde = false
		bronnen[id].fout = null
	}
	const limiet = limietVoor(ids.length)
	try {
		await perZoekgroep(ids, limiet, false, signal, async (id, pagina) => {
			await haalBron(versie, id, bronnen[id], limiet, signal, true, pagina)
			if (versie === lijstVersie) {
				staat.lijst.bezigMappen = Math.max(0, staat.lijst.bezigMappen - 1)
			}
		}, () => {})
	} catch (e) {
		if (versie === lijstVersie && !api.isAfgebroken(e)) {
			meldFout(api.foutTekst(e))
		}
	} finally {
		if (versie === lijstVersie) {
			staat.lijst.bezigMappen = 0
			voegSamen()
		}
	}
}

/** Lijst van vóór de zoekopdracht, om bij Esc/wissen terug te zetten zonder opnieuw te laden (Z4). */
let voorZoeken = null
const weergaveSleutel = () => JSON.stringify([staat.weergave, staat.snel, staat.tabblad, staat.vk.sorteerOp, staat.sortering, staat.vk.gesprekken])
const nuZoekSleutel = () => JSON.stringify([staat.smart.scope, staat.smart.sort, staat.smart.remote, staat.zoek, weergaveSleutel(), staat.vk.zoekInTekst, staat.vk.zoekBereik])

/**
 * Is deze zoekopdracht al verstuurd voor de huidige lijst? Dan niet nog eens (Z7).
 *
 * @return {boolean}
 */
export const zelfdeZoekopdracht = () => zoektNu() && zoekSleutel === nuZoekSleutel() && !staat.lijst.fout

/** Toont de lijst nu zoekresultaten (of wordt er voor de lijst gezocht)? */
export const lijstIsZoekresultaat = () => zoekSleutel !== null

/**
 * Wis de hele zoekopdracht (Esc, kruisje, een map kiezen; ZO8). Laadt niets.
 */
export function wisZoek() {
	Object.assign(staat.smart, initialSearch())
	Object.assign(staat.zoek, { tekst: '', van: '', aan: '', onderwerp: '', bijlage: false, vanaf: '', tot: '', overal: null, inTekst: null, ookPrullenbak: false })
}

/**
 * Start de zoekopdracht die in staat.zoek staat: vanuit de zoekbalk of het afzenderkaartje (ZO10, ZO11).
 *
 * @param {boolean} [typen] wachten met tekstzoeken tot de gebruiker klaar is met typen
 */
export function startZoeken(typen = false) {
	staat.selectie.clear()
	sluitBericht()
	staat.paneel = 'lijst'
	if (!['map', 'gecombineerd'].includes(staat.weergave.soort)) {
		// Opvolgen en Postvak UIT kunnen niet zoeken: dan zoeken vanuit de Postvakken IN (niet via kies(),
		// want dat wist de zoekopdracht)
		const inboxen = postvakkenIn()
		staat.weergave = inboxen.length === 1 ? { soort: 'map', mapId: inboxen[0].databaseId } : { soort: 'gecombineerd', mapId: null }
		staat.actiefId = null
		staat.ankerId = null
		staat.lijst.items = [] // de berichten met een vlag zijn geen zoekresultaten
	}
	return laadLijst(false, typen)
}

/**
 * Zet de lijst van vóór het zoeken terug (Esc of wissen), zonder skelet of nieuw verzoek.
 *
 * @return {boolean} of het gelukt is (anders: gewoon laadLijst)
 */
export function herstelNaZoeken() {
	const v = voorZoeken
	voorZoeken = null
	if (!v || v.sleutel !== weergaveSleutel() || zoektNu()) {
		return false
	}
	lijstAfbreker?.abort()
	lijstAfbreker = new AbortController()
	lijstVersie++
	zoekSleutel = null
	bronnen = v.bronnen
	gezien = v.gezien
	tekstTreffers = new Map()
	weggehaald.clear()
	Object.assign(staat.lijst, {
		items: v.items,
		einde: v.einde,
		laden: false,
		vernieuwen: false,
		bezigMappen: 0,
		fout: '',
		tekstTreffers: 0,
		tekstBezig: false,
		tekstFouten: [],
		tekstMeer: false,
		meer: false,
		mislukt: [],
		bijwerken: 0,
		pauze: false,
		bezet: false,
	})
	const rol = document.querySelector('.lijst__rol')
	if (rol) {
		requestAnimationFrame(() => {
			rol.scrollTop = v.scroll
		})
	}
	planSync()
	return true
}

/** Zoveel pagina's achter elkaar zonder nieuwe rijen halen we vanzelf op (GE2). */
const MAX_LEGE_RONDES = 5
let legeRondes = 0

/**
 * Laad de lijst opnieuw voor de huidige weergave, filters en zoekopdracht.
 */
/** Hoe vaak de lijst al opnieuw is geprobeerd omdat Mail de map aan het synchroniseren was (409). */
let bezetPogingen = 0

/**
 * @param {boolean} [nogEens] herhaling na een bezette map
 * @param {boolean} [typen] wachten met tekstzoeken tot de gebruiker klaar is met typen
 * @param {object} [paginas] eenmalige eerste pagina per postvak
 */
export async function laadLijst(nogEens = false, typen = false, paginas) {
	coordinator?.watchFolder()
	const versie = ++lijstVersie
	if (!nogEens) {
		bezetPogingen = 0
	}
	const zoekt = zoektNu()
	const wasZoeken = zoekSleutel !== null
	zoekSleutel = zoekt ? nuZoekSleutel() : null
	if (!zoekt) {
		voorZoeken = null
	} else if (!wasZoeken && !voorZoeken && Object.keys(bronnen).length && !staat.lijst.fout && !staat.lijst.laden
		&& !Object.values(bronnen).some((b) => b.voorlopig || b.bezig || b.fout)) {
		// Eerste zoekstap: bewaar de gewone lijst voor Esc/wissen
		voorZoeken = {
			sleutel: weergaveSleutel(),
			bronnen,
			gezien,
			items: staat.lijst.items,
			einde: staat.lijst.einde,
			scroll: document.querySelector('.lijst__rol')?.scrollTop || 0,
		}
	} else if (voorZoeken && voorZoeken.sleutel !== weergaveSleutel()) {
		voorZoeken = null
	}
	// Elke nieuwe lijst (zoekstap, tabblad, filter, sortering) begint bovenaan (ZO7); de scrollpositie
	// voor Esc is hierboven al bewaard
	// (behalve bij het automatisch opnieuw proberen van een bezette map: dan niet terugspringen)
	if (!nogEens) {
		staat.lijst.sleutel = String(versie)
	}
	lijstAfbreker?.abort()
	lijstAfbreker = new AbortController()
	bronnen = {}
	gezien = {}
	tekstTreffers = new Map()
	weggehaald.clear()
	for (const id of bronMappen()) {
		bronnen[id] = { cursor: null, einde: false, items: [] }
	}
	// Geen leeg skelet bij elke zoekstap: de vorige rijen blijven staan tot er nieuwe zijn (Z4)
	// (alleen bij zoeken: bij een andere map horen de oude rijen niet in beeld)
	const hadItems = (zoekt || nogEens) && staat.lijst.items.length > 0 && !staat.lijst.fout && staat.weergave.soort !== 'opvolgen'
	staat.lijst.fout = ''
	if (!nogEens) {
		staat.lijst.bezet = false
	}
	staat.lijst.laden = !hadItems
	staat.lijst.vernieuwen = hadItems
	staat.lijst.einde = false
	staat.lijst.tekstTreffers = 0
	staat.lijst.tekstFouten = []
	staat.lijst.tekstMeer = false
	staat.lijst.meer = false
	staat.lijst.bezigMappen = 0
	staat.lijst.mislukt = []
	staat.lijst.bijwerken = 0
	staat.lijst.pauze = false
	legeRondes = 0
	staat.lijst.tekstBezig = zoekt && Object.keys(bronnen).some((id) => Boolean(tekstFilterVoor(Number(id))))
	const rust = !localMode() && typen && staat.lijst.tekstBezig ? typPauze(lijstAfbreker.signal) : null
	if (!hadItems) {
		staat.lijst.items = []
	}
	if (!['map', 'gecombineerd'].includes(staat.weergave.soort)) {
		staat.lijst.tekstBezig = false
		staat.lijst.items = []
		staat.lijst.vernieuwen = false
		staat.lijst.laden = false
		staat.lijst.einde = true
		if (staat.weergave.soort === 'opvolgen') {
			await laadOpvolgen(versie)
		}
		return
	}
	try {
		if (zoekt && localMode()) {
			await searchPage(versie, 0)
			return
		}
		// De kopregels gaan vóór in dezelfde begrensde wachtrij. De zoekopdracht
		// in de tekst kan een vrije plek gebruiken zodra de gebruiker klaar is
		// met typen. Beide voegen hun eigen resultaten toe zodra ze er zijn.
		const koppen = haalPagina(versie, true, paginas)
		if (staat.lijst.tekstBezig) {
			const doorzoekTekst = async () => {
				if (rust) {
					await rust
				}
				if (versie === lijstVersie) {
					await haalTekstTreffers(versie)
				}
			}
			try {
				const resultaten = await Promise.allSettled([koppen, doorzoekTekst()])
				for (const resultaat of resultaten) {
					if (resultaat.status === 'rejected') {
						throw resultaat.reason
					}
				}
			} finally {
				if (versie === lijstVersie) {
					staat.lijst.tekstBezig = false
				}
			}
		} else {
			await koppen
		}
		if (versie !== lijstVersie) {
			return
		}
		voegSamen()
		if (staat.lijst.items.length) {
			staat.lijst.laden = false
		}
		if (zoekt) {
			staat.lijst.bezigMappen = 0
			// Losse woorden filtert OneSpace Mail zelf: blijft er van de eerste pagina's niets over, dan nog wat
			// verder zoeken in plaats van te vroeg "Niets gevonden" te tonen (GE2)
			staat.lijst.meer = true // geen tweede pagina tegelijk door het scrollen
			try {
				let resterend = 4
				while (resterend > 0 && nafilter() && staat.lijst.items.length < 10 && !staat.lijst.einde && versie === lijstVersie) {
					resterend -= await zoekVerderInKoppen(versie, resterend)
					if (versie === lijstVersie) {
						voegSamen()
					}
				}
			} finally {
				if (versie === lijstVersie) {
					staat.lijst.meer = false
				}
			}
		}
		if (versie !== lijstVersie) {
			return
		}
		staat.lijst.pauze = zoekt && Boolean(nafilter()) && staat.lijst.items.length < 10 && !staat.lijst.einde
		voegSamen()
		staat.lijst.laden = false
		staat.lijst.bezet = false
		staat.lijst.vernieuwen = false
		staat.lijst.bezigMappen = 0
		if (staat.lijst.mislukt.some((x) => x.bezet) && bezetPogingen < 75) {
			// Een van de mappen was bezet (409): straks opnieuw, de rijen die er zijn blijven staan
			bezetPogingen++
			setTimeout(() => {
				if (versie === lijstVersie) {
					laadLijst(true)
				}
			}, 5000)
		}
		// De eerste sync na het laden leert alleen wat er al is (ook wat het tabblad verbergt): geen meldingen.
		// Tijdens zoeken niet: nieuwe mail valt dan toch buiten de lijst en het kost een IMAP-ronde (Z2).
		if (!zoekt) {
			planSync()
		} else if (!localMode() && Object.keys(bronnen).length > 1) {
			werkVerouderdeBij(versie)
		}
	} catch (e) {
		if (versie === lijstVersie) {
			staat.lijst.tekstBezig = false
		}
		if (versie === lijstVersie && e?.response?.status === 409 && bezetPogingen < 75) {
			// Mail synchroniseert deze map nog (een grote INBOX kan minuten duren; Mail houdt het slot hooguit
			// 5 minuten vast) en geeft zolang geen lijst: geen foutscherm, maar wachten en opnieuw proberen
			bezetPogingen++
			staat.lijst.bezet = true
			staat.lijst.laden = true
			setTimeout(() => {
				if (versie === lijstVersie) {
					laadLijst(true)
				}
			}, 5000)
			return
		}
		if (versie === lijstVersie && !api.isAfgebroken(e)) {
			staat.lijst.fout = api.foutTekst(e)
			staat.lijst.bezet = false
		}
		if (versie === lijstVersie) {
			staat.lijst.laden = false
			staat.lijst.vernieuwen = false
			staat.lijst.bezigMappen = 0
		}
	}
}

/**
 * Alle berichten met een vlag uit alle mappen (behalve Prullenbak, Ongewenst en Concepten). Via de
 * gedeelde wachtrij (hooguit 4 tegelijk), af te breken, en de lijst vult zich per map (LI7).
 *
 * @param {number} versie lijstversie
 */
async function laadOpvolgen(versie) {
	staat.lijst.laden = true
	const gevonden = new Map()
	const signal = lijstAfbreker?.signal
	const dag = (e) => opvolgVan(staat.vk, e)?.dag || '9999'
	const toon = () => {
		if (versie !== lijstVersie) {
			return
		}
		staat.lijst.items = [...gevonden.values()].filter((e) => e.flags.flagged).sort((a, b) => dag(a).localeCompare(dag(b)) || b.dateInt - a.dateInt)
		if (staat.lijst.items.length) {
			staat.lijst.laden = false
		}
	}
	const mappen = opVolgorde(Object.values(staat.mappen)
		.filter((m) => !['trash', 'junk', 'drafts'].includes(rolVan(m)) && !(m.attributes || []).includes('\\noselect'))
		.map((m) => [m.databaseId, m]))
		.map(([, m]) => m)
	staat.lijst.bezigMappen = mappen.length
	await Promise.all([
		...mappen.map((m) => inRij(async () => {
			try {
				for (const e of await api.berichten(m.databaseId, { filter: 'is:starred', limit: 100, view: 'singleton', signal })) {
					gevonden.set(e.databaseId, e)
				}
				toon()
			} catch {
				// een map die niet te lezen is, slaan we over
			}
		}, signal).catch(() => {}).finally(() => {
			if (versie === lijstVersie) {
				staat.lijst.bezigMappen = Math.max(0, staat.lijst.bezigMappen - 1)
			}
		})),
		...Object.keys(staat.vk.opvolgen).map(async (id) => {
			try {
				const e = await api.bericht(Number(id))
				gevonden.set(e.databaseId, e)
				// Datum van vóór 1.4.0: ook op Message-ID vastleggen, dan overleeft hij verplaatsen
				if (neemOver(staat.vk, e)) {
					bewaarVoorkeuren()
				}
			} catch (e) {
				if ([403, 404].includes(e?.response?.status)) {
					// Dit id bestaat niet meer (verplaatst of verwijderd); op Message-ID blijft de datum staan
					delete staat.vk.opvolgen[id]
					bewaarVoorkeuren()
				}
			}
		}),
	])
	if (versie !== lijstVersie) {
		return
	}
	toon()
	// Teller bij Opvolgen: alle berichten met een vlag (zoals de weergave), bekend na het laden ervan
	staat.opvolgAantal = staat.lijst.items.length
	staat.lijst.laden = false
	staat.lijst.bezigMappen = 0
	staat.lijst.einde = true
}

/**
 * Haal de volgende pagina op (oneindig scrollen).
 *
 * @param {boolean} [handmatig] knop "Meer zoeken": ook na een pauze, en door tot er iets bij komt
 */
export async function laadMeer(handmatig = false) {
	if (handmatig) {
		staat.lijst.pauze = false
		legeRondes = 0
	}
	if (staat.lijst.pauze) {
		return
	}
	if (staat.lijst.meer || staat.lijst.laden || staat.lijst.vernieuwen || staat.lijst.bezigMappen > 0 || staat.lijst.tekstBezig || staat.lijst.einde) {
		return
	}
	const versie = lijstVersie
	staat.lijst.meer = true
	try {
		if (zoektNu() && localMode()) {
			await searchPage(versie, staat.smart.next)
			return
		}
		for (;;) {
			const had = staat.lijst.items.length
			await haalPagina(versie)
			if (versie !== lijstVersie) {
				return
			}
			voegSamen()
			legeRondes = staat.lijst.items.length > had ? 0 : legeRondes + 1
			// Filtert OneSpace Mail zelf (losse woorden), dan kan pagina na pagina leeg blijven: na een paar keer
			// wachten we op de gebruiker in plaats van de hele mailbox te bevragen
			if (nafilter() && !staat.lijst.einde && legeRondes >= MAX_LEGE_RONDES) {
				staat.lijst.pauze = true
			}
			if (!handmatig || !legeRondes || staat.lijst.pauze || staat.lijst.einde || Object.values(bronnen).some((b) => b.voorlopig)) {
				break
			}
		}
	} catch (e) {
		if (api.isAfgebroken(e) || versie !== lijstVersie) {
			return
		}
		meldFout(t('Meer berichten laden is mislukt: {fout}', { fout: api.foutTekst(e) }))
	} finally {
		if (versie === lijstVersie) {
			staat.lijst.meer = false
		}
	}
}

/** Luisteraars voor nieuwe mail (meldingen). */
const nieuwLuisteraars = []
export const bijNieuweMail = (f) => nieuwLuisteraars.push(f)

// Een traag account mag een volgende verversing van een ander postvak niet blokkeren.
const verversBezig = new Map()
let eersteVerversingKlaar = false
/** Nieuwste bekende bericht per Postvak IN dat niet in beeld is (voor meldingen van nieuwe mail). */
const wacht = {}
/** De datum van dat bericht: wat ouder is, is geen nieuwe mail (ook niet als het bericht zelf verdwenen is). */
const wachtDatum = {}

/**
 * @param {number} mapId mapnummer
 * @param {object[]} berichten geladen berichten
 */
function zetWacht(mapId, berichten) {
	const e = [...berichten].sort((x, y) => y.dateInt - x.dateInt)[0]
	wacht[mapId] = e?.databaseId ?? null
	wachtDatum[mapId] = e?.dateInt ?? 0
}
/**
 * Past een nieuw binnengekomen bericht in de huidige lijst (tabblad en snelfilters)?
 * Mail kan dit bij het synchroniseren niet zelf betrouwbaar filteren, dus doen we het hier.
 *
 * @param {object} e het nieuwe bericht
 * @return {boolean}
 */
function pastInLijst(e) {
	if (zoektNu()) {
		return false
	}
	if (toontTabbladen() && (staat.tabblad === 'prioriteit') !== Boolean(e.flags.important)) {
		return false
	}
	const s = staat.snel
	if ((s.ongelezen && e.flags.seen) || (s.vlag && !e.flags.flagged) || (s.bijlage && !e.flags.hasAttachments)) {
		return false
	}
	if (s.label && !(e.tags && !Array.isArray(e.tags) && e.tags[s.label])) {
		return false
	}
	if (s.aanMij) {
		const adres = accountVan(e.mailboxId)?.emailAddress?.toLowerCase()
		return (e.to || []).some((a) => a.email?.toLowerCase() === adres)
	}
	return true
}

/**
 * Synchroniseer één bronmap van de lijst.
 *
 * @param {number} mapId mapnummer
 * @param {object} b bronmap en opgebouwde resultaten
 * @param {number} versie versie van de huidige lijst
 * @param {boolean} [poll] allow reuse of a recent server sync
 * @return {Promise<{nieuw: object[], vervangen: Array<[number, number]>}>} nieuwe berichten (elk hooguit
 *  één keer) en, in gespreksweergave, welke rij (oud id) door welk nieuw bericht is vervangen
 */
async function verversBron(mapId, b, versie, poll = false) {
	const nieuw = []
	const vervangen = []
	const uit = { nieuw, vervangen }
	if (b.fout || b.bezig) {
		return uit
	}
	const opties = {
		sortOrder: staat.sortering,
		wachtSignaal: lijstAfbreker.signal,
		pogingen: b.postvak ? 0 : undefined,
		mailPlusPoll: poll && b.postvak && !b.herlezen && b.items.length <= 100 && !Object.values(staat.snel).some(Boolean) ? true : undefined,
	}
	// Mail gebruikt het oudste meegestuurde bericht als grens. Bij een
	// filter kan dat jaren terug zijn. Houd daarom een aparte, korte kop
	// van de ongefilterde lijst bij, onafhankelijk van de scrolldiepte.
	if (!b.syncIds?.length && b.items.length) {
		const kop = filterVoor(mapId)
			? await api.berichten(mapId, { limit: 15, view: 'singleton', signal: lijstAfbreker.signal })
			: b.items.slice(0, SYNC_LIMIET)
		if (versie !== lijstVersie) {
			return uit
		}
		b.syncIds = kop.map((e) => e.databaseId)
	}
	if (!b.syncIds?.length) {
		const r = await api.syncMap(mapId, GEEN_IDS, opties)
		if (r.mailPlusRecent) {
			await refreshFromCache('map-' + mapId)
			return uit
		}
		zagSync(mapId, r.stats)
		if (r.stats && staat.mappen[mapId]) {
			staat.mappen[mapId].unread = r.stats.unread
		}
		if (b.einde && !b.herlezen && versie === lijstVersie) {
			// Lege lijst: Mail kan dan geen "nieuw sinds" bepalen, dus halen we de eerste pagina opnieuw op
			const stuk = await api.berichten(mapId, { filter: filterVoor(mapId), limit: 60, view: weergaveSoort() })
			if (versie === lijstVersie && stuk.length) {
				b.items = stuk
				b.einde = stuk.length < 60
				b.cursor = stuk[stuk.length - 1].dateInt
				const al = gezien[mapId] || new Set()
				nieuw.push(...stuk.filter((e) => !al.has(e.databaseId)))
				zieAan(mapId, stuk)
			}
		}
		return uit
	}
	const ids = b.syncIds
	const r = await api.syncMap(mapId, ids, {
		...opties,
		lastMessageTimestamp: !b.einde && b.cursor ? b.cursor : undefined,
	})
	if (r.mailPlusRecent) {
		await refreshFromCache('map-' + mapId)
		return uit
	}
	zagSync(mapId, r.stats)
	if (r.stats && staat.mappen[mapId]) {
		staat.mappen[mapId].unread = r.stats.unread
	}
	if (versie !== lijstVersie) {
		return uit
	}
	const weg = new Set(r.vanishedMessages || [])
	// Zijn alle bekende berichten weg, dan geeft Mail 5.13.4 de hele map als nieuw: wat ouder is, melden we niet
	const alleenNa = ids.every((id) => weg.has(id)) ? Math.max(0, ...b.items.map((e) => e.dateInt)) : 0
	const richting = oplopend() ? 1 : -1
	const binnen = [...(r.newMessages || [])].sort((a, b) => richting * (a.dateInt - b.dateInt))
	b.syncIds = [...new Set([...binnen.map((e) => e.databaseId), ...ids.filter((id) => !weg.has(id))])].slice(0, SYNC_LIMIET)
	b.items = b.items.filter((e) => !weg.has(e.databaseId))
	for (const id of weg) {
		gezien[mapId]?.delete(id)
		staat.selectie.delete(id)
	}
	const posities = new Map(b.items.map((e, i) => [e.databaseId, i]))
	for (const e of r.changedMessages || []) {
		const i = posities.get(e.databaseId)
		if (i !== undefined) {
			b.items[i] = e
		}
	}
	const al = gezien[mapId] || (gezien[mapId] = new Set())
	for (const e of r.newMessages || []) {
		if (al.has(e.databaseId) || posities.has(e.databaseId)) {
			continue
		}
		al.add(e.databaseId)
		if (e.dateInt > alleenNa) {
			nieuw.push(e)
		}
		if (e.dateInt > alleenNa && !e.flags.seen && toontTabbladen()) {
			const tab = e.flags.important ? 'prioriteit' : 'overige'
			if (tab !== staat.tabblad) {
				staat.nieuwInTab[tab]++
			}
		}
		if (!pastInLijst(e)) {
			continue
		}
		if (weergaveSoort() === 'threaded' && e.threadRootId) {
			// In gespreksweergave vervangt het nieuwste bericht de rij van het gesprek
			for (const x of b.items) {
				if (x.threadRootId === e.threadRootId) {
					vervangen.push([x.databaseId, e.databaseId])
				}
			}
			b.items = b.items.filter((x) => x.threadRootId !== e.threadRootId)
		}
		b.items.push(e)
	}
	return uit
}

/**
 * Een gespreksrij is door een nieuw bericht vervangen: laat selectie, actieve rij en het geopende
 * gesprek meeverhuizen, anders werken Verwijderen, Beantwoorden enz. op een id dat niet meer bestaat.
 *
 * @param {Array<[number, number]>} paren [oud id, nieuw id]
 */
function verhuisRijen(paren) {
	for (const [oud, nieuwId] of paren) {
		const nieuw = staat.lijst.items.find((e) => e.databaseId === nieuwId)
		if (!nieuw) {
			continue
		}
		if (staat.selectie.has(oud)) {
			staat.selectie.delete(oud)
			staat.selectie.add(nieuwId)
		}
		if (staat.actiefId === oud) {
			staat.actiefId = nieuwId
		}
		if (staat.ankerId === oud) {
			staat.ankerId = nieuwId
		}
		if (staat.open.id === oud) {
			// Het gesprek opnieuw laden met het nieuwe bericht erin (al geladen inhoud blijft staan)
			const o = staat.open
			o.id = nieuwId
			o.envelop = nieuw
			if (!o.draad.some((e) => e.databaseId === nieuwId)) {
				o.draad = [...o.draad, nieuw]
			}
			api.draad(nieuwId).then((draad) => {
				if (o.id !== nieuwId || !Array.isArray(draad)) {
					return
				}
				const ids = new Set(o.draad.map((e) => e.databaseId))
				const erbij = draad.filter((e) => !ids.has(e.databaseId) && e.mailboxId === nieuw.mailboxId)
				if (erbij.length) {
					o.draad = [...o.draad, ...erbij].sort((a, b) => a.dateInt - b.dateInt)
				}
			}).catch(() => {})
			o.uitgeklapt.add(nieuwId)
			laadInhoud(nieuwId)
		}
	}
}

/**
 * Kijkt in een Postvak IN dat niet in beeld is of er nieuwe mail is.
 *
 * @param {number} mapId mapnummer
 * @param {boolean} poll allow reuse of a recent server sync
 */
async function verversPostvak(mapId, poll) {
	const boven = await api.berichten(mapId, { limit: 10, view: 'singleton', pogingen: 0 })
	if (wacht[mapId] === undefined) {
		zetWacht(mapId, boven)
		return []
	}
	// Het bekende bericht kan intussen verwijderd zijn (bijv. op de telefoon); Mail 5.13.4 geeft dan de hele map
	// als nieuw terug. Daarom gaan ook de nieuwste berichten mee die Mail nu kent.
	const bekend = [...new Set([wacht[mapId], ...boven.map((e) => e.databaseId)].filter(Boolean))]
	const r = await api.syncMap(mapId, bekend.length ? bekend : GEEN_IDS, { sortOrder: 'newest', pogingen: 0, mailPlusPoll: poll || undefined })
	zagSync(mapId, r.stats)
	if (r.stats && staat.mappen[mapId]) {
		staat.mappen[mapId].unread = r.stats.unread
	}
	const gevonden = bekend.length ? [...(r.newMessages || []), ...boven.filter((e) => !(r.vanishedMessages || []).includes(e.databaseId))] : await api.berichten(mapId, { limit: 5, view: 'singleton', pogingen: 0 })
	const nieuw = gevonden.filter((e) => e.databaseId !== wacht[mapId] && e.dateInt > wachtDatum[mapId])
	if (nieuw.length) {
		zetWacht(mapId, nieuw)
	}
	return nieuw
}

/**
 * Werk de zichtbare lijst per bron bij, ook als een andere mailserver traag is.
 *
 * @param {number} mapId mapnummer
 * @param {object} b bron van de lijst
 * @param {number} versie lijstversie
 * @param {boolean} leert eerste synchronisatie, zonder meldingen
 * @param {boolean} [poll] allow reuse of a recent server sync
 * @return {Promise<object[]>} te melden mail
 */
async function verversInLijst(mapId, b, versie, leert, poll = false) {
	try {
		const uit = await verversBron(mapId, b, versie, poll)
		if (versie !== lijstVersie || bronnen[mapId] !== b) {
			return []
		}
		voegSamen()
		verhuisRijen(uit.vervangen)
		if (b.herlezen) {
			await herleesPostvak(mapId, b, versie)
			if (versie !== lijstVersie || bronnen[mapId] !== b) {
				return []
			}
			voegSamen()
		}
		if (staat.open.envelop) {
			const vers = staat.lijst.items.find((e) => e.databaseId === staat.open.id)
			if (vers) {
				staat.open.envelop = vers
			}
		}
		b.geleerdVoor = versie
		if (!leert && rolVan(staat.mappen[mapId] || {}) === 'inbox' && uit.nieuw.length) {
			zetWacht(mapId, uit.nieuw)
			return uit.nieuw
		}
		return []
	} catch (e) {
		if (versie === lijstVersie && b.postvak && e?.response?.status === 409) {
			planPostvakControle(mapId, b, versie, leert)
			return []
		}
		throw e
	} finally {
		if (versie === lijstVersie && b.voorlopig && !b.opnieuw) {
			b.voorlopig = false
			staat.lijst.mislukt = staat.lijst.mislukt.filter((x) => x.mapId !== mapId)
		}
	}
}

/**
 * @param {object[]} nieuw nieuwe berichten uit de bijgewerkte postvakken
 */
function meldNieuweMail(nieuw) {
	const ongelezen = nieuw.filter((e) => !e.flags?.seen)
	if (ongelezen.length && eersteVerversingKlaar) {
		nieuwLuisteraars.forEach((f) => f(ongelezen))
	}
}

/**
 * Vraag Mail om de bronmappen te synchroniseren en verwerk nieuwe, gewijzigde en verdwenen berichten.
 *
 * @param {object} [opties] bereik en meldingen
 * @param {boolean} [opties.stil] foutmelding onderdrukken
 * @param {boolean} [opties.postvakken] ook alle postvakken bijwerken
 * @param {boolean} [opties.inboxPoll] de open gewone map heeft een eigen timer
 * @param {number} [opties.naOpslag] alleen deze map verversen nadat Mail de opslag bevestigde
 */
export async function ververs({ stil = false, postvakken = false, inboxPoll = false, naOpslag } = {}) {
	const versie = lijstVersie
	try {
		// Zoeken in alle mappen: niet elke map laten synchroniseren, dat duurt te lang
		// Tijdens zoeken geen enkele bron synchroniseren (Z2); de Postvakken IN volgen via `extra`
		const inLijst = zoektNu() || (inboxPoll && !isPostvakWeergave()) ? [] : Object.keys(bronnen).map(Number).filter((id) => !naOpslag || id === naOpslag)
		const extra = postvakken ? postvakkenIn().map((m) => m.databaseId).filter((id) => !inLijst.includes(id)) : []
		const nieuwTotaal = []
		const resultaten = await Promise.allSettled([...inLijst, ...extra].map(async (mapId) => {
			const b = inLijst.includes(mapId) ? bronnen[mapId] : null
			if (verversBezig.get(mapId) === versie) {
				// Bij snel openen van Concepten kan het lopende antwoord van vóór de opslag zijn.
				// Voeg meerdere bevestigingen samen tot één extra controle van diezelfde lijst.
				if (b && naOpslag === mapId) {
					b.naOpslag = true
				}
				return
			}
			if (b?.voorlopig || b?.bezig || b?.fout) {
				return
			}
			verversBezig.set(mapId, versie)
			try {
				// De eerste sync per zichtbare bron leert alleen wat er al was.
				const poll = stil && !naOpslag
				const nieuw = b ? await verversInLijst(mapId, b, versie, b.geleerdVoor !== versie, poll) : await verversPostvak(mapId, poll)
				nieuwTotaal.push(...nieuw)
			} catch (e) {
				// Een verborgen inbox die elders synchroniseert volgt bij de volgende ronde.
				if (b || e?.response?.status !== 409) {
					throw e
				}
			} finally {
				if (verversBezig.get(mapId) === versie) {
					verversBezig.delete(mapId)
					if (b?.naOpslag && versie === lijstVersie && bronnen[mapId] === b) {
						b.naOpslag = false
						ververs({ stil: true, naOpslag: mapId })
					}
				}
			}
		}))
		meldNieuweMail(nieuwTotaal)
		if (postvakken && !zoektNu() && coordinator?.active()) {
			await verversFavorieten([...inLijst, ...extra, staat.weergave.mapId], inboxPoll)
		}
		const fout = resultaten.find((r) => r.status === 'rejected' && !api.isAfgebroken(r.reason))
		if (fout && versie === lijstVersie) {
			throw fout.reason
		}
	} catch (e) {
		if (!stil) {
			meldFout(t('Verversen is mislukt: {fout}', { fout: api.foutTekst(e) }))
		}
		return false
	} finally {
		if (versie === lijstVersie) {
			eersteVerversingKlaar = true
		}
	}
}

/** Luisteraars voor nieuwe mail in een gewone map (bijv. door een regel; OR4). */
const mapNieuwLuisteraars = []
export const bijNieuwInMap = (f) => mapNieuwLuisteraars.push(f)
const meldInMap = (gestegen) => gestegen.length && mapNieuwLuisteraars.forEach((f) => f(gestegen))
let tellersTijd = 0
let tellersGeleerd = false
let tellersBezig = false

/**
 * Werk de ongelezen-tellers van de hele mappenboom bij, met één verzoek per account (LI1, OR4). Mail doet
 * dan STATUS op Postvak IN, op de mappen die op de achtergrond gesynchroniseerd worden (favorieten,
 * doelmappen van regels) en op een paar andere, zodat de rest van de boom geleidelijk meeloopt.
 * Stijgt de teller van een gewone map, dan volgt een melding (niet bij de eerste ronde).
 *
 * @param {object} [opties] oorzaak van de verversing
 * @param {boolean} [opties.handmatig] op verzoek of bij terugkeer naar het tabblad
 */
export async function verversTellers({ handmatig = false } = {}) {
	const nu = Date.now()
	if (tellersBezig || !staat.klaar || nu - tellersTijd < (handmatig ? 60000 : 4 * 60000)) {
		return
	}
	tellersBezig = true
	tellersTijd = nu
	const gestegen = []
	try {
		await Promise.allSettled(staat.accounts.map(async (a) => {
			const r = await api.mappen(a.id, true)
			if (staat.mapFout[a.id]) {
				// De mappen van dit account waren er nog niet: nu helemaal laden (LI11)
				await herlaadMappen(a.id)
				return
			}
			for (const m of r.mailboxes || []) {
				const map = staat.mappen[m.databaseId]
				if (map) {
					gestegen.push(...zetOngelezen(map, m.unread))
					map.syncInBackground = m.syncInBackground
				}
			}
		}))
	} finally {
		tellersBezig = false
		tellersGeleerd = true
	}
	meldInMap(gestegen)
}

/**
 * Zet de ongelezen-teller van een map.
 *
 * @param {object} map map uit staat.mappen (mag ontbreken)
 * @param {number} aantal nieuw aantal ongelezen berichten
 * @return {Array<{map: object, aantal: number}>} gevuld als de teller van een gewone map gestegen is en
 *  daarvoor een melding hoort (niet bij de eerste ronde, niet voor de map die open staat)
 */
function zetOngelezen(map, aantal) {
	if (!map) {
		return []
	}
	const erbij = (aantal || 0) - (map.unread || 0)
	if (erbij) {
		laatsteSync.delete(Number(map.databaseId))
	}
	map.unread = aantal || 0
	const open = staat.weergave.soort === 'map' && staat.weergave.mapId === map.databaseId && !zoektNu()
	// Net zelf berichten hierheen verplaatst: dat is geen nieuwe mail
	const zelf = Date.now() - (api.verplaatstNaar.get(map.databaseId) || 0) < 6 * 60000
	return tellersGeleerd && erbij > 0 && !rolVan(map) && !open && !zelf ? [{ map, aantal: erbij }] : []
}

/**
 * Werk elke minuut de tellers van de favorieten bij die niet al in de lijst of bij de Postvakken IN
 * staan (LI1). Een map die Mail nog niet kent, wordt hiervoor niet helemaal binnengehaald.
 *
 * @param {number[]} alGedaan mappen die deze ronde al gesynchroniseerd zijn
 * @param {boolean} poll deel de ronde met andere vensters
 */
async function verversFavorieten(alGedaan, poll) {
	const ids = staat.vk.favorieten.filter((id) => staat.mappen[id] && rolVan(staat.mappen[id]) !== 'inbox' && !alGedaan.includes(id))
	const gestegen = []
	await beperkt(ids, 2, async (id) => {
		const run = async () => {
			const r = await api.syncMap(id, GEEN_IDS, { geenBeginSync: true })
			if (r.stats) {
				gestegen.push(...zetOngelezen(staat.mappen[id], r.stats.unread))
				zagSync(id, r.stats)
			}
			return Boolean(r.stats)
		}
		try {
			if (poll) {
				await coordinator.request('map-' + id, run)
			} else {
				await run()
			}
		} catch {
			// niet erg: de teller volgt bij de volgende ronde
		}
	})
	meldInMap(gestegen)
}

/**
 * Verzenden/ontvangen (knop en F9): de lijst, alle Postvakken IN en de tellers van de mappenboom.
 */
export function verversAlles() {
	laatsteSync.clear()
	for (const b of Object.values(bronnen)) {
		b.opnieuw?.(true)
	}
	ververs({ postvakken: true }).then((ok) => ok !== false && coordinator?.notify())
	verversTellers({ handmatig: true })
}

/**
 * Kies een andere weergave (map, gecombineerd Postvak IN, Postvak UIT, Opvolgen).
 *
 * @param {object} weergave { soort, mapId }
 * @param {object} [paginas] eenmalige eerste pagina per postvak
 */
export function kies(weergave, paginas) {
	// Een map kiezen beëindigt het zoeken, zoals in een desktop-mailclient (ZO8)
	wisZoek()
	staat.weergave = weergave
	staat.selectie.clear()
	staat.actiefId = null
	staat.ankerId = null
	sluitBericht()
	staat.paneel = 'lijst'
	return laadLijst(false, false, paginas)
}

/**
 * Haal een bericht uit de lijst (na verwijderen of verplaatsen) en geef terug wat erna geselecteerd moet worden.
 *
 * @param {number[]} ids te verwijderen bericht-id's
 * @return {object|null} het volgende bericht in de lijst
 */
export function uitLijst(ids) {
	const weg = new Set(ids)
	if (lijstIsZoekresultaat()) {
		// De bewaarde lijst kan dezelfde mail (of het bijbehorende gesprek) tonen.
		voorZoeken = null
		for (const id of ids) {
			weggehaald.add(id)
			tekstTreffers.delete(id)
		}
		staat.lijst.tekstTreffers = tekstTreffers.size
	}
	const items = staat.lijst.items
	const laatste = Math.max(...ids.map((id) => items.findIndex((e) => e.databaseId === id)))
	const volgende = items.slice(laatste + 1).find((e) => !weg.has(e.databaseId))
		|| [...items.slice(0, Math.max(0, laatste))].reverse().find((e) => !weg.has(e.databaseId)) || null
	for (const b of Object.values(bronnen)) {
		b.items = b.items.filter((e) => !weg.has(e.databaseId))
	}
	staat.lijst.items = items.filter((e) => !weg.has(e.databaseId))
	for (const id of ids) {
		staat.selectie.delete(id)
	}
	return volgende
}

/**
 * Vervang de rij van een gesprek door een ander bericht uit dat gesprek (het bericht van de rij zelf is
 * verwijderd, de rest blijft staan; LI2).
 *
 * @param {number} oudId bericht-id van de rij
 * @param {object} nieuw het bericht dat de plaats overneemt
 */
export function vervangRij(oudId, nieuw) {
	const ruil = (items) => items.filter((e) => e.databaseId !== nieuw.databaseId).map((e) => (e.databaseId === oudId ? nieuw : e))
	for (const b of Object.values(bronnen)) {
		b.items = ruil(b.items)
	}
	staat.lijst.items = ruil(staat.lijst.items)
	if (gezien[nieuw.mailboxId]) {
		gezien[nieuw.mailboxId].add(nieuw.databaseId)
	}
	if (staat.selectie.delete(oudId)) {
		staat.selectie.add(nieuw.databaseId)
	}
}

/**
 * Zet berichten terug in de lijst (als een actie mislukt is).
 *
 * @param {object[]} envelopes de eerder weggehaalde berichten
 */
export function terugInLijst(envelopes) {
	for (const e of envelopes) {
		weggehaald.delete(e.databaseId)
		const b = bronnen[e.mailboxId]
		if (b && !b.items.some((x) => x.databaseId === e.databaseId)) {
			b.items.push(e)
		}
	}
	if (zoektNu() && localMode()) {
		laadLijst(true)
	} else if (['map', 'gecombineerd'].includes(staat.weergave.soort)) {
		voegSamen()
	}
}

// ---------- Het geopende bericht ----------

let openVersie = 0

/** Verlaat het geopende bericht en beëindig het laden van de inhoud. */
export function sluitBericht() {
	openVersie++
	staat.open.laden = false
	staat.open.id = null
	staat.open.envelop = null
	staat.open.draad = []
	staat.open.inhoud = {}
	staat.open.fout = ''
	staat.open.uitgeklapt = new Set()
}

/**
 * Ga van een zoekresultaat naar de map waarin het staat, en open het daar (GE5).
 *
 * @param {object} e bericht
 */
export async function toonInMap(e) {
	if (rolVan(staat.mappen[e.mailboxId] || {}) === 'inbox') {
		staat.tabblad = e.flags.important ? 'prioriteit' : 'overige'
	}
	await kies({ soort: 'map', mapId: e.mailboxId })
	if (staat.weergave.soort !== 'map' || staat.weergave.mapId !== e.mailboxId || staat.open.id) {
		return // intussen iets anders gekozen
	}
	const rij = staat.lijst.items.find((x) => x.databaseId === e.databaseId)
		|| (staat.vk.gesprekken && staat.lijst.items.find((x) => e.threadRootId && x.threadRootId === e.threadRootId)) || null
	if (rij) {
		staat.selectie.add(rij.databaseId)
		staat.actiefId = rij.databaseId
		staat.ankerId = rij.databaseId
	}
	openBericht(e)
	if (staat.smal || staat.vk.leesvenster === 'uit') {
		staat.paneel = 'lezen'
	}
}

/**
 * Open een bericht (en, in gespreksweergave, het hele gesprek) in het leesvenster.
 *
 * @param {object} envelop het bericht uit de lijst
 */
export async function openBericht(envelop) {
	const versie = ++openVersie
	const o = staat.open
	const treffer = zoektNu()
	o.id = envelop.databaseId
	o.envelop = envelop
	o.draad = [envelop]
	o.inhoud = {}
	o.fout = ''
	o.laden = true
	o.uitgeklapt = new Set([envelop.databaseId])
	try {
		if (treffer) {
			// De gekozen treffer gaat voor de gesprekskoppen. Openen van een
			// resultaat mag andere, nog ongelezen berichten niet meelezen.
			await laadInhoud(envelop.databaseId, versie)
			if (versie !== openVersie) {
				return
			}
			o.laden = false
		}
		if (staat.vk.gesprekken && envelop.threadRootId) {
			const draad = await api.draad(envelop.databaseId).catch(() => [envelop])
			if (versie !== openVersie) {
				return
			}
			const prullenbak = (e) => rolVan(staat.mappen[e.mailboxId] || {}) === 'trash'
			const zichtbaar = draad.filter((e) => e.databaseId === envelop.databaseId || prullenbak(e) === prullenbak(envelop))
			// Hetzelfde bericht kan in twee mappen staan (bijv. Verzonden en Postvak IN): één keer tonen
			const gezien = new Set()
			o.draad = zichtbaar
				.sort((a, b) => a.dateInt - b.dateInt)
				.filter((e) => (e.databaseId === envelop.databaseId || !gezien.has(e.messageId)) && gezien.add(e.messageId))
			if (!o.draad.some((e) => e.databaseId === envelop.databaseId)) {
				o.draad.push(envelop)
			}
			if (treffer) {
				return
			}
			for (const e of o.draad) {
				if (!e.flags.seen) {
					o.uitgeklapt.add(e.databaseId)
				}
			}
		}
		if (!treffer) {
			await beperkt([...o.uitgeklapt], MAX_TEGELIJK, (id) => versie === openVersie && laadInhoud(id, versie))
		}
	} finally {
		if (versie === openVersie) {
			o.laden = false
		}
	}
}

/**
 * Haal de inhoud van één bericht op en markeer het als gelezen.
 *
 * @param {number} id bericht-id
 * @param {number} [versie] interne teller, om verouderde antwoorden te negeren
 */
export async function laadInhoud(id, versie = openVersie) {
	const o = staat.open
	if (o.inhoud[id]) {
		return
	}
	try {
		const inhoud = await api.inhoud(id)
		if (versie !== openVersie) {
			return
		}
		o.inhoud[id] = inhoud
		const env = o.draad.find((e) => e.databaseId === id)
		if (env && !env.flags.seen && rolVan(staat.mappen[env.mailboxId] || {}) !== 'drafts') {
			markeerGelezenStil(env)
		}
	} catch (e) {
		if (versie === openVersie) {
			o.inhoud[id] = { fout: api.foutTekst(e) }
		}
	}
}

/**
 * @param {object} env kopregels van het geopende bericht
 */
function markeerGelezenStil(env) {
	env.flags.seen = true
	const inLijst = staat.lijst.items.find((e) => e.databaseId === env.databaseId)
	if (inLijst) {
		inLijst.flags.seen = true
	}
	if (staat.open.draad.some((e) => e.databaseId === env.databaseId) && staat.open.draad.every((e) => e.flags.seen)) {
		// Een gespreksrij kan vet staan door een ander bericht uit het gesprek (LI2)
		const rij = staat.lijst.items.find((e) => e.databaseId === staat.open.id)
		if (rij) {
			rij.flags.seen = true
		}
	}
	const map = staat.mappen[env.mailboxId]
	if (map && map.unread > 0) {
		map.unread--
	}
	api.zetVlaggen(env.databaseId, { seen: true }).catch(() => {})
}

/**
 * @param {number} id berichtnummer
 */
export function klapUit(id) {
	const o = staat.open
	if (o.uitgeklapt.has(id)) {
		o.uitgeklapt.delete(id)
	} else {
		o.uitgeklapt.add(id)
		laadInhoud(id)
	}
}

/**
 * Het ene bericht waarop Beantwoorden/Doorsturen werkt: bij een geopend gesprek het nieuwste bericht.
 *
 * @param {object[]} rijen de gekozen rijen (precies één)
 * @return {object|null}
 */
export function doelBericht(rijen) {
	if (rijen.length !== 1) {
		return null
	}
	const o = staat.open
	return o.envelop && o.id === rijen[0].databaseId && o.draad.length ? o.draad[o.draad.length - 1] : rijen[0]
}

export { meld, meldFout }

/** Coordinate automatic work separately from explicit refresh and draft saves. */
function planSync() {
	const id = staat.weergave.mapId
	if (id && !isPostvakWeergave()) {
		const version = lijstVersie
		coordinator?.watchFolder(id, () => version === lijstVersie && !zoektNu() && ververs({ stil: true }))
	} else {
		coordinator?.request()
	}
}

// A late cache read must not undo newer counters, navigation or pagination.
let counterRead = 0

/**
 * Followers revalidate against the database, without sending mail data over a channel.
 *
 * @param {string} topic completed poll
 */
async function refreshFromCache(topic) {
	const version = lijstVersie
	const signal = lijstAfbreker?.signal
	const active = () => version === lijstVersie && !signal?.aborted && coordinator.active() && !zoektNu()
		&& !staat.lijst.laden && !staat.lijst.vernieuwen && !staat.lijst.meer
	const specific = Number(topic.match(/^(?:map|recover)-(\d+)$/)?.[1])
	if (!active() || (!isPostvakWeergave() && staat.weergave.soort !== 'map') || (specific && !bronnen[specific])) {
		return
	}
	const round = ++counterRead
	const ids = specific ? [specific] : Object.keys(bronnen).map(Number)
	const filter = filterVoor(ids[0])
	const quick = Object.values(staat.snel).some(Boolean)
	const limit = ids.some((id) => bronnen[id].items.length > 30) ? 100 : 30
	const rows = topic !== 'counters' && (topic !== 'sync' || isPostvakWeergave())
	const pending = rows
		? ids.flatMap((id) => {
				const source = bronnen[id]
				if (source.bezig) {
					return []
				}
				source.cacheRead = round
				return [{ id, source, before: source.items, length: source.items.length }]
			})
		: []
	const result = APPS.fastMail && await api.postvak(filter === 'is:pi-important', staat.vk.gesprekken, {
		overige: filter === 'is:pi-other',
		mapId: specific || staat.weergave.mapId || undefined,
		limiet: limit,
		tellers: true,
		signal,
	})
	if (!active()) {
		return
	}
	if (round === counterRead) {
		for (const [id, unread] of Object.entries(result?.tellers || {})) {
			if (Number.isInteger(unread) && unread >= 0) {
				zetOngelezen(staat.mappen[id], unread)
			}
		}
		// Older servers have no database counter route. Read Mail's list
		// after the elected counter refresh, without requesting forceSync.
		if (!result?.tellers && topic === 'counters') {
			await beperkt(staat.accounts, MAX_TEGELIJK, async ({ id }) => {
				const response = await api.mappen(id, false).catch(() => null)
				if (active() && round === counterRead) {
					for (const box of response?.mailboxes || []) {
						const folder = staat.mappen[box.databaseId]
						if (folder?.accountId === id && Number.isInteger(box.unread) && box.unread >= 0) {
							zetOngelezen(folder, box.unread)
						}
					}
				}
			})
		}
	}
	await beperkt(pending, MAX_TEGELIJK, async ({ id, source, before, length }) => {
		const current = () => active() && bronnen[id] === source && source.cacheRead === round
			&& !source.bezig && source.items === before && before.length === length
		if (!current()) {
			return
		}
		const page = result?.perAccount?.[staat.mappen[id]?.accountId]
		const fast = !quick && result?.sortering === staat.sortering && page?.mapId === id && page.limiet === limit
			&& Array.isArray(page.berichten) && Array.isArray(page.syncIds)
		// Shared, delegated, JMAP and filtered views may have no fast page.
		// A cache miss or a busy folder must never start a follower sync.
		const items = fast
			? page.berichten
			: await api.berichten(id, {
					filter: filterVoor(id),
					limit,
					view: weergaveSoort(),
					signal,
					pogingen: 0,
					geenBeginSync: true,
				}).catch(() => null)
		if (!current() || !Array.isArray(items) || (fast && page.bezet)) {
			return
		}
		if (length > limit) {
			// Keep the already loaded tail and pagination cursor. Cut only at a
			// known overlap, so a burst of new mail cannot introduce a gap.
			const anchor = items.at(-1)
			if (!anchor || !before.some((item) => item.databaseId === anchor.databaseId)) {
				return
			}
			const threads = new Set(items.map((item) => item.threadRootId).filter(Boolean))
			const direction = oplopend() ? 1 : -1
			const tail = before.filter((item) => direction * (item.dateInt - anchor.dateInt || item.databaseId - anchor.databaseId) > 0
				&& (weergaveSoort() !== 'threaded' || !threads.has(item.threadRootId)))
			source.items = [...items, ...tail]
		} else {
			source.items = items
			source.cursor = items.at(-1)?.dateInt ?? null
			source.einde = items.length < limit
		}
		source.syncIds = fast ? page.syncIds : undefined
		zieAan(id, items)
		if (source.voorlopig && topic === 'recover-' + id) {
			source.voorlopig = false
			source.herlezen = 0
			staat.lijst.mislukt = staat.lijst.mislukt.filter((x) => Number(x.mapId) !== id)
		}
		voegSamen()
	})
}

/**
 * @param {number} version list generation
 * @param {number} offset next result offset
 */
async function searchPage(version, offset) {
	const signal = lijstAfbreker.signal
	const folders = Object.keys(bronnen).map(Number)
	try {
		const page = await localSearch(staat, folders, zoektInTekst(staat.weergave.mapId), offset, signal)
		if (version !== lijstVersie || signal.aborted) {
			return
		}
		const rows = new Map((offset ? staat.lijst.items : []).map((item) => [item.databaseId, item]))
		for (const item of page.items) {
			if (!weggehaald.has(item.databaseId) && staat.mappen[item.mailboxId]) {
				rows.set(item.databaseId, item)
			}
		}
		Object.assign(staat.smart, { partial: page.partial, bodySearched: Boolean(page.bodySearched), fuzzy: page.fuzzy, chips: page.chips, suggestions: page.suggestions, next: page.next, terms: page.terms || [] })
		staat.lijst.items = [...rows.values()]
		staat.lijst.einde = page.next === null
	} catch (error) {
		if (version === lijstVersie && !signal.aborted) {
			staat.lijst.items = []
			staat.lijst.einde = true
			Object.assign(staat.smart, { partial: true, suggestions: [], chips: [], next: null })
			throw error
		}
	} finally {
		if (version === lijstVersie) {
			Object.assign(staat.lijst, { laden: false, vernieuwen: false, tekstBezig: false })
		}
	}
}
