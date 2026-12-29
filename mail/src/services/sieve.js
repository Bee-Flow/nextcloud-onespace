// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure hulpfuncties voor Regels: waarden van voorwaarden, mappen in regels en het lezen (nooit schrijven)
// van Sieve-regels die buiten de app gemaakt zijn (OR1, OR2, LI6, OR6).

/** Scheidingsregels van Mail; alles ertussen hoort bij Mail (zie FilterParser en OutOfOfficeParser). */
const SCHEIDINGEN = ['### Nextcloud Mail: Filters ###', '### Nextcloud Mail: Vacation Responder ###']

const ACTIES = new Set(['fileinto', 'redirect', 'discard', 'reject', 'ereject'])

/**
 * De waarden van een voorwaarde, uit de getypte tekst. Is er niets getypt, dan blijven de waarden zoals
 * ze waren (een waarde met een komma erin wordt dus niet stil in tweeën geknipt).
 *
 * @param {object} test voorwaarde { tekst, values }
 * @return {string[]}
 */
export function waarden(test) {
	const oud = test.values || []
	if (test.tekst === undefined || test.tekst === oud.join(', ')) {
		return [...oud]
	}
	return test.tekst.split(',').map((s) => s.trim()).filter(Boolean)
}

/**
 * Wijst deze actie naar de map of naar een submap ervan?
 *
 * @param {object} actie actie van een regel
 * @param {string} naam volledige mapnaam
 * @param {string} scheiding scheidingsteken van de mailserver
 * @return {boolean}
 */
function naarMap(actie, naam, scheiding) {
	return actie?.type === 'fileinto' && (actie.mailbox === naam || String(actie.mailbox || '').startsWith(naam + scheiding))
}

/**
 * Pas in de regels de mapnaam aan, ook van submappen. De invoer blijft ongewijzigd.
 *
 * @param {object[]} regels regels van Mail
 * @param {string} oud oude volledige mapnaam
 * @param {string} nieuw nieuwe volledige mapnaam
 * @param {string} scheiding scheidingsteken van de mailserver
 * @return {{regels: object[], geraakt: string[]}} nieuwe lijst en de namen van de aangepaste regels
 */
export function hernoemInRegels(regels, oud, nieuw, scheiding) {
	const geraakt = []
	const uit = regels.map((r) => {
		if (!(r.actions || []).some((a) => naarMap(a, oud, scheiding))) {
			return r
		}
		geraakt.push(r.name || '')
		return { ...r, actions: r.actions.map((a) => (naarMap(a, oud, scheiding) ? { ...a, mailbox: nieuw + a.mailbox.slice(oud.length) } : a)) }
	})
	return { regels: uit, geraakt }
}

/**
 * Zet de regels uit die naar een map (of een submap ervan) verplaatsen. De invoer blijft ongewijzigd.
 *
 * @param {object[]} regels regels van Mail
 * @param {string} naam volledige naam van de verwijderde map
 * @param {string} scheiding scheidingsteken van de mailserver
 * @return {{regels: object[], geraakt: string[]}} nieuwe lijst en de namen van de uitgezette regels
 */
export function zetUitInRegels(regels, naam, scheiding) {
	const geraakt = []
	const uit = regels.map((r) => {
		if (r.enable === false || !(r.actions || []).some((a) => naarMap(a, naam, scheiding))) {
			return r
		}
		geraakt.push(r.name || '')
		return { ...r, enable: false }
	})
	return { regels: uit, geraakt }
}

/**
 * Knip een Sieve-script in tokens. Teksten ("..." en text:) en commentaar worden als geheel gelezen, zodat
 * accolades of woorden daarbinnen niet meetellen.
 *
 * @param {string} script Sieve
 * @return {Array<{soort: string, tekst: string}>} soort: 'tekst' | 'commentaar' | 'woord' | 'tag' | 'teken'
 */
function tokens(script) {
	const uit = []
	const patroon = /"((?:[^"\\]|\\[\s\S])*)"|text:[ \t]*(?:#[^\r\n]*)?\r?\n([\s\S]*?)(?:^|\r?\n)\.(?:\r?\n|$)|#([^\r\n]*)|\/\*[\s\S]*?\*\/|:([a-z_]\w*)|([a-z_]\w*)|[{};]/gi
	for (const m of script.matchAll(patroon)) {
		if (m[1] !== undefined) {
			uit.push({ soort: 'tekst', tekst: m[1].replace(/\\([\s\S])/g, '$1') })
		} else if (m[2] !== undefined) {
			uit.push({ soort: 'tekst', tekst: m[2] })
		} else if (m[3] !== undefined) {
			uit.push({ soort: 'commentaar', tekst: m[3] })
		} else if (m[4] !== undefined) {
			uit.push({ soort: 'tag', tekst: m[4].toLowerCase() })
		} else if (m[5] !== undefined) {
			uit.push({ soort: 'woord', tekst: m[5].toLowerCase() })
		} else if (!m[0].startsWith('/*')) {
			uit.push({ soort: 'teken', tekst: m[0] })
		}
	}
	return uit
}

/**
 * Naam van een regel uit het commentaar van Open-Xchange (mailbox.org) of Roundcube.
 *
 * @param {string} commentaar tekst na #
 * @return {string|null}
 */
function naamUit(commentaar) {
	const ox = /^#?\s*Flag:.*\|\s*Rulename:\s*(.*)$/i.exec(commentaar)
	const rc = /^\s*rule:\[(.*)\]\s*$/i.exec(commentaar)
	return ox ? ox[1].trim() : (rc ? rc[1].trim() : null)
}

/**
 * Lees de regels die buiten Mail gemaakt zijn. Alleen om te tonen: hier wordt nooit iets mee geschreven.
 *
 * @param {string} script het hele actieve Sieve-script
 * @return {{regels: Array<{naam: string, acties: Array<{soort: string, doel: string, kopie: boolean}>}>, ruw: string, kapot: boolean}}
 *  kapot: een blok van Mail is niet afgesloten; opslaan zou de regels erna weggooien
 */
export function externeRegels(script) {
	// Alleen wat buiten de blokken van Mail staat; elk soort scheiding opent en sluit zijn eigen blok
	const buiten = []
	let blok = null
	for (const regel of String(script || '').split(/\r?\n/)) {
		const s = SCHEIDINGEN.find((x) => regel.startsWith(x))
		if (s && (blok === null || blok === s)) {
			blok = blok ? null : s
		} else if (!blok) {
			buiten.push(regel)
		}
	}
	const ruw = buiten.join('\n').trim()
	const regels = []
	let huidig = null
	let naam = null
	let diepte = 0
	let opdracht = null
	const begin = () => {
		huidig = { naam: naam || '', acties: [] }
		naam = null
		regels.push(huidig)
	}
	const alle = tokens(ruw)
	for (let i = 0; i < alle.length; i++) {
		const x = alle[i]
		if (x.soort === 'commentaar') {
			const gevonden = diepte === 0 ? naamUit(x.tekst) : null
			if (gevonden !== null) {
				naam = gevonden
				huidig = null
			}
		} else if (x.soort === 'woord') {
			if (x.tekst === 'require') {
				// Geen regel: overslaan tot en met de puntkomma
				while (i < alle.length && !(alle[i].soort === 'teken' && alle[i].tekst === ';')) {
					i++
				}
				continue
			}
			if (!huidig || (diepte === 0 && x.tekst === 'if')) {
				begin()
			}
			if (ACTIES.has(x.tekst)) {
				opdracht = { soort: x.tekst, doel: '', kopie: false }
				huidig.acties.push(opdracht)
			}
		} else if (x.soort === 'tag') {
			if (opdracht && x.tekst === 'copy') {
				opdracht.kopie = true
			}
		} else if (x.soort === 'tekst') {
			if (opdracht) {
				opdracht.doel = x.tekst
			}
		} else {
			opdracht = null
			if (x.tekst === '{') {
				diepte++
			} else if (x.tekst === '}') {
				diepte = Math.max(0, diepte - 1)
			}
		}
	}
	return { regels, ruw: regels.length ? ruw : '', kapot: blok !== null }
}

/**
 * De externe regels die naar een map (of een submap ervan) verplaatsen.
 *
 * @param {string} script het hele actieve Sieve-script
 * @param {string} naam volledige mapnaam
 * @param {string} scheiding scheidingsteken van de mailserver
 * @return {string[]} namen van die regels (leeg als een regel geen naam heeft)
 */
export function externNaarMap(script, naam, scheiding) {
	return externeRegels(script).regels
		.filter((r) => r.acties.some((a) => a.soort === 'fileinto' && naarMap({ type: 'fileinto', mailbox: a.doel }, naam, scheiding)))
		.map((r) => r.naam)
}

/**
 * Eenvoudige controle van een doorstuuradres.
 *
 * @param {string} adres e-mailadres
 * @return {boolean}
 */
export const isAdres = (adres) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;.]+$/.test(String(adres || '').trim())
