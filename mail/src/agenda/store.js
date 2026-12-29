// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Gedeelde toestand van de app: agenda's, geladen afspraken en de
 * bewerkingen daarop. Componenten lezen `staat` en roepen de functies aan.
 */

import { reactive } from 'vue'
import { agendaVerversen } from '../services/agendaSein.js'
import { eigenAdressen } from '../services/dav.js'
import { t } from '../services/l10n.js'
import { begin, tijdzone as tz, verborgenAgendas, voorkeuren } from './basis.js'
import { beginVanDag, DAG_MS } from './services/datum.js'
import * as dav from './services/dav.js'
import * as ical from './services/ical.js'
import log from './services/log.js'
import { perAgenda } from './services/parallel.js'
import { contrastKleur, kleurHex, metMeetingLink, talkLink, talkToken } from './services/tekst.js'
import { utcNaarWand, wandNaarUtc } from './services/tz.js'

const MARGE = 45 * DAG_MS
const gebruiker = begin('gebruiker', { uid: '', naam: '', email: '' })

export const staat = reactive({
	gebruiker,
	/**
	 * Eigen adressen (kleine letters): het profieladres plus wat de agendaserver als "jij" ziet
	 * (calendar-user-address-set, ook extra e-mailadressen). Bepaalt of je organisator of deelnemer bent (AG3).
	 */
	mijnAdressen: gebruiker.email ? [gebruiker.email.toLowerCase()] : [],
	tz,
	talk: begin('talk', false),
	weergave: ['dag', 'werkweek', 'week', 'maand', 'lijst'].includes(voorkeuren.weergave) ? voorkeuren.weergave : 'week',
	/** Zelf gekozen weergave (de bewaarde voorkeur); een tijdelijke sprong naar een dag verandert die niet */
	voorkeurWeergave: ['dag', 'werkweek', 'week', 'maand', 'lijst'].includes(voorkeuren.weergave) ? voorkeuren.weergave : 'week',
	cursor: beginVanDag(utcNaarWand(Date.now(), tz)),
	agendas: [],
	verborgen: verborgenAgendas,
	/** Instelling: online meeting standaard aan bij afspraken met deelnemers */
	onlineStandaard: voorkeuren.onlineStandaard === true,
	laden: false,
	bezig: false,
	fout: '',
	versie: 0,
	melding: null,
})

/** href -> { href, etag, ics, comp, agendaUrl } */
const objecten = new Map()
let geladenVan = Infinity
let verversLater = false
let geladenTot = -Infinity
let lading = null
let agendaVerzoek = 0
let meldingTimer = null
let voorkeurTimer = null

export const ctx = () => ({ tz: staat.tz, gebruiker: staat.gebruiker })

/**
 * @return {Date} het huidige moment als wand-datum
 */
export function nu() {
	return utcNaarWand(Date.now(), staat.tz)
}

/**
 * Toon een korte melding onderin (eventueel met "Ongedaan maken").
 *
 * @param {string} tekst melding
 * @param {(() => unknown)|null} ongedaan functie om de handeling terug te draaien
 * @param {boolean} fout is het een foutmelding?
 */
export function meld(tekst, ongedaan = null, fout = false) {
	clearTimeout(meldingTimer)
	staat.melding = { tekst, ongedaan, fout }
	meldingTimer = setTimeout(() => {
		staat.melding = null
	}, fout ? 9000 : 7000)
}

/**
 * @param {Error} e fout van axios
 * @return {string} begrijpelijke melding
 */
function foutTekst(e) {
	if (e?.code === 'EXTRA_DATE') {
		return t('De reeks kan niet worden gesplitst op een extra datum. Kies alleen deze afspraak of begin op een normale herhaling.')
	}
	if (e?.bfaMelding) {
		return e.bfaMelding
	}
	const status = e?.response?.status
	if (status === 412) {
		return t('De afspraak is ergens anders gewijzigd. Kopieer je wijzigingen en open de afspraak opnieuw.')
	}
	if (status === 403) {
		return 'Je hebt geen rechten om dit te wijzigen.'
	}
	if (status === 404) {
		return 'De afspraak bestaat niet meer.'
	}
	if (!e?.response) {
		return 'Geen verbinding met de server.'
	}
	return `Opslaan is mislukt (fout ${status}).`
}

/**
 * @param {object} ruw { href, etag, ics }
 * @param {string} agendaUrl pad van de agenda
 */
function zetObject(ruw, agendaUrl) {
	try {
		objecten.set(ruw.href, { ...ruw, agendaUrl, comp: ical.ontleed(ruw.ics) })
		return true
	} catch (e) {
		log.warn('onleesbare afspraak overgeslagen', { href: ruw.href, fout: e })
		return false
	}
}

/**
 * Laad de afspraken van alle agenda's voor een periode (UTC-ms).
 *
 * @param {number} van begin
 * @param {number} tot einde
 */
function laad(van, tot) {
	lading?.afbreker.abort()
	const verzoek = { van, tot, afbreker: new AbortController() }
	lading = verzoek
	verzoek.klaar = laadObjecten(verzoek)
	return verzoek.klaar
}

/**
 * Houd de laatst getoonde gegevens vast tot de huidige periode klaar is.
 * Een afgebroken verzoek kan in sommige browsers alsnog antwoord geven.
 *
 * @param {object} verzoek actieve periode en afbreker
 */
async function laadObjecten(verzoek) {
	const { van, tot, afbreker } = verzoek
	const versie = staat.versie
	staat.laden = true
	try {
		const resultaten = await perAgenda(staat.agendas, afbreker.signal, async (agenda) => {
			try {
				return { agenda, lijst: await dav.haalObjecten(agenda.url, van, tot, afbreker.signal) }
			} catch (e) {
				if (!afbreker.signal.aborted) {
					log.error('agenda laden mislukt', { agenda: agenda.url, fout: e })
				}
				return { agenda, lijst: null }
			}
		})
		if (verzoek !== lading) {
			return
		}
		if (staat.bezig) {
			// De server kan nog een oude versie hebben teruggestuurd.
			verversLater = { van, tot }
			return
		}
		if (versie !== staat.versie) {
			return laad(van, tot)
		}
		const bewaar = new Set(resultaten.filter((r) => !r.lijst).map((r) => r.agenda.url))
		for (const [href, obj] of objecten) {
			if (!bewaar.has(obj.agendaUrl)) {
				objecten.delete(href)
			}
		}
		let mislukt = 0
		for (const { agenda, lijst } of resultaten) {
			if (!lijst) {
				mislukt++
				continue
			}
			for (const o of lijst) {
				if (!zetObject(o, agenda.url)) {
					mislukt++
				}
			}
		}
		geladenVan = van
		geladenTot = tot
		staat.fout = mislukt ? t('Sommige afspraken ontbreken of zijn verouderd.') : ''
		staat.versie++
	} finally {
		if (verzoek === lading) {
			lading = null
			staat.laden = false
		}
	}
}

/**
 * Lees de agenda's en de adressen. Laad daarna de gevraagde periode,
 * ook wanneer een bladwijzer naar een andere maand leidt.
 *
 * @param {Date} [van] begin van de periode
 * @param {Date} [tot] einde van de periode
 */
export async function start(van = staat.cursor, tot = van) {
	const nummer = ++agendaVerzoek
	staat.laden = true
	try {
		const [lijst, adressen] = await Promise.all([dav.haalAgendas(staat.gebruiker.uid), eigenAdressen(staat.gebruiker.uid)])
		if (nummer !== agendaVerzoek) {
			return
		}
		staat.mijnAdressen = [...new Set([...staat.mijnAdressen, ...(adressen || [])])]
		staat.agendas = lijst
		const begin = wandNaarUtc(van, staat.tz)
		const einde = wandNaarUtc(tot, staat.tz)
		await laad(begin - MARGE, einde + MARGE)
	} catch (e) {
		if (nummer !== agendaVerzoek) {
			return
		}
		log.error('onverwachte fout', { fout: e })
		staat.fout = t('De agenda\'s konden niet worden geladen.')
		staat.laden = false
	}
}

/**
 * Zorg dat de afspraken voor een periode geladen zijn.
 *
 * @param {Date} vanWand begin (wand)
 * @param {Date} totWand einde (wand)
 */
export async function zorgVoorPeriode(vanWand, totWand) {
	if (!staat.agendas.length) {
		return
	}
	const van = wandNaarUtc(vanWand, staat.tz)
	const tot = wandNaarUtc(totWand, staat.tz)
	if (lading && van >= lading.van && tot <= lading.tot) {
		return lading.klaar
	}
	if (van >= geladenVan && tot <= geladenTot) {
		if (lading) {
			lading.afbreker.abort()
			lading = null
			staat.laden = false
		}
		return
	}
	await laad(Math.min(van - MARGE, geladenVan === Infinity ? van : Math.max(geladenVan, van - 400 * DAG_MS)), Math.max(tot + MARGE, geladenTot === -Infinity ? tot : Math.min(geladenTot, tot + 400 * DAG_MS)))
}

/**
 * Alles opnieuw ophalen (na een conflict, of periodiek).
 */
export async function ververs() {
	if (staat.bezig) {
		// tijdens een bewerking niet overslaan maar daarna inhalen (bijv. na het sluiten van het delenpaneel)
		verversLater ||= true
		return
	}
	if (geladenVan === Infinity && !lading) {
		return start()
	}
	const nummer = ++agendaVerzoek
	try {
		// Adressen staan in de cache; alleen als ze bij de start niet kwamen, is dit een nieuwe poging (AG3)
		const [lijst, adressen] = await Promise.all([dav.haalAgendas(staat.gebruiker.uid), eigenAdressen(staat.gebruiker.uid)])
		if (nummer !== agendaVerzoek) {
			return
		}
		staat.mijnAdressen = [...new Set([...staat.mijnAdressen, ...(adressen || [])])]
		staat.agendas = lijst
		await laad(lading?.van ?? geladenVan, lading?.tot ?? geladenTot)
	} catch (e) {
		if (nummer !== agendaVerzoek) {
			return
		}
		staat.fout = t('De agenda kon niet worden vernieuwd.')
		log.error('verversen mislukt', { fout: e })
	}
}

/**
 * @param {string} url pad van de agenda
 * @return {object|undefined}
 */
export function agendaVan(url) {
	return staat.agendas.find((a) => a.url === url)
}

/**
 * Alleen plannen met een geheel geladen en actuele periode.
 *
 * @param {Date} vanWand begin in de agendatijdzone
 * @param {Date} totWand einde in de agendatijdzone
 */
export function periodeBekend(vanWand, totWand) {
	void staat.versie
	return !staat.laden && !staat.fout && wandNaarUtc(vanWand, staat.tz) >= geladenVan && wandNaarUtc(totWand, staat.tz) <= geladenTot
}

/**
 * De agenda waarin nieuwe afspraken standaard komen.
 *
 * @return {object|undefined}
 */
export function standaardAgenda() {
	const schrijfbaar = staat.agendas.filter((a) => a.schrijfbaar)
	return schrijfbaar.find((a) => a.url === voorkeuren.laatsteAgenda)
		|| schrijfbaar.find((a) => !a.gedeeld && a.id === 'personal')
		|| schrijfbaar.find((a) => !a.gedeeld)
		|| schrijfbaar[0]
}

/**
 * Alle voorkomens in een periode, klaar voor weergave.
 *
 * @param {Date} vanWand begin (wand)
 * @param {Date} totWand einde (wand, exclusief)
 * @param {boolean} ookVerborgen ook van uitgevinkte agenda's
 * @return {Array<object>}
 */
export function voorkomens(vanWand, totWand, ookVerborgen = false) {
	void staat.versie // afhankelijkheid voor Vue: opnieuw rekenen na elke wijziging
	const ik = staat.mijnAdressen
	const uit = []
	for (const obj of objecten.values()) {
		const agenda = agendaVan(obj.agendaUrl)
		if (!agenda || (!ookVerborgen && staat.verborgen.includes(agenda.url))) {
			continue
		}
		let lijst
		try {
			lijst = ical.klapUit(obj.comp, vanWand, totWand, staat.tz)
		} catch (e) {
			log.warn('uitklappen mislukt', { href: obj.href, fout: e })
			continue
		}
		for (const v of lijst) {
			const kleur = kleurHex(v.kleur) || agenda.kleur
			const mij = v.deelnemers.find((d) => ik.includes(d.email))
			const vanMij = !v.organisator || ik.includes(v.organisator.email)
			v.sleutel = `${obj.href}|${v.recurrentieId ?? ''}|${v.wandStart.getTime()}`
			v.href = obj.href
			v.etag = obj.etag
			v.agenda = agenda
			v.kleurHex = kleur
			v.tekstKleur = contrastKleur(kleur)
			v.uitgenodigd = Boolean(v.organisator) && !vanMij
			v.bewerkbaar = agenda.schrijfbaar && vanMij
			v.verwijderbaar = agenda.schrijfbaar
			v.mijnStatus = mij && !vanMij ? mij.status : ''
			uit.push(v)
		}
	}
	return uit.sort((a, b) => a.wandStart - b.wandStart || b.wandEind - a.wandEind || a.titel.localeCompare(b.titel, 'nl'))
}

/**
 * @param {string} agendaUrl pad van de agenda
 * @param {string} uid UID van de afspraak
 * @return {string} pad voor een nieuw object
 */
function nieuwPad(agendaUrl, uid) {
	return `${agendaUrl}${encodeURIComponent(uid)}.ics`
}

/**
 * Voer een bewerking uit met nette foutafhandeling.
 *
 * @param {(...args: unknown[]) => unknown} werk asynchrone bewerking
 * @return {Promise<boolean>} gelukt?
 */
async function voerUit(werk) {
	if (staat.bezig) {
		return false
	}
	staat.bezig = true
	try {
		await werk()
		staat.versie++
		// Seintje aan het Vandaag-paneel in Mail (de agenda zelf hoeft hierop niet te verversen)
		agendaVerversen.bron = 'agenda'
		agendaVerversen.teller++
		return true
	} catch (e) {
		log.error('onverwachte fout', { fout: e })
		staat.bezig = false
		meld(foutTekst(e), null, true)
		await ververs()
		return false
	} finally {
		staat.bezig = false
		if (verversLater) {
			const later = verversLater
			verversLater = false
			if (later === true) {
				ververs()
			} else {
				laad(later.van, later.tot)
			}
		}
	}
}

/**
 * Zet een eerdere toestand van objecten terug ("Ongedaan maken").
 *
 * @param {Array<{href: string, ics: string|null, agendaUrl: string}>} momentopnamen oude toestand per pad (ics null = bestond niet)
 * @param {object} [opties] opties
 * @param {boolean} [opties.stil] zonder berichten aan de organisator (Schedule-Reply: F)
 * @return {(...args: unknown[]) => unknown}
 */
function herstelFunctie(momentopnamen, { stil = false } = {}) {
	// Undo must use the version produced by this action, even after a refresh.
	// A GET after a PUT may already reflect someone else's change. If the
	// server omitted the write validator, never authorize follow-up actions.
	if (momentopnamen.some(({ href }) => objecten.has(href) && !confirmedVersion(objecten.get(href)))) return null
	const versions = momentopnamen.map((m) => ({ ...m, expected: confirmedVersion(objecten.get(m.href)) }))
	return () => voerUit(async () => {
		for (const m of versions) {
			const huidig = objecten.get(m.href)
			if ((huidig?.etag ?? null) !== m.expected) throw conflict()
		}
		for (const m of versions) {
			const huidig = objecten.get(m.href)
			if (m.ics === null) {
				if (huidig) {
					await dav.verwijderObject(m.href, huidig.etag, { stil })
					objecten.delete(m.href)
				}
			} else {
				zetObject(await dav.bewaarObject(m.href, m.ics, huidig ? huidig.etag : null, { stil }), m.agendaUrl)
			}
		}
		meld('Ongedaan gemaakt')
	})
}

/**
 * @param {object} concept concept met locatie en beschrijving
 * @return {string} de Talk-link van de online meeting, of leeg
 */
export function meetingLink(concept) {
	return talkLink(window.location.origin, concept.locatie, concept.beschrijving)
}

/**
 * Maak zo nodig het Talk-gesprek voor een afspraak aan en zet de link erin.
 *
 * @param {object} concept gegevens; `onlineMeeting: true` vraagt om een gesprek
 * @return {Promise<{concept: object, nieuw: string}>} concept met link, en de link als het gesprek nu is aangemaakt
 */
async function regelMeeting(concept) {
	if (!concept.onlineMeeting || meetingLink(concept)) {
		return { concept, nieuw: '' }
	}
	try {
		const link = await dav.maakTalkGesprek(concept.titel || 'Afspraak')
		return { concept: metMeetingLink(concept, link), nieuw: link }
	} catch (e) {
		log.error('Talk-gesprek aanmaken mislukt', { fout: e })
		throw Object.assign(new Error('talk'), { bfaMelding: 'Het Talk-gesprek kon niet worden aangemaakt. De afspraak is niet opgeslagen.' })
	}
}

/**
 * Ruim een zojuist aangemaakt gesprek weer op (als het opslaan van de afspraak mislukt).
 *
 * @param {string} link Talk-link
 */
async function ruimGesprekOp(link) {
	if (link) {
		await dav.verwijderTalkGesprek(talkToken(link)).catch(() => {})
	}
}

/**
 * Maak de interne deelnemers (Nextcloud-gebruikers) lid van het Talk-gesprek.
 * Er wordt alleen toegevoegd, nooit verwijderd. Externe adressen doen als
 * gast mee via de link en hoeven geen lid te zijn.
 *
 * @param {object} concept gegevens van de afspraak
 * @return {Promise<number>} aantal toegevoegde leden
 */
async function werkLedenBij(concept) {
	const link = meetingLink(concept)
	if (!link || !concept.deelnemers?.length) {
		return 0
	}
	const token = talkToken(link)
	let toegevoegd = 0
	try {
		const leden = await dav.haalGesprekLeden(token)
		for (const d of concept.deelnemers) {
			const uid = await dav.gebruikerBijEmail(d.email).catch(() => '')
			if (uid && !leden.includes(uid)) {
				await dav.voegGesprekLidToe(token, uid)
				leden.push(uid)
				toegevoegd++
			}
		}
	} catch (e) {
		// geen moderator van dit gesprek, of Talk is niet bereikbaar: de link werkt dan nog steeds
		log.warn('Talk-leden bijwerken mislukt', { fout: e })
	}
	return toegevoegd
}

/**
 * Maak een nieuwe afspraak.
 *
 * @param {object} concept gegevens
 * @param {string} agendaUrl agenda waarin hij komt
 * @return {Promise<boolean>}
 */
export function maakAan(concept, agendaUrl) {
	return voerUit(async () => {
		const { concept: definitief, nieuw } = await regelMeeting(concept)
		const { ics, uid } = ical.nieuwObject(definitief, ctx())
		const href = nieuwPad(agendaUrl, uid)
		try {
			zetObject(await dav.bewaarObject(href, ics, null), agendaUrl)
		} catch (e) {
			if (!e.putSucceeded) await ruimGesprekOp(nieuw)
			throw e
		}
		await werkLedenBij(definitief)
		onthoudAgenda(agendaUrl)
		const herstel = herstelFunctie([{ href, ics: null, agendaUrl }])
		const delen = ['Afspraak opgeslagen']
		if (meetingLink(definitief)) {
			delen[0] += ' met online meeting'
		}
		if (definitief.deelnemers?.length) {
			delen.push('Nextcloud verstuurt de uitnodigingen')
		}
		meld(delen.join('; '), herstel && (async () => {
			if (await herstel()) await ruimGesprekOp(nieuw)
		}))
	})
}

function confirmedVersion(stored) {
	return stored?.writtenEtag && stored.writtenEtag === stored.etag ? stored.writtenEtag : null
}

const conflict = () => Object.assign(new Error('Calendar version conflict'), { response: { status: 412 } })

function currentEvent(occurrence) {
	const stored = objecten.get(occurrence.href)
	if (!stored) throw Object.assign(new Error('Missing event'), { response: { status: 404 } })
	if (!occurrence.etag || occurrence.etag !== stored.etag) throw conflict()
	return stored
}

// DAV has no two-resource commit. Create the successor before shortening
// the source. Never delete the successor on an ambiguous network outcome.
async function saveSplit(obj, ics, extra, agendaUrl, occurrence, undo) {
	const uid = /^UID:(.+)$/m.exec(extra)[1].trim()
	const href = nieuwPad(agendaUrl, uid)
	let successor
	try {
		successor = await dav.bewaarObject(href, extra, null)
		const source = await dav.bewaarObject(obj.href, ics, obj.etag)
		zetObject(source, obj.agendaUrl)
		zetObject(successor, agendaUrl)
		undo.push({ href, ics: null, agendaUrl })
	} catch (error) {
		const rejected = !error.putSucceeded && [400, 401, 403, 404, 409, 412, 422, 423, 507].includes(error.response?.status)
		if (rejected && !successor) throw error
		if (rejected && successor?.writtenEtag && successor.writtenEtag === successor.etag) {
			// Only compensate a definite rejection and only our own exact write.
			const removed = await dav.verwijderObject(href, successor.writtenEtag).then(() => true, () => false)
			if (removed) throw error
		}
		occurrence.etag = null
		throw Object.assign(new Error('Unconfirmed calendar split'), {
			uncertain: true,
			bfaMelding: t('Controleer beide reeksen in de agenda voordat je opnieuw bewerkt. De wijziging is mogelijk gedeeltelijk opgeslagen.'),
		})
	}
}

/**
 * Wijzig een afspraak.
 *
 * @param {object} voorkomen het bewerkte voorkomen
 * @param {object} concept nieuwe gegevens (incl. optioneel agendaUrl)
 * @param {string} bereik 'deze' | 'volgende' | 'alle'
 * @return {Promise<boolean>}
 */
export function wijzig(voorkomen, concept, bereik = 'alle') {
	return voerUit(async () => {
		const obj = currentEvent(voorkomen)
		const oud = [{ href: obj.href, ics: obj.ics, agendaUrl: obj.agendaUrl }]
		const comp = ical.ontleed(obj.ics)
		if (voorkomen.herhalend && bereik === 'volgende') ical.checkSplit(comp, voorkomen.recurrentieId, staat.tz)
		const metMeeting = await regelMeeting(concept)
		const nieuwGesprek = metMeeting.nieuw
		concept = metMeeting.concept
		let ics
		let extra = null
		if (voorkomen.herhalend && bereik === 'deze') {
			ics = ical.wijzigDeze(comp, voorkomen, concept, ctx())
		} else if (voorkomen.herhalend && bereik === 'volgende') {
			const r = ical.wijzigVolgende(comp, voorkomen, concept, ctx())
			ics = r.alle || r.oud
			extra = r.nieuw
		} else {
			ics = ical.wijzigAlle(comp, voorkomen, concept, ctx())
		}
		const doelAgenda = concept.agendaUrl && concept.agendaUrl !== obj.agendaUrl ? concept.agendaUrl : null
		try {
			if (extra) {
				await saveSplit(obj, ics, extra, doelAgenda || obj.agendaUrl, voorkomen, oud)
			} else {
				zetObject(await dav.bewaarObject(obj.href, ics, obj.etag), obj.agendaUrl)
			}
		} catch (e) {
			if (!e.uncertain && !e.putSucceeded) await ruimGesprekOp(nieuwGesprek)
			throw e
		}
		if (concept.onlineMeeting !== undefined) {
			// opgeslagen vanuit het bewerkscherm: houd de leden van het gesprek bij
			await werkLedenBij(concept)
		}
		if (!extra && doelAgenda && bereik !== 'deze') {
			const doel = doelAgenda + obj.href.split('/').pop()
			const version = confirmedVersion(objecten.get(obj.href))
			if (!version) throw conflict()
			const verplaatst = await dav.verplaatsObject(obj.href, doel, version)
			objecten.delete(obj.href)
			zetObject(verplaatst, doelAgenda)
			meld('Afspraak opgeslagen')
			return
		} else if (!extra && doelAgenda) {
			// Eén voorkomen kan niet in een andere agenda staan dan zijn reeks (AG8)
			meld(t('Afspraak opgeslagen, maar niet verplaatst: een los voorkomen blijft in de agenda van de reeks.'), herstelFunctie(oud))
			return
		}
		meld('Afspraak opgeslagen', herstelFunctie(oud))
	})
}

/**
 * Verwijder een afspraak (of een deel van een reeks).
 *
 * @param {object} voorkomen het voorkomen
 * @param {string} bereik 'deze' | 'volgende' | 'alle'
 * @param {boolean} gesprekWeg ook het Talk-gesprek van de online meeting verwijderen
 * @param {object} [opties] opties
 * @param {boolean} [opties.stil] uitnodiging van een ander: de organisator géén afwijzing laten sturen (AG4)
 * @return {Promise<boolean>}
 */
export function verwijder(voorkomen, bereik = 'alle', gesprekWeg = false, { stil = false } = {}) {
	return voerUit(async () => {
		const obj = currentEvent(voorkomen)
		const oud = [{ href: obj.href, ics: obj.ics, agendaUrl: obj.agendaUrl }]
		let ics = null
		if (voorkomen.herhalend && bereik !== 'alle') {
			const comp = ical.ontleed(obj.ics)
			ics = bereik === 'deze'
				? ical.verwijderDeze(comp, voorkomen, staat.tz)
				: ical.verwijderVolgende(comp, voorkomen, staat.tz)
		}
		if (ics) {
			zetObject(await dav.bewaarObject(obj.href, ics, obj.etag, { stil }), obj.agendaUrl)
		} else {
			await dav.verwijderObject(obj.href, obj.etag, { stil })
			objecten.delete(obj.href)
		}
		// Uitnodiging van een ander, zonder bericht verwijderd: ook stil terug te zetten
		if (stil) {
			meld('Afspraak verwijderd', herstelFunctie(oud, { stil: true }))
			return
		}
		if (voorkomen.uitgenodigd && voorkomen.mijnStatus) {
			// De server heeft de organisator laten weten dat je niet komt; terugzetten maakt dat niet ongedaan
			const naam = voorkomen.organisator?.naam || voorkomen.organisator?.email || ''
			meld(t('Verwijderd; {organisator} krijgt bericht dat je niet komt.', { organisator: naam }))
			return
		}
		// Bij afspraken met deelnemers zou terugzetten opnieuw uitnodigingen versturen
		const metDeelnemers = voorkomen.deelnemers.length > 0
		if (gesprekWeg) {
			try {
				await dav.verwijderTalkGesprek(talkToken(meetingLink(voorkomen)))
				meld('Afspraak en Talk-gesprek verwijderd')
			} catch (e) {
				log.warn('Talk-gesprek verwijderen mislukt', { fout: e })
				meld('De afspraak is verwijderd, maar het Talk-gesprek niet: alleen een moderator van het gesprek kan dat.', null, true)
			}
			return
		}
		meld('Afspraak verwijderd', metDeelnemers ? null : herstelFunctie(oud))
	})
}

/**
 * Beantwoord een uitnodiging.
 *
 * @param {object} voorkomen het voorkomen
 * @param {string} status ACCEPTED | TENTATIVE | DECLINED
 * @return {Promise<boolean>}
 */
export function antwoord(voorkomen, status) {
	return voerUit(async () => {
		const obj = currentEvent(voorkomen)
		const ics = ical.zetAntwoord(ical.ontleed(obj.ics), staat.mijnAdressen, status)
		zetObject(await dav.bewaarObject(obj.href, ics, obj.etag), obj.agendaUrl)
		meld({ ACCEPTED: 'Je hebt geaccepteerd', TENTATIVE: 'Je hebt "misschien" geantwoord', DECLINED: 'Je hebt afgewezen' }[status])
	})
}

/**
 * Bewaar de weergavevoorkeuren (met vertraging, zodat snel schakelen niet spamt).
 */
function bewaarVoorkeurenStraks() {
	clearTimeout(voorkeurTimer)
	voorkeurTimer = setTimeout(() => {
		dav.bewaarVoorkeuren({ ...voorkeuren, weergave: staat.voorkeurWeergave, verborgen: staat.verborgen, onlineStandaard: staat.onlineStandaard })
			.catch((e) => log.warn('voorkeuren niet bewaard', { fout: e }))
	}, 800)
}

/**
 * @param {string} agendaUrl laatst gebruikte agenda
 */
function onthoudAgenda(agendaUrl) {
	if (voorkeuren.laatsteAgenda !== agendaUrl) {
		voorkeuren.laatsteAgenda = agendaUrl
		bewaarVoorkeurenStraks()
	}
}

/**
 * @param {string} weergave 'dag' | 'werkweek' | 'week' | 'maand' | 'lijst'
 * @param {object} [opties] opties
 * @param {boolean} [opties.bewaar] ook als voorkeur bewaren (false bij een tijdelijke sprong)
 */
export function zetWeergave(weergave, { bewaar = true } = {}) {
	staat.weergave = weergave
	if (bewaar) {
		staat.voorkeurWeergave = weergave
		bewaarVoorkeurenStraks()
	}
}

/**
 * Zet een agenda aan of uit in de weergave.
 *
 * @param {string} url pad van de agenda
 */
export function schakelAgenda(url) {
	staat.verborgen = staat.verborgen.includes(url)
		? staat.verborgen.filter((u) => u !== url)
		: [...staat.verborgen, url]
	bewaarVoorkeurenStraks()
	// Het Vandaag-paneel in Mail volgt welke agenda's zichtbaar zijn
	agendaVerversen.bron = 'agenda'
	agendaVerversen.teller++
}

/**
 * Instelling: online meeting standaard aan bij afspraken met deelnemers.
 *
 * @param {boolean} aan nieuwe waarde
 */
export function zetOnlineStandaard(aan) {
	staat.onlineStandaard = Boolean(aan)
	bewaarVoorkeurenStraks()
}

/**
 * Kopieer tekst naar het klembord en meld dat.
 *
 * @param {string} tekst te kopiëren tekst
 * @param {string} melding melding bij succes
 */
export async function kopieer(tekst, melding = 'Link gekopieerd') {
	try {
		await navigator.clipboard.writeText(tekst)
		meld(melding)
	} catch {
		// oudere of onbeveiligde context: val terug op een tijdelijk tekstveld
		const veld = document.createElement('textarea')
		veld.value = tekst
		veld.setAttribute('readonly', '')
		veld.style.position = 'fixed'
		veld.style.opacity = '0'
		document.body.appendChild(veld)
		veld.select()
		const gelukt = document.execCommand('copy')
		veld.remove()
		meld(gelukt ? melding : 'Kopiëren is niet gelukt; selecteer de link en kopieer hem handmatig.', null, !gelukt)
	}
}
