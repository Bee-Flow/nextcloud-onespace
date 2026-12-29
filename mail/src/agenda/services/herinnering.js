// SPDX-License-Identifier: AGPL-3.0-or-later
/** Herinneringen: keuzes en omschrijving. Waarden zijn seconden vóór het begin. */

import { t } from '../../services/l10n.js'

export const HERINNERINGEN = [0, 300, 600, 900, 1800, 3600, 7200, 86400, 172800, 604800]

/**
 * @param {number} seconden aantal seconden vóór het begin (negatief = erna)
 * @return {string} bijv. "10 minuten vooraf"
 */
export function herinneringTekst(seconden) {
	if (seconden === 0) {
		return t('Op het begintijdstip')
	}
	const duur = Math.abs(seconden)
	const grootte = [604800, 86400, 3600, 60].find((s) => duur % s === 0) || 60
	const aantal = Math.round(duur / grootte)
	if (grootte === 3600 && aantal !== 1) {
		return seconden > 0 ? t('{aantal} uur vooraf', { aantal }) : t('{aantal} uur achteraf', { aantal })
	}
	const eenheid = {
		604800: aantal === 1 ? t('week') : t('weken'),
		86400: aantal === 1 ? t('dag') : t('dagen'),
		3600: t('uur'),
		60: aantal === 1 ? t('minuut') : t('minuten'),
	}[grootte]
	return seconden > 0
		? t('{aantal} {eenheid} vooraf', { aantal, eenheid })
		: t('{aantal} {eenheid} achteraf', { aantal, eenheid })
}
