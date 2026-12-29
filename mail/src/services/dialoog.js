// SPDX-License-Identifier: AGPL-3.0-or-later
// Eenvoudige vraag- en invoervensters als belofte (App.vue tekent ze).
import { reactive } from 'vue'

export const vraagStaat = reactive({ open: null })

/**
 * Stel een ja/nee-vraag.
 *
 * @param {object} v { titel, tekst, knop, gevaar, nee, standaard: 'nee' (focus op de nee-knop),
 *  extraKnop: { label, waarde } (derde knop die de vraag met die waarde sluit) }
 * @return {Promise<boolean|string>}
 */
export function vraag(v) {
	return new Promise((resolve) => {
		vraagStaat.open = { ...v, soort: 'vraag', klaar: (antwoord) => {
			vraagStaat.open = null
			resolve(antwoord)
		} }
	})
}

/**
 * Vraag om een korte tekst (bijvoorbeeld een mapnaam).
 *
 * @param {object} v { titel, label, waarde, knop }
 * @return {Promise<string|null>} de tekst, of null bij annuleren
 */
export function vraagTekst(v) {
	return new Promise((resolve) => {
		vraagStaat.open = { ...v, soort: 'tekst', klaar: (antwoord) => {
			vraagStaat.open = null
			resolve(antwoord)
		} }
	})
}
