// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Onderscheid tussen enkel- en dubbelklik.
 *
 * Een enkelklik wordt heel even uitgesteld, zodat een dubbelklik hem nog kan
 * afbreken. Zo flitst de detailkaart niet eerst op vóór het bewerkscherm opent.
 */

/** Wachttijd in ms: korter dan de dubbelkliktijd van het systeem voelt als "direct". */
export const KLIK_VERTRAGING = 220

/**
 * @param {number} vertraging wachttijd voor een enkelklik, in ms
 * @return {{enkel: (actie: () => void, direct?: boolean) => void, dubbel: () => void, wacht: () => boolean}}
 */
export function maakKlikWachter(vertraging = KLIK_VERTRAGING) {
	let timer = null

	const breekAf = () => {
		if (timer !== null) {
			clearTimeout(timer)
			timer = null
		}
	}

	return {
		/**
		 * Meld een enkelklik.
		 *
		 * @param {() => void} actie wat er bij een enkelklik moet gebeuren
		 * @param {boolean} direct niet wachten (als een dubbelklik toch niets anders doet)
		 */
		enkel(actie, direct = false) {
			breekAf()
			if (direct) {
				actie()
				return
			}
			timer = setTimeout(() => {
				timer = null
				actie()
			}, vertraging)
		},

		/** Meld een dubbelklik (of een andere handeling): een wachtende enkelklik vervalt. */
		dubbel: breekAf,

		/** @return {boolean} staat er nog een enkelklik te wachten? */
		wacht: () => timer !== null,
	}
}
