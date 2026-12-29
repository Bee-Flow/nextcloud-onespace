// SPDX-License-Identifier: AGPL-3.0-or-later
import { markeerTekst } from './zoek.js'

/**
 * Markeer tekst met de Highlight API. De inhoud van een mail blijft
 * ongewijzigd, inclusief links, opmaak en citeerbare tekst. Gebruik het
 * eigen document van de berichttekst, ook bij het ingesloten HTML-kader.
 *
 * @param {HTMLElement} wortel berichttekst
 * @param {string[]} termen woorden uit de zoekopdracht
 * @return {object|null} gevonden tekstbereiken en een opruimfunctie
 */
export function markeerBericht(wortel, termen) {
	const doc = wortel?.ownerDocument
	const venster = doc?.defaultView
	const laag = venster?.CSS?.highlights
	if (!termen.length || !laag || !venster.Highlight || !wortel.isConnected) {
		return null
	}
	const wandelaar = doc.createTreeWalker(wortel, NodeFilter.SHOW_TEXT)
	const plekken = []
	let budget = 250000
	let knoop
	while ((knoop = wandelaar.nextNode()) && budget > 0 && plekken.length < 500) {
		if (!knoop.data.trim() || knoop.parentElement?.closest('style, script, noscript, template, [hidden]')) {
			continue
		}
		const s = knoop.data.slice(0, budget)
		budget -= s.length
		let begin = 0
		for (const { tekst, raak } of markeerTekst(s, termen)) {
			const einde = begin + tekst.length
			if (raak) {
				const bereik = doc.createRange()
				bereik.setStart(knoop, begin)
				bereik.setEnd(knoop, einde)
				plekken.push(bereik)
				if (plekken.length >= 500) {
					break
				}
			}
			begin = einde
		}
	}
	if (!plekken.length) {
		return null
	}
	const naam = 'bf-mail-zoek'
	const laagje = new venster.Highlight(...plekken)
	laag.set(naam, laagje)
	return {
		plekken,
		wis() {
			if (laag.get(naam) === laagje) {
				laag.delete(naam)
			}
		},
	}
}
