// SPDX-License-Identifier: AGPL-3.0-or-later
// Brontaal van de app is Nederlands; en.json levert de Engelse vertaling.
import { getCanonicalLocale, getLanguage, register, translate, translatePlural } from '@nextcloud/l10n'

import en from '../../en.json'

const APP = 'onespace_mail'
if (typeof window !== 'undefined' && !getLanguage().toLowerCase().startsWith('nl')) {
	register(APP, en)
}

/**
 * @param {string} tekst brontekst (Nederlands), met {naam}-plekhouders
 * @param {object} [waarden] waarden voor de plekhouders
 */
export function t(tekst, waarden) {
	return translate(APP, tekst, waarden, undefined, { escape: false, sanitize: false })
}

/**
 * @param {string} enkel brontekst voor één
 * @param {string} meer brontekst voor meer, met %n
 * @param {number} aantal het aantal
 * @param {object} [waarden] waarden voor de plekhouders
 */
export function n(enkel, meer, aantal, waarden) {
	return translatePlural(APP, enkel, meer, aantal, waarden, { escape: false, sanitize: false })
}

export const LOCALE = (() => {
	try {
		return getCanonicalLocale() || 'en-GB'
	} catch {
		return 'en-GB'
	}
})()
