// SPDX-License-Identifier: AGPL-3.0-or-later
// Acties op berichten en mappen. De lijst wordt direct bijgewerkt; mislukt een verzoek, dan wordt
// de wijziging teruggedraaid en volgt een duidelijke melding.
import * as api from './services/api.js'
import { isoDag, keuzeDatum } from './services/datum.js'
import { vraag, vraagTekst } from './services/dialoog.js'
import { n, t } from './services/l10n.js'
import { verhuisOpvolg, wisOpvolg, zetOpvolg } from './services/opvolg.js'
import { externeRegels, externNaarMap, hernoemInRegels, zetUitInRegels } from './services/sieve.js'
import {
	accountVan,
	beperkt,
	bewaarVoorkeuren,
	GEEN_IDS,
	herlaadMappen,
	kies,
	laadLijst,
	laadMappen,
	lijstIsZoekresultaat,
	mapNaam,
	meld,
	meldFout,
	mijnAdressen,
	openBericht,
	rolVan,
	sluitBericht,
	staat,
	terugInLijst,
	uitLijst,
	vervangRij,
	ververs,
	zetAchtergrondSync,
	zoektNu,
} from './store.js'

export const BELANGRIJK = '$label1'

/** De laatste melding met Ongedaan maken voor verplaatsen, archiveren of verwijderen (GE8). */
let vorigeTerug = null

/** Hooguit zoveel verzoeken tegelijk voor een actie op meer berichten (LI4). */
const TEGELIJK = 4
/** Vanaf zoveel berichten loopt er een melding met de voortgang mee (LI4). */
const VEEL = 50

/** Tekst van de meelopende melding bij een grote selectie. */
const VOORTGANG = {
	verwijderd: (w) => t('{gedaan} van {totaal} berichten verwijderd…', w),
	verplaatst: (w) => t('{gedaan} van {totaal} berichten verplaatst…', w),
	gemarkeerd: (w) => t('{gedaan} van {totaal} berichten gemarkeerd…', w),
}

/**
 * Voer een verzoek uit voor elk bericht, hooguit TEGELIJK naast elkaar; één fout houdt de rest niet tegen.
 *
 * @param {object[]} lijst berichten
 * @param {(e: object) => Promise<unknown>} doe verzoek per bericht
 * @param {string} [soort] sleutel van VOORTGANG voor de melding bij een grote selectie
 * @return {Promise<Array<{status: string, reason: unknown}>>} uitslag per bericht, zoals Promise.allSettled
 */
async function elk(lijst, doe, soort) {
	const uitslag = new Array(lijst.length)
	const tekst = (gedaan) => VOORTGANG[soort]({ gedaan, totaal: lijst.length })
	const melding = soort && lijst.length >= VEEL ? meld(tekst(0), { duur: 0 }) : null
	let gedaan = 0
	await beperkt(lijst.map((_, i) => i), TEGELIJK, async (i) => {
		try {
			await doe(lijst[i])
			uitslag[i] = { status: 'fulfilled' }
		} catch (e) {
			uitslag[i] = { status: 'rejected', reason: e }
		}
		gedaan++
		if (melding) {
			melding.tekst = tekst(gedaan)
		}
	})
	melding?.sluit()
	return uitslag
}

/**
 * De berichten waarop een actie werkt: de selectie, anders het geopende bericht.
 *
 * @return {object[]}
 */
export function doelwitten() {
	if (staat.selectie.size) {
		const gekozen = staat.lijst.items.filter((e) => staat.selectie.has(e.databaseId))
		if (gekozen.length) {
			return gekozen
		}
		// De selectie verwijst naar rijen die er niet meer zijn (bijv. vervangen door een nieuw
		// bericht in het gesprek): dan het geopende of actieve bericht, nooit stil niets doen
	}
	if (staat.open.envelop) {
		return [staat.open.envelop]
	}
	const actief = staat.lijst.items.find((e) => e.databaseId === staat.actiefId)
	return actief ? [actief] : []
}

/**
 * In gespreksweergave staat één rij voor het hele gesprek: geef alle berichten van die gesprekken
 * die in dezelfde map staan (verzonden antwoorden in andere mappen blijven met rust).
 *
 * @param {object[]} envs rijen uit de lijst
 * @return {Promise<object[]>}
 */
async function metGesprek(envs) {
	const uit = new Map()
	for (const e of (await gesprekkenVan(envs)).flat()) {
		uit.set(e.databaseId, e)
	}
	return [...uit.values()]
}

/**
 * Staat een rij in de lijst voor een heel gesprek? Bij Opvolgen en in zoekresultaten is een rij precies één
 * bericht; een actie mag daar dan de rest van het gesprek niet raken (LI2).
 *
 * @return {boolean}
 */
function rijIsGesprek() {
	return Boolean(staat.vk.gesprekken) && staat.weergave.soort !== 'opvolgen' && !zoektNu() && !lijstIsZoekresultaat()
}

/**
 * Zoals metGesprek, maar per rij: de berichten die bij elke rij horen.
 *
 * @param {object[]} envs rijen uit de lijst
 * @return {Promise<object[][]>}
 */
async function gesprekkenVan(envs) {
	if (!rijIsGesprek()) {
		return envs.map((e) => [e])
	}
	const perRijBerichten = envs.map((e) => [e])
	await beperkt(envs.map((_, i) => i), TEGELIJK, async (i) => {
		const e = envs[i]
		if (!e.threadRootId) {
			return
		}
		const draad = staat.open.id === e.databaseId && staat.open.draad.length > 1
			? staat.open.draad
			: await api.draad(e.databaseId).catch(() => [])
		const uit = new Map([[e.databaseId, e]])
		for (const d of draad) {
			if (d.mailboxId === e.mailboxId) {
				uit.set(d.databaseId, d)
			}
		}
		perRijBerichten[i] = [...uit.values()]
	})
	return perRijBerichten
}

/**
 * Voer een verzoek uit voor elk bericht van de rijen (met hun gesprek) en houd per rij bij of het
 * gelukt is. Een rij is mislukt zodra één van haar berichten mislukt is.
 *
 * @param {object[]} rijen rijen uit de lijst
 * @param {(e: object) => Promise<unknown>} doe verzoek per bericht
 * @param {object} [opties] alleenDit: precies deze berichten, zonder de rest van hun gesprek (LI2);
 *  soort: welke voortgang er bij een grote selectie gemeld wordt (LI4)
 * @param {boolean} [opties.alleenDit] zie boven
 * @param {string} [opties.soort] zie boven
 * @return {Promise<{gelukt: object[], mislukt: object[], berichten: object[], fout: unknown}>} gelukte en
 *  mislukte rijen, de gelukte berichten en de eerste fout
 */
async function perRij(rijen, doe, { alleenDit = false, soort } = {}) {
	const perRijBerichten = alleenDit ? rijen.map((e) => [e]) : await gesprekkenVan(rijen)
	const alle = new Map()
	for (const e of perRijBerichten.flat()) {
		alle.set(e.databaseId, e)
	}
	const lijst = [...alle.values()]
	const uitslag = await elk(lijst, doe, soort)
	const fouten = new Map()
	lijst.forEach((e, i) => {
		if (uitslag[i].status === 'rejected') {
			fouten.set(e.databaseId, uitslag[i].reason)
		}
	})
	const isMislukt = (i) => perRijBerichten[i].some((e) => fouten.has(e.databaseId))
	return {
		gelukt: rijen.filter((_, i) => !isMislukt(i)),
		mislukt: rijen.filter((_, i) => isMislukt(i)),
		berichten: lijst.filter((e) => !fouten.has(e.databaseId)),
		fout: fouten.values().next().value,
	}
}

/**
 * Groepeer rijen per account (bijv. een selectie in het gecombineerde Postvak IN).
 *
 * @param {object[]} rijen rijen uit de lijst
 * @return {Array<{account: object|null, rijen: object[]}>}
 */
function perAccount(rijen) {
	const groepen = new Map()
	for (const e of rijen) {
		const account = accountVan(e.mailboxId)
		const sleutel = account?.id ?? null
		if (!groepen.has(sleutel)) {
			groepen.set(sleutel, { account, rijen: [] })
		}
		groepen.get(sleutel).rijen.push(e)
	}
	return [...groepen.values()]
}

let tellerTimer = null
/**
 * @param {number[]} [mapIds] mappen waarvan de tellers kunnen zijn veranderd
 */
function werkTellersBij(mapIds = []) {
	clearTimeout(tellerTimer)
	tellerTimer = setTimeout(async () => {
		await Promise.all(mapIds.filter((id) => staat.mappen[id]).map((id) => api.syncMap(id, GEEN_IDS).then((r) => {
			if (r.stats && staat.mappen[id]) {
				staat.mappen[id].unread = r.stats.unread
			}
		}).catch(() => {})))
		ververs({ stil: true })
	}, 700)
}

/**
 * @param {object[]} rijen geselecteerde berichten
 * @param {object|null} volgende eerstvolgende rij in de lijst
 */
function naWeghalen(rijen, volgende) {
	const openWeg = rijen.some((e) => e.databaseId === staat.open.id)
	if (openWeg || staat.selectie.size === 0) {
		if (volgende && openWeg && !staat.smal && staat.vk.leesvenster !== 'uit') {
			staat.actiefId = volgende.databaseId
			staat.ankerId = volgende.databaseId
			openBericht(volgende)
		} else {
			if (openWeg) {
				sluitBericht()
				if (staat.smal) {
					staat.paneel = 'lijst'
				}
			}
			staat.actiefId = volgende ? volgende.databaseId : null
		}
	}
}

/**
 * Melding na verwijderen/verplaatsen met "Ongedaan maken" (UX-04). Telt alle berichten, dus ook de
 * rest van een gesprek in gespreksweergave.
 *
 * @param {object[]} rijen rijen uit de lijst
 * @param {object[]} berichten gelukte berichten (met gesprek)
 * @param {(e: object) => number|null} doelVan map waarin elk bericht nu staat
 * @param {string} soort 'verwijderd' | 'gearchiveerd' | 'verplaatst'
 * @param {string} [gedaan] eigen tekst (verplaatsen)
 * @param {boolean} [alleenDit] één bericht uit een gesprek (LI2)
 */
function meldMetTerug(rijen, berichten, doelVan, soort, gedaan, alleenDit = false) {
	const aantal = berichten.length || rijen.length
	const gesprek = aantal > rijen.length
	let tekst
	if (soort === 'verwijderd') {
		tekst = gesprek ? n('Gesprek verwijderd (%n bericht)', 'Gesprek verwijderd (%n berichten)', aantal) : n('Bericht verwijderd', '%n berichten verwijderd', aantal)
	} else if (soort === 'gearchiveerd') {
		tekst = gesprek ? n('Gesprek gearchiveerd (%n bericht)', 'Gesprek gearchiveerd (%n berichten)', aantal) : n('Bericht gearchiveerd', '%n berichten gearchiveerd', aantal)
	} else {
		tekst = gedaan
	}
	// Eén ongedaan-melding tegelijk: een oudere klopt niet meer als hetzelfde bericht opnieuw verplaatst is (GE8)
	vorigeTerug?.sluit()
	vorigeTerug = meld(tekst, { soort: 'goed', duur: 10000, actie: { tekst: t('Ongedaan maken'), doe: () => zetTerug(berichten, doelVan, alleenDit) } })
}

/**
 * Zoek verplaatste berichten terug in hun doelmap, op datum en messageId (LI3, GE8). Mail geeft hooguit
 * 100 berichten per verzoek; wat daarna nog ontbreekt, wordt per bericht op zijn eigen datum gezocht.
 *
 * @param {number} doelId map waarin de berichten nu staan
 * @param {object[]} lijst berichten zoals ze vóór het verplaatsen waren
 * @return {Promise<Map<object, object>>} per bericht hetzelfde bericht in de doelmap
 */
async function zoekInDoel(doelId, lijst) {
	const gevonden = new Map()
	const gebruikt = new Set()
	const haal = (van, tot, limit, cursor) => api.berichten(doelId, { filter: `start:${van - 1} end:${tot + 1}`, view: 'singleton', limit, cursor })
		.then((r) => (Array.isArray(r) ? r : [])).catch(() => [])
	const koppel = (daar) => {
		// Staat hetzelfde bericht er vaker (een eerder verwijderde kopie), dan is het nieuwste id van deze actie
		const nieuwsteEerst = [...daar].sort((a, b) => b.databaseId - a.databaseId)
		for (const e of lijst) {
			const nu = gevonden.has(e) ? null : nieuwsteEerst.find((x) => x.messageId === e.messageId && !gebruikt.has(x.databaseId))
			if (nu) {
				gevonden.set(e, nu)
				gebruikt.add(nu.databaseId)
			}
		}
	}
	const data = lijst.map((e) => e.dateInt)
	const van = Math.min(...data)
	const tot = Math.max(...data)
	const limit = Math.min(100, Math.max(50, lijst.length * 3))
	const maxPaginas = Math.ceil(lijst.length / limit) + 1
	const daar = []
	let cursor
	for (let p = 0; p < maxPaginas; p++) {
		const stuk = await haal(van, tot, limit, cursor)
		daar.push(...stuk)
		if (stuk.length < limit || lijst.every((e) => daar.some((x) => x.messageId === e.messageId))) {
			break
		}
		cursor = stuk[stuk.length - 1].dateInt
	}
	koppel(daar)
	await beperkt(lijst.filter((e) => !gevonden.has(e)), TEGELIJK, async (e) => koppel(await haal(e.dateInt, e.dateInt, 50)))
	return gevonden
}

/**
 * Zet verplaatste berichten terug in hun oorspronkelijke map: zoek ze in de doelmap op messageId
 * (ze hebben daar een nieuw id) en verplaats ze terug naar e.mailboxId.
 *
 * @param {object[]} berichten berichten zoals ze vóór het verplaatsen waren
 * @param {(e: object) => number|null} doelVan map waarin elk bericht nu staat
 * @param {boolean} [alleenDit] één bericht uit een gesprek: toon het weer in het open gesprek (LI2)
 */
async function zetTerug(berichten, doelVan, alleenDit = false) {
	const perDoel = new Map()
	for (const e of berichten) {
		const d = doelVan(e)
		if (d && e.messageId) {
			if (!perDoel.has(d)) {
				perDoel.set(d, [])
			}
			perDoel.get(d).push(e)
		}
	}
	let terug = 0
	let mis = berichten.length - [...perDoel.values()].flat().length
	const mappen = new Set()
	for (const [doelId, lijst] of perDoel) {
		mappen.add(doelId)
		await api.syncMap(doelId, GEEN_IDS).catch(() => {})
		const gevonden = await zoekInDoel(doelId, lijst)
		for (const e of lijst) {
			const nu = gevonden.get(e)
			if (!nu) {
				mis++
				continue
			}
			try {
				await api.verplaats(nu.databaseId, e.mailboxId)
				terug++
				mappen.add(e.mailboxId)
			} catch {
				mis++
			}
		}
	}
	if (mis) {
		meldFout(n('%n bericht kon niet worden teruggezet.', '%n berichten konden niet worden teruggezet.', mis))
	} else if (terug) {
		meld(n('Bericht teruggezet', '%n berichten teruggezet', terug), { soort: 'goed' })
	}
	werkTellersBij([...mappen])
	if (alleenDit && terug) {
		const open = staat.open.envelop
		const zelfde = berichten.some((e) => e.threadRootId && e.threadRootId === open?.threadRootId)
		if (zelfde) {
			openBericht(open)
		}
	}
}

/**
 * Werk lijst en leesvenster bij nadat één bericht uit een gesprek verwijderd is (LI2). De rest van het
 * gesprek blijft staan; was het bericht de rij van het gesprek, dan neemt het nieuwste andere bericht uit
 * dezelfde map die plaats over.
 *
 * @param {object} e het verwijderde bericht
 */
function naVerwijderenVanEen(e) {
	const o = staat.open
	const inGesprek = o.draad.some((x) => x.databaseId === e.databaseId)
	const isRij = o.id === e.databaseId
	const staatInLijst = staat.lijst.items.some((x) => x.databaseId === e.databaseId)
	if (isRij) {
		const rest = rijIsGesprek()
			? o.draad.filter((x) => x.mailboxId === e.mailboxId && x.databaseId !== e.databaseId).sort((a, b) => a.dateInt - b.dateInt)
			: []
		const nieuw = rest[rest.length - 1]
		if (nieuw) {
			vervangRij(e.databaseId, nieuw)
			if (staat.actiefId === e.databaseId) {
				staat.actiefId = nieuw.databaseId
			}
			if (staat.ankerId === e.databaseId) {
				staat.ankerId = nieuw.databaseId
			}
			openBericht(nieuw)
			return
		}
		naWeghalen([e], staatInLijst ? uitLijst([e.databaseId]) : null)
		return
	}
	if (inGesprek) {
		o.draad = o.draad.filter((x) => x.databaseId !== e.databaseId)
		o.uitgeklapt.delete(e.databaseId)
		delete o.inhoud[e.databaseId]
	}
	if (staatInLijst) {
		const volgende = uitLijst([e.databaseId])
		if (staat.actiefId === e.databaseId) {
			staat.actiefId = volgende?.databaseId ?? null
		}
	}
}

/**
 * Verwijder berichten (naar de prullenbak; vanuit de prullenbak definitief).
 *
 * @param {object[]} [rijen] berichten; standaard de selectie
 * @param {object} [opties] alleenDit: precies dit bericht, nooit de rest van het gesprek (LI2)
 * @param {boolean} [opties.alleenDit] zie boven
 */
export async function verwijder(rijen = doelwitten(), { alleenDit = false } = {}) {
	if (!rijen.length) {
		return
	}
	const definitief = rijen.some((e) => rolVan(staat.mappen[e.mailboxId] || {}) === 'trash')
	if (definitief || staat.vk.bevestigVerwijderen) {
		const ok = await vraag({
			titel: definitief ? t('Definitief verwijderen?') : t('Verwijderen?'),
			tekst: definitief
				? n('Dit bericht wordt definitief verwijderd. Dat kan niet ongedaan worden gemaakt.', 'Deze %n berichten worden definitief verwijderd. Dat kan niet ongedaan worden gemaakt.', rijen.length)
				: n('Het bericht gaat naar de prullenbak.', '%n berichten gaan naar de prullenbak.', rijen.length),
			knop: t('Verwijderen'),
			gevaar: true,
		})
		if (!ok) {
			return
		}
	}
	if (!alleenDit) {
		const volgende = uitLijst(rijen.map((e) => e.databaseId))
		naWeghalen(rijen, volgende)
	}
	try {
		const u = await perRij(rijen, (e) => api.verwijder(e.databaseId), { alleenDit, soort: 'verwijderd' })
		for (const e of u.berichten) {
			// Naar de prullenbak: de datum blijft op Message-ID, zodat Ongedaan maken hem terugbrengt
			(definitief ? wisOpvolg : verhuisOpvolg)(staat.vk, e)
		}
		if (u.berichten.length) {
			bewaarVoorkeuren()
		}
		if (alleenDit) {
			u.gelukt.forEach(naVerwijderenVanEen)
		}
		if (u.mislukt.length) {
			if (!alleenDit) {
				terugInLijst(u.mislukt)
			}
			meldDeels(u, rijen.length, t('Verwijderen is mislukt: {fout}', { fout: api.foutTekst(u.fout) }), (aantal, w) => n('{gelukt} van {totaal} berichten verwijderd; %n lukte niet: {fout}', '{gelukt} van {totaal} berichten verwijderd; %n lukten niet: {fout}', aantal, w))
		}
		if (u.gelukt.length) {
			if (definitief) {
				vorigeTerug?.sluit()
				if (!u.mislukt.length) {
					meld(n('Bericht definitief verwijderd', '%n berichten definitief verwijderd', u.berichten.length), { soort: 'goed' })
				}
			} else if (!u.mislukt.length) {
				meldMetTerug(rijen, u.berichten, (e) => accountVan(e.mailboxId)?.trashMailboxId || null, 'verwijderd', undefined, alleenDit)
			}
			werkTellersBij([...new Set(rijen.flatMap((e) => [e.mailboxId, accountVan(e.mailboxId)?.trashMailboxId]))])
		}
	} catch (e) {
		if (!alleenDit) {
			terugInLijst(rijen)
		}
		meldFout(t('Verwijderen is mislukt: {fout}', { fout: api.foutTekst(e) }))
	}
}

/**
 * Melding na een actie die (deels) mislukt is.
 *
 * @param {object} u uitslag van perRij
 * @param {number} totaal aantal rijen
 * @param {string} allesMis tekst als niets gelukt is
 * @param {(aantal: number, waarden: object) => string} deels tekst als een deel gelukt is (met n())
 */
function meldDeels(u, totaal, allesMis, deels) {
	if (!u.gelukt.length) {
		meldFout(allesMis)
		return
	}
	meldFout(deels(u.mislukt.length, { gelukt: u.gelukt.length, totaal, fout: api.foutTekst(u.fout) }))
}

/**
 * Verplaats berichten naar een andere map van hetzelfde account.
 *
 * @param {object[]} rijen berichten
 * @param {number} doelId doelmap
 * @param {string} [gedaan] tekst van de melding
 * @param {object} [opties] gedrag na verplaatsen
 * @param {boolean} [opties.stil] melding achterwege laten
 * @param {boolean} [opties.naWeg] selectie na verplaatsen aanpassen
 */
export async function verplaats(rijen, doelId, gedaan, { stil = false, naWeg = true } = {}) {
	const doel = staat.mappen[doelId]
	rijen = rijen.filter((e) => e.mailboxId !== doelId)
	const leeg = { gelukt: [], mislukt: [], fout: null }
	if (!rijen.length || !doel) {
		return leeg
	}
	if (rijen.some((e) => staat.mappen[e.mailboxId]?.accountId !== doel.accountId)) {
		meldFout(t('Verplaatsen kan alleen binnen hetzelfde account.'))
		return { ...leeg, mislukt: rijen, fout: new Error(t('Verplaatsen kan alleen binnen hetzelfde account.')) }
	}
	const volgende = uitLijst(rijen.map((e) => e.databaseId))
	if (naWeg) {
		naWeghalen(rijen, volgende)
	}
	try {
		const u = await perRij(rijen, (e) => api.verplaats(e.databaseId, doelId), { soort: 'verplaatst' })
		for (const e of u.berichten) {
			verhuisOpvolg(staat.vk, e)
		}
		if (u.berichten.length) {
			bewaarVoorkeuren()
		}
		if (u.mislukt.length) {
			terugInLijst(u.mislukt)
			if (!stil) {
				meldDeels(u, rijen.length, t('Verplaatsen is mislukt: {fout}', { fout: api.foutTekst(u.fout) }), (aantal, w) => n('{gelukt} van {totaal} berichten verplaatst; %n lukte niet: {fout}', '{gelukt} van {totaal} berichten verplaatst; %n lukten niet: {fout}', aantal, w))
			}
		} else if (!stil) {
			const archief = rolVan(doel) === 'archive' || doel.databaseId === accountVan(doelId)?.archiveMailboxId
			meldMetTerug(
				rijen,
				u.berichten,
				() => doelId,
				archief && gedaan ? 'gearchiveerd' : 'verplaatst',
				gedaan || n('Bericht verplaatst naar {map}', '%n berichten verplaatst naar {map}', u.berichten.length || rijen.length, { map: mapNaam(doel) }),
			)
		}
		if (u.gelukt.length) {
			werkTellersBij([...new Set(rijen.map((e) => e.mailboxId)), doelId])
		}
		return u
	} catch (e) {
		terugInLijst(rijen)
		if (!stil) {
			meldFout(t('Verplaatsen is mislukt: {fout}', { fout: api.foutTekst(e) }))
		}
		return { ...leeg, mislukt: rijen, fout: e }
	}
}

/**
 * De bestaande archiefmap van een account, of null.
 *
 * @param {object} account account
 * @return {number|null}
 */
function archiefMapVan(account) {
	if (account?.archiveMailboxId && staat.mappen[account.archiveMailboxId]) {
		return account.archiveMailboxId
	}
	return Object.values(staat.mappen).find((m) => m.accountId === account?.id && rolVan(m) === 'archive')?.databaseId || null
}

/**
 * Maak de map "Archief" in een account en stel hem in als archiefmap.
 *
 * @param {object} account account
 * @return {Promise<number>} id van de nieuwe map
 */
async function maakArchiefMap(account) {
	const nieuw = await api.maakMap(account.id, 'Archief')
	await laadMappen(account.id)
	await api.patchAccount(account.id, { archiveMailboxId: nieuw.databaseId })
	account.archiveMailboxId = nieuw.databaseId
	return nieuw.databaseId
}

/**
 * Archiveer berichten: verplaats ze naar de archiefmap van hun eigen account (een selectie in het
 * gecombineerde Postvak IN kan uit meer accounts komen).
 *
 * @param {object[]} [rijen] berichten; standaard de selectie
 */
export async function archiveer(rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	const groepen = perAccount(rijen).filter((g) => g.account)
	const zonder = groepen.filter((g) => !archiefMapVan(g.account))
	if (zonder.length) {
		const ok = await vraag({
			titel: t('Nog geen archiefmap'),
			tekst: groepen.length === 1
				? t('Dit account heeft nog geen archiefmap. Zal ik de map "Archief" maken en die voortaan gebruiken?')
				: n(
						'Voor {accounts} bestaat nog geen archiefmap. Zal ik daar de map "Archief" maken en die voortaan gebruiken?',
						'Voor %n accounts ({accounts}) bestaat nog geen archiefmap. Zal ik daar de map "Archief" maken en die voortaan gebruiken?',
						zonder.length,
						{ accounts: zonder.map((g) => g.account.emailAddress || g.account.name).join(', ') },
					),
			knop: zonder.length === 1 ? t('Map maken') : t('Mappen maken'),
		})
		if (!ok) {
			return
		}
		for (const g of zonder) {
			try {
				await maakArchiefMap(g.account)
			} catch (e) {
				meldFout(t('De archiefmap maken is mislukt: {fout}', { fout: api.foutTekst(e) }))
				return
			}
		}
	}
	if (groepen.length === 1) {
		await verplaats(groepen[0].rijen, archiefMapVan(groepen[0].account), n('Bericht gearchiveerd', '%n berichten gearchiveerd', rijen.length))
		return
	}
	// Meer accounts: alles in één keer uit de lijst, per account verplaatsen, één melding
	const volgende = uitLijst(rijen.map((e) => e.databaseId))
	naWeghalen(rijen, volgende)
	// Account voor account, zodat er nooit meer dan TEGELIJK verzoeken lopen (LI4)
	const uitslagen = []
	for (const g of groepen) {
		uitslagen.push(await verplaats(g.rijen, archiefMapVan(g.account), '', { stil: true, naWeg: false }))
	}
	const u = {
		berichten: uitslagen.flatMap((x) => x.berichten || []),
		gelukt: uitslagen.flatMap((x) => x.gelukt),
		mislukt: uitslagen.flatMap((x) => x.mislukt),
		fout: uitslagen.find((x) => x.fout)?.fout,
	}
	if (u.mislukt.length) {
		meldDeels(u, rijen.length, t('Archiveren is mislukt: {fout}', { fout: api.foutTekst(u.fout) }), (aantal, w) => n('{gelukt} van {totaal} berichten gearchiveerd; %n lukte niet: {fout}', '{gelukt} van {totaal} berichten gearchiveerd; %n lukten niet: {fout}', aantal, w))
	} else {
		meldMetTerug(rijen, u.berichten, (e) => archiefMapVan(accountVan(e.mailboxId)), 'gearchiveerd')
	}
}

/**
 * Markeer een hele map als gelezen met één verzoek, als de selectie alle rijen van die map is (Ctrl+A en
 * Q; LI4). Alleen zonder zoeken of filter en als de lijst helemaal geladen is, anders zou het ook
 * berichten raken die niet gekozen zijn.
 *
 * @param {object[]} rijen gekozen rijen
 * @return {object|null} de map, of null als het per bericht moet
 */
function heleMap(rijen) {
	const w = staat.weergave
	const alles = w.soort === 'map' && rijen.length > TEGELIJK && rijen.length === staat.lijst.items.length
		&& staat.lijst.einde && !staat.lijst.laden && !staat.lijst.meer && !zoektNu()
		&& !Object.values(staat.snel).some(Boolean) && rijen.every((e) => e.mailboxId === w.mapId)
	return alles ? staat.mappen[w.mapId] || null : null
}

/**
 * @param {object[]} rijen geselecteerde berichten
 * @param {string} vlag naam van de berichtvlag
 * @param {boolean} waarde nieuwe waarde van de vlag
 * @param {boolean} metDraad ook de andere berichten in het gesprek
 */
async function zetVlagOp(rijen, vlag, waarde, metDraad) {
	const map = vlag === 'seen' && waarde && metDraad ? heleMap(rijen) : null
	if (map) {
		await allesGelezen(map)
		return
	}
	const alle = metDraad ? await metGesprek(rijen) : rijen
	const gewijzigd = alle.filter((e) => Boolean(e.flags[vlag]) !== waarde)
	const bij = (e, w) => {
		e.flags[vlag] = w
		for (const x of [staat.lijst.items.find((i) => i.databaseId === e.databaseId), staat.open.draad.find((i) => i.databaseId === e.databaseId)]) {
			if (x) {
				x.flags[vlag] = w
			}
		}
		if (vlag === 'seen' && staat.mappen[e.mailboxId]) {
			staat.mappen[e.mailboxId].unread = Math.max(0, staat.mappen[e.mailboxId].unread + (w ? -1 : 1))
		}
	}
	// De rij zelf direct bijwerken, ook als die al de goede waarde had (gesprek met ongelezen oudere berichten)
	rijen.forEach((e) => {
		const inLijst = staat.lijst.items.find((i) => i.databaseId === e.databaseId)
		if (inLijst && Boolean(inLijst.flags[vlag]) !== waarde && !gewijzigd.includes(e)) {
			inLijst.flags[vlag] = waarde
		}
	})
	gewijzigd.forEach((e) => bij(e, waarde))
	const uitslag = await elk(gewijzigd, (e) => api.zetVlaggen(e.databaseId, { [vlag]: waarde }), 'gemarkeerd')
	const mislukt = gewijzigd.filter((e, i) => uitslag[i].status === 'rejected')
	if (mislukt.length) {
		mislukt.forEach((e) => bij(e, !waarde))
		meldFout(t('Markeren is mislukt: {fout}', { fout: api.foutTekst(uitslag.find((u) => u.status === 'rejected').reason) }))
	}
}

export const markeerGelezen = (gelezen, rijen = doelwitten()) => zetVlagOp(rijen, 'seen', gelezen, true)

/**
 * Markeer precies één bericht uit het geopende gesprek als ongelezen, zonder de rest (LI2). De rij van het
 * gesprek in de lijst wordt ook vet.
 *
 * @param {object} e het bericht
 */
export async function markeerDitOngelezen(e) {
	const was = e.flags.seen
	await zetVlagOp([e], 'seen', false, false)
	const rij = staat.open.draad.some((x) => x.databaseId === e.databaseId)
		? staat.lijst.items.find((x) => x.databaseId === staat.open.id)
		: null
	if (was && !e.flags.seen && rij && rij.threadRootId === e.threadRootId) {
		rij.flags.seen = false
	}
}

/**
 * Zet of wis de vlag; zonder waarde wisselt de vlag om.
 *
 * @param {boolean} [aan] gewenste toestand
 * @param {object[]} [rijen] berichten
 */
export async function zetVlag(aan, rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	const waarde = aan ?? !rijen.every((e) => e.flags.flagged)
	if (!waarde) {
		for (const e of rijen) {
			wisOpvolg(staat.vk, e)
		}
		bewaarVoorkeuren()
	}
	await zetVlagOp(rijen, 'flagged', waarde, false)
}

/**
 * Vlag met opvolgdatum. De vlag zelf staat op de mailserver; de datum bewaart OneSpace Mail bij de eigen
 * voorkeuren (IMAP kent geen opvolgdatum).
 *
 * @param {string} keuze 'vandaag' | 'morgen' | 'volgendeweek' | 'geen' (alleen vlag) | 'klaar' (vlag weg)
 * @param {object[]} [rijen] berichten
 */
export async function zetOpvolgen(keuze, rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	if (keuze === 'klaar') {
		await zetVlag(false, rijen)
		if (staat.weergave.soort === 'opvolgen') {
			uitLijst(rijen.map((e) => e.databaseId))
		}
		return
	}
	for (const e of rijen) {
		if (keuze === 'geen') {
			wisOpvolg(staat.vk, e)
		} else {
			zetOpvolg(staat.vk, e, /^\d{4}-\d\d-\d\d$/.test(keuze) ? keuze : isoDag(keuzeDatum(keuze)))
		}
	}
	bewaarVoorkeuren()
	await zetVlagOp(rijen, 'flagged', true, false)
}

/**
 * @param {object} e bericht
 * @return {object[]} de labels (categorieën) van het bericht
 */
export const labelsVan = (e) => (e?.tags && !Array.isArray(e.tags) ? Object.values(e.tags) : [])

/**
 * Zet of wis een categorie (label van Mail) op berichten.
 *
 * @param {object} label het label ({ imapLabel, displayName, color })
 * @param {boolean} [aan] gewenste toestand; zonder waarde wisselt het label om
 * @param {object[]} [rijen] berichten
 */
export async function zetCategorie(label, aan, rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	const heeft = (e) => labelsVan(e).some((l) => l.imapLabel === label.imapLabel)
	const waarde = aan ?? !rijen.every(heeft)
	const bij = (e, w) => {
		for (const x of [e, staat.lijst.items.find((i) => i.databaseId === e.databaseId), staat.open.draad.find((i) => i.databaseId === e.databaseId)]) {
			if (!x) {
				continue
			}
			const tags = Array.isArray(x.tags) || !x.tags ? {} : { ...x.tags }
			if (w) {
				tags[label.imapLabel] = label
			} else {
				delete tags[label.imapLabel]
			}
			x.tags = tags
			if (label.imapLabel === BELANGRIJK) {
				x.flags.important = w
			}
		}
	}
	const gewijzigd = rijen.filter((e) => heeft(e) !== waarde)
	gewijzigd.forEach((e) => bij(e, waarde))
	const uitslag = await elk(gewijzigd, (e) => (waarde ? api.zetLabel(e.databaseId, label.imapLabel) : api.wisLabel(e.databaseId, label.imapLabel)), 'gemarkeerd')
	const mislukt = gewijzigd.filter((e, i) => uitslag[i].status === 'rejected')
	if (mislukt.length) {
		mislukt.forEach((e) => bij(e, !waarde))
		meldFout(t('De categorie aanpassen is mislukt: {fout}', { fout: api.foutTekst(uitslag.find((u) => u.status === 'rejected').reason) }))
	}
}

/** Bepaal het label voor prioriteit, ook voordat Mail het heeft aangemaakt. */
export function labelBelangrijk() {
	return staat.labels.find((l) => l.imapLabel === BELANGRIJK)
		|| { imapLabel: BELANGRIJK, displayName: t('Belangrijk'), color: '#FF7A66' }
}

/**
 * Markeer als belangrijk (Prioriteit) of juist niet (Overige).
 *
 * @param {boolean} aan belangrijk of niet
 * @param {object[]} [rijen] berichten
 * @param {boolean} [stil] zonder melding
 */
export async function zetBelangrijk(aan, rijen = doelwitten(), stil = false) {
	await zetCategorie(labelBelangrijk(), aan, rijen)
	if (staat.vk.prioriteit && ['prioriteit', 'overige'].includes(staat.tabblad) && (staat.tabblad === 'prioriteit') !== aan
		&& ['map', 'gecombineerd'].includes(staat.weergave.soort)) {
		// Het bericht hoort nu op het andere tabblad
		const volgende = uitLijst(rijen.map((e) => e.databaseId))
		naWeghalen(rijen, volgende)
		if (stil) {
			return
		}
		meld(aan ? t('Verplaatst naar Prioriteit') : t('Verplaatst naar Overige'), { soort: 'goed' })
	}
}

/**
 * Het afzenderadres waarvoor "Altijd Prioriteit/Overige" kan: één afzender, niet jezelf.
 *
 * @param {object[]} rijen berichten
 * @return {string} adres, of leeg
 */
export function vasteAfzender(rijen) {
	const adressen = new Set(rijen.map((e) => (e.from?.[0]?.email || '').toLowerCase()))
	const [adres] = adressen
	return adressen.size === 1 && adres && !mijnAdressen().includes(adres) ? adres : ''
}

/**
 * Zet mail van deze afzender voortaan altijd in Prioriteit of juist in Overige, en de gekozen berichten nu al.
 *
 * @param {boolean} prioriteit Prioriteit (true) of Overige (false)
 * @param {object[]} [rijen] berichten van één afzender
 */
export async function altijdVanAfzender(prioriteit, rijen = doelwitten()) {
	const email = vasteAfzender(rijen)
	if (!email) {
		return
	}
	const belangrijk = rijen.map((e) => [e, Boolean(e.flags.important)])
	let vorigePrioriteit
	try {
		const resultaat = await api.filterAfzender(email, prioriteit ? 'prioriteit' : 'overige')
		vorigePrioriteit = resultaat.vorigePrioriteit
	} catch (e) {
		meldFout(t('De keuze voor deze afzender bewaren is mislukt: {fout}', { fout: api.foutTekst(e) }))
		return
	}
	await zetBelangrijk(prioriteit, rijen, true)
	meld(prioriteit ? t('Mail van {afzender} komt voortaan in Prioriteit', { afzender: email }) : t('Mail van {afzender} komt voortaan in Overige', { afzender: email }), {
		soort: 'goed',
		duur: 10000,
		actie: {
			tekst: t('Ongedaan maken'),
			doe: async () => {
				try {
					await api.filterAfzender(email, vorigePrioriteit)
				} catch (e) {
					meldFout(t('De keuze voor deze afzender bewaren is mislukt: {fout}', { fout: api.foutTekst(e) }))
					return
				}
				for (const [e, aan] of belangrijk) {
					await zetCategorie(labelBelangrijk(), aan, [e])
				}
				await laadLijst()
			},
		},
	})
}

/**
 * Later herinneren: Mail verplaatst het bericht tijdelijk en zet het op het gekozen moment terug.
 *
 * @param {Date} wanneer moment waarop het bericht terugkomt
 * @param {object[]} [rijen] berichten
 */
export async function herinnerLater(wanneer, rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	// Elk bericht gaat naar de map Later herinneren van zijn eigen account
	const groepen = perAccount(rijen).filter((g) => g.account)
	const mapFouten = []
	await Promise.all(groepen.map(async (g) => {
		try {
			g.doelId = await snoozeMapVan(g.account)
		} catch (e) {
			mapFouten.push(e)
		}
	}))
	const klaar = groepen.filter((g) => g.doelId)
	const zonderMap = rijen.filter((e) => !klaar.some((g) => g.rijen.includes(e)))
	const doen = klaar.flatMap((g) => g.rijen.map((e) => ({ e, doelId: g.doelId })))
	const tijd = Math.floor(wanneer.getTime() / 1000)
	if (doen.length) {
		const volgende = uitLijst(doen.map((x) => x.e.databaseId))
		naWeghalen(doen.map((x) => x.e), volgende)
	}
	const uitslag = await Promise.allSettled(doen.map(({ e, doelId }) => (staat.vk.gesprekken && e.threadRootId
		? api.sluimerDraad(e.databaseId, tijd, doelId)
		: api.sluimer(e.databaseId, tijd, doelId))))
	const mislukt = doen.filter((_, i) => uitslag[i].status === 'rejected').map((x) => x.e)
	terugInLijst(mislukt)
	const u = {
		gelukt: doen.filter((_, i) => uitslag[i].status === 'fulfilled').map((x) => x.e),
		mislukt: [...zonderMap, ...mislukt],
		fout: uitslag.find((x) => x.status === 'rejected')?.reason || mapFouten[0],
	}
	if (u.mislukt.length) {
		meldDeels(u, rijen.length, t('Later herinneren is mislukt: {fout}', { fout: api.foutTekst(u.fout) }), (aantal, w) => n('{gelukt} van {totaal} berichten uitgesteld; %n lukte niet: {fout}', '{gelukt} van {totaal} berichten uitgesteld; %n lukten niet: {fout}', aantal, w))
	} else {
		meld(t('Je krijgt het bericht terug op {moment}', { moment: wanneer.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }), { soort: 'goed' })
	}
	if (u.gelukt.length) {
		werkTellersBij([...new Set([...u.gelukt.map((e) => e.mailboxId), ...klaar.map((g) => g.doelId)])])
	}
}

/**
 * De map Later herinneren van een account; bestaat hij nog niet, dan wordt hij gemaakt.
 *
 * @param {object} account account
 * @return {Promise<number>} id van de map
 */
async function snoozeMapVan(account) {
	if (account.snoozeMailboxId && staat.mappen[account.snoozeMailboxId]) {
		return account.snoozeMailboxId
	}
	let doelId = Object.values(staat.mappen).find((m) => m.accountId === account.id && m.name === 'Snoozed')?.databaseId
	if (!doelId) {
		doelId = (await api.maakMap(account.id, 'Snoozed')).databaseId
		await laadMappen(account.id)
		// Nieuwe map meteen in de cache van Mail zetten, anders geeft openen een 400 "not cached"
		await api.syncMap(doelId, [-1]).catch(() => {})
	}
	await api.patchAccount(account.id, { snoozeMailboxId: doelId })
	account.snoozeMailboxId = doelId
	return doelId
}

/**
 * Haal uitgestelde berichten nu al terug naar Postvak IN.
 *
 * @param {object[]} [rijen] berichten in de map Later herinneren
 */
export async function ontwaak(rijen = doelwitten()) {
	if (!rijen.length) {
		return
	}
	const volgende = uitLijst(rijen.map((e) => e.databaseId))
	naWeghalen(rijen, volgende)
	try {
		await Promise.all(rijen.map((e) => api.ontwaak(e.databaseId)))
		meld(n('Bericht teruggezet in Postvak IN', '%n berichten teruggezet in Postvak IN', rijen.length), { soort: 'goed' })
		const account = accountVan(rijen[0].mailboxId)
		werkTellersBij([...new Set(rijen.map((e) => e.mailboxId)), account?.inboxMailboxId].filter(Boolean))
	} catch (e) {
		terugInLijst(rijen)
		meldFout(t('Terugzetten is mislukt: {fout}', { fout: api.foutTekst(e) }))
	}
}

// ---------- Mappen ----------

/**
 * @param {number} mapId mapnummer
 */
export function wisselFavoriet(mapId) {
	const f = staat.vk.favorieten
	const i = f.indexOf(mapId)
	if (i >= 0) {
		f.splice(i, 1)
	} else {
		f.push(mapId)
		// Mail houdt de teller van een favoriet dan ook bij als de map dicht is (LI1)
		zetAchtergrondSync(mapId)
	}
	bewaarVoorkeuren()
}

/**
 * @param {number} accountId account
 * @param {string} naam volledige mapnaam
 * @return {object|undefined} de map met die naam
 */
function mapOpNaam(accountId, naam) {
	return Object.values(staat.mappen).find((m) => m.accountId === accountId && m.name === naam)
}

/**
 * @param {number} accountId account
 * @param {object|null} ouder bovenliggende map, of null voor het hoogste niveau
 * @param {string} [vasteNaam] naam van de map; zonder naam wordt ernaar gevraagd (GE11)
 * @return {Promise<object|null>} de nieuwe map, of null als hij niet gemaakt is
 */
export async function nieuweMap(accountId, ouder = null, vasteNaam = '') {
	const naam = vasteNaam || await vraagTekst({ titel: ouder ? t('Nieuwe map in {map}', { map: mapNaam(ouder) }) : t('Nieuwe map'), label: t('Naam van de map'), waarde: '', knop: t('Maken') })
	if (!naam) {
		return null
	}
	if (ouder && naam.includes(ouder.scheiding)) {
		meldFout(t('Een mapnaam mag het teken "{teken}" niet bevatten.', { teken: ouder.scheiding }))
		return null
	}
	const volledig = ouder ? ouder.name + ouder.scheiding + naam : naam
	try {
		const gemaakt = await api.maakMap(accountId, volledig)
		await laadMappen(accountId)
		meld(t('Map "{naam}" gemaakt', { naam }), { soort: 'goed' })
		return staat.mappen[gemaakt?.databaseId] || mapOpNaam(accountId, volledig) || null
	} catch (e) {
		meldFout(t('De map maken is mislukt: {fout}', { fout: api.foutTekst(e) }))
		return null
	}
}

/**
 * Pas na het hernoemen of verwijderen van een map de regels aan die erheen verplaatsen, na een vraag
 * (LI6, OR6). Regels die buiten de app gemaakt zijn worden alleen gemeld, nooit gewijzigd. Is de
 * mailserver voor regels niet bereikbaar, dan gaat het stil verder.
 *
 * @param {object|null} account account van de map
 * @param {string} oud oude volledige naam
 * @param {string|null} nieuw nieuwe volledige naam, of null als de map verwijderd is
 * @param {string} scheiding scheidingsteken van de mailserver
 * @return {Promise<number>} aantal aangepaste regels
 */
async function werkRegelsBij(account, oud, nieuw, scheiding) {
	if (!account?.sieveEnabled) {
		return 0
	}
	// Vers lezen: elke keer vlak voor het gebruik, zodat een wijziging van elders niet wordt overschreven
	const lees = async () => {
		const [lijst, actief] = await Promise.all([api.regels(account.id), api.sieveActief(account.id)])
		if (!Array.isArray(lijst)) {
			throw new Error('geen regels')
		}
		return {
			...(nieuw === null ? zetUitInRegels(lijst, oud, scheiding) : hernoemInRegels(lijst, oud, nieuw, scheiding)),
			extern: externNaarMap(actief?.script, oud, scheiding),
			kapot: externeRegels(actief?.script).kapot,
		}
	}
	const namen = (lijst) => lijst.map((x) => x || t('(naamloze regel)')).join(', ')
	let u
	try {
		u = await lees()
	} catch {
		return 0
	}
	let aantal = 0
	if (u.geraakt.length) {
		const ok = await vraag({
			titel: nieuw === null ? t('Regels uitzetten?') : t('Regels aanpassen?'),
			tekst: nieuw === null
				? n('De regel {namen} verplaatst mail naar de map die je hebt verwijderd. Regel uitzetten?', 'De regels {namen} verplaatsen mail naar de map die je hebt verwijderd. Regels uitzetten?', u.geraakt.length, { namen: namen(u.geraakt) })
				: n('De regel {namen} verplaatst mail naar deze map. Regel aanpassen naar de nieuwe naam?', 'De regels {namen} verplaatsen mail naar deze map. Regels aanpassen naar de nieuwe naam?', u.geraakt.length, { namen: namen(u.geraakt) }),
			knop: nieuw === null ? t('Uitzetten') : t('Aanpassen'),
			nee: nieuw === null ? t('Aan laten staan') : t('Niet aanpassen'),
		})
		if (ok) {
			try {
				u = await lees()
				if (u.kapot) {
					throw new Error(t('het script op de mailserver is beschadigd'))
				}
				await api.bewaarRegels(account.id, u.regels)
				aantal = u.geraakt.length
			} catch (e) {
				meldFout(t('De regels aanpassen is mislukt. Deze regels wijzen nog naar de oude map: {namen} ({fout})', { namen: namen(u.geraakt), fout: api.foutTekst(e) }))
			}
		}
	}
	if (u.extern.length) {
		meld(t('Let op: deze regels, gemaakt buiten OneSpace Mail, verplaatsen nog mail naar de oude map: {namen}. Pas ze aan in de webmail van je mailprovider.', { namen: namen(u.extern) }), { duur: 15000 })
	}
	return aantal
}

/**
 * Een hernoemde map krijgt van Mail een nieuw id: laat favorieten, ingeklapte mappen en synchroniseren op
 * de achtergrond meeverhuizen (LI6).
 *
 * @param {Array<{oudId: number, nieuwId: number, sync: boolean}>} paren oude en nieuwe id's
 */
function verhuisMapIds(paren) {
	let gewijzigd = false
	const vervang = (lijst, oud, nieuw) => {
		const i = lijst.indexOf(oud)
		if (i >= 0) {
			lijst.splice(i, 1, ...(lijst.includes(nieuw) ? [] : [nieuw]))
			gewijzigd = true
		}
	}
	for (const { oudId, nieuwId, sync } of paren) {
		if (oudId !== nieuwId) {
			vervang(staat.vk.favorieten, oudId, nieuwId)
			vervang(staat.vk.ingeklapt, 'm' + oudId, 'm' + nieuwId)
		}
		if (sync) {
			zetAchtergrondSync(nieuwId)
		}
	}
	if (gewijzigd) {
		bewaarVoorkeuren()
	}
}

/**
 * @param {object} map gekozen mailmap
 */
export async function hernoemMap(map) {
	const naam = await vraagTekst({ titel: t('Map hernoemen'), label: t('Nieuwe naam'), waarde: map.kort, knop: t('Hernoemen') })
	if (!naam || naam === map.kort) {
		return
	}
	if (naam.includes(map.scheiding)) {
		meldFout(t('Een mapnaam mag het teken "{teken}" niet bevatten.', { teken: map.scheiding }))
		return
	}
	const delen = map.name.split(map.scheiding)
	delen[delen.length - 1] = naam
	const oud = map.name
	const nieuw = delen.join(map.scheiding)
	// De map en alle submappen krijgen een nieuw id (LI6)
	const betrokken = Object.values(staat.mappen)
		.filter((m) => m.accountId === map.accountId && (m.name === oud || m.name.startsWith(oud + map.scheiding)))
		.map((m) => ({ oudId: m.databaseId, naar: nieuw + m.name.slice(oud.length), sync: Boolean(m.syncInBackground) }))
	const openId = staat.weergave.soort === 'map' ? staat.weergave.mapId : null
	try {
		await api.hernoemMap(map.databaseId, nieuw)
		await laadMappen(map.accountId)
	} catch (e) {
		// Ook na een fout kan de map op de mailserver al hernoemd zijn
		await herlaadMappen(map.accountId)
		if (!mapOpNaam(map.accountId, nieuw)) {
			meldFout(t('Hernoemen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			return
		}
	}
	const paren = betrokken
		.map((b) => ({ ...b, nieuwId: mapOpNaam(map.accountId, b.naar)?.databaseId }))
		.filter((b) => b.nieuwId)
	verhuisMapIds(paren)
	const geopend = paren.find((b) => b.oudId === openId)
	if (geopend && geopend.nieuwId !== openId && staat.weergave.mapId === openId) {
		kies({ soort: 'map', mapId: geopend.nieuwId })
	}
	const aantal = await werkRegelsBij(staat.accounts.find((a) => a.id === map.accountId), oud, nieuw, map.scheiding)
	meld(aantal ? n('Map hernoemd; %n regel bijgewerkt', 'Map hernoemd; %n regels bijgewerkt', aantal) : t('Map hernoemd naar "{naam}"', { naam }), { soort: 'goed' })
}

/**
 * @param {object} map gekozen mailmap
 */
export async function verwijderMap(map) {
	const ok = await vraag({
		titel: t('Map "{naam}" verwijderen?', { naam: mapNaam(map) }),
		tekst: t('De map en alle berichten en submappen erin worden definitief verwijderd. Dat kan niet ongedaan worden gemaakt.'),
		knop: t('Map verwijderen'),
		gevaar: true,
	})
	if (!ok) {
		return
	}
	try {
		// Mail verwijdert alleen de map zelf: eerst de submappen, de diepste eerst
		const onder = Object.values(staat.mappen)
			.filter((m) => m.accountId === map.accountId && m.name.startsWith(map.name + map.scheiding))
			.sort((a, b) => b.name.length - a.name.length)
		for (const m of [...onder, map]) {
			await api.verwijderMap(m.databaseId)
			const i = staat.vk.favorieten.indexOf(m.databaseId)
			if (i >= 0) {
				staat.vk.favorieten.splice(i, 1)
				bewaarVoorkeuren()
			}
		}
		await laadMappen(map.accountId)
		if (staat.weergave.soort === 'map' && !staat.mappen[staat.weergave.mapId]) {
			const postvak = Object.values(staat.mappen).find((m) => m.accountId === map.accountId && rolVan(m) === 'inbox')
			kies(postvak ? { soort: 'map', mapId: postvak.databaseId } : { soort: 'gecombineerd', mapId: null })
		}
		meld(t('Map verwijderd'), { soort: 'goed' })
	} catch (e) {
		meldFout(t('De map verwijderen is mislukt: {fout}', { fout: api.foutTekst(e) }))
		return
	}
	const uitgezet = await werkRegelsBij(staat.accounts.find((a) => a.id === map.accountId), map.name, null, map.scheiding)
	if (uitgezet) {
		meld(n('%n regel uitgezet', '%n regels uitgezet', uitgezet), { soort: 'goed' })
	}
}

/**
 * Maak Prullenbak of Ongewenst leeg, altijd na een vraag met het aantal en de mapnaam (LI8). Mail verwijdert
 * definitief als dit de prullenbak van het account is, of als het account geen prullenbak heeft; anders
 * gaan de berichten naar de prullenbak. De vraag zegt precies wat er gebeurt.
 *
 * @param {object} map map met rol trash of junk
 */
export async function leegMap(map) {
	const account = staat.accounts.find((a) => a.id === map.accountId)
	const rol = rolVan(map)
	if (!account || !['trash', 'junk'].includes(rol)) {
		return
	}
	const naam = mapNaam(map) + (staat.accounts.length > 1 ? ` (${account.emailAddress || account.name})` : '')
	let aantal
	try {
		aantal = (await api.syncMap(map.databaseId, GEEN_IDS)).stats?.total
		if (aantal === undefined) {
			// Een grote map die Mail nog aan het binnenhalen is: tel op de mailserver, niet in de (oude) cache
			await api.mappen(account.id, true)
			aantal = (await api.statistiek(map.databaseId))?.total
		}
	} catch (e) {
		meldFout(t('{map} kon niet worden geteld: {fout}', { map: naam, fout: api.foutTekst(e) }))
		return
	}
	if (!Number.isFinite(aantal)) {
		meldFout(t('{map} kon niet worden geteld. Probeer het later opnieuw.', { map: naam }))
		return
	}
	if (aantal === 0) {
		meld(t('{map} is al leeg', { map: naam }))
		return
	}
	const definitief = !account.trashMailboxId || account.trashMailboxId === map.databaseId
	const ok = await vraag({
		titel: t('{map} leegmaken?', { map: naam }),
		tekst: definitief
			? n('%n bericht in {map} definitief verwijderen? Dat kan niet ongedaan worden gemaakt.', 'Alle %n berichten in {map} definitief verwijderen? Dat kan niet ongedaan worden gemaakt.', aantal, { map: naam })
			: n('%n bericht in {map} naar de Prullenbak verplaatsen?', 'Alle %n berichten in {map} naar de Prullenbak verplaatsen?', aantal, { map: naam }),
		knop: definitief ? t('Leegmaken') : t('Naar Prullenbak'),
		gevaar: definitief,
		standaard: definitief ? 'nee' : 'ja',
	})
	if (!ok) {
		return
	}
	try {
		await api.leegMap(map.databaseId)
	} catch (e) {
		meldFout(t('Leegmaken is mislukt: {fout}', { fout: api.foutTekst(e) }))
		return
	}
	// Een ongedaan-melding van eerder vindt haar berichten hier niet meer
	vorigeTerug?.sluit()
	if (staat.mappen[map.databaseId]) {
		staat.mappen[map.databaseId].unread = 0
	}
	meld(t('{map} geleegd', { map: naam }), { soort: 'goed' })
	if (staat.weergave.soort === 'map' && staat.weergave.mapId === map.databaseId) {
		sluitBericht()
		staat.selectie.clear()
		await laadLijst()
	}
	werkTellersBij([...new Set([map.databaseId, account.trashMailboxId])].filter(Boolean))
}

/**
 * @param {object} map gekozen mailmap
 */
export async function allesGelezen(map) {
	try {
		await api.allesGelezen(map.databaseId)
		map.unread = 0
		;[...staat.lijst.items, ...staat.open.draad].filter((e) => e.mailboxId === map.databaseId).forEach((e) => {
			e.flags.seen = true
		})
	} catch (e) {
		meldFout(t('Alles als gelezen markeren is mislukt: {fout}', { fout: api.foutTekst(e) }))
	}
}
