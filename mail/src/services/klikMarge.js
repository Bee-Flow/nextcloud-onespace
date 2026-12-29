// SPDX-License-Identifier: AGPL-3.0-or-later
// GE4: een melding met actieknop ("Ongedaan maken") kan verschijnen terwijl iemand nog
// een tweede keer klikt (dubbelklik op Verzenden). Zo'n klik direct na het verschijnen
// telt niet mee; de knop werkt pas na een korte marge.

export const KLIK_MARGE = 700

/**
 * @param {number} sinds tijdstip (ms) waarop de melding verscheen
 * @param {number} [nu] huidig tijdstip (ms)
 * @param {number} [marge] wachttijd in ms
 * @return {boolean} true als een klik nu te vroeg is en genegeerd moet worden
 */
export function teVroeg(sinds, nu = Date.now(), marge = KLIK_MARGE) {
	if (!Number.isFinite(sinds)) {
		return false
	}
	const verschil = nu - sinds
	// Een klok die terugspringt (verschil < 0) mag de knop niet blokkeren.
	return verschil >= 0 && verschil < marge
}
