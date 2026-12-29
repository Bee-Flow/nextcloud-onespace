// SPDX-License-Identifier: AGPL-3.0-or-later
// Vertaalt een toetsaanslag naar de naam van een actie (of null).

const MET_CTRL = { n: 'nieuw', r: 'antwoord', f: 'doorsturen', q: 'gelezen', u: 'ongelezen', e: 'zoek' }
const MET_CTRL_SHIFT = { r: 'allen', v: 'verplaats' }
const LOS = { n: 'nieuw', r: 'antwoord', a: 'allen', f: 'doorsturen', q: 'gelezen', u: 'ongelezen', v: 'vlag', m: 'verplaats', e: 'archiveer', '/': 'zoek', '?': 'sneltoetsen' }
const NAMEN = { Delete: 'verwijder', F3: 'zoek', F9: 'ververs', Insert: 'vlag' }

/**
 * @param {object} e toetsaanslag ({ key, ctrlKey, metaKey, shiftKey, altKey })
 * @return {string|null} naam van de actie
 */
export function actieVoor(e) {
	if (e.altKey) {
		return null
	}
	const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
	if (e.ctrlKey || e.metaKey) {
		return (e.shiftKey ? MET_CTRL_SHIFT[k] : MET_CTRL[k]) || null
	}
	if (NAMEN[e.key]) {
		return e.shiftKey ? null : NAMEN[e.key]
	}
	if (e.key === '?') {
		return 'sneltoetsen'
	}
	return e.shiftKey ? null : (LOS[k] || null)
}

/**
 * @param {EventTarget} doel waar de toets is ingedrukt
 * @return {boolean} of de gebruiker daar tekst aan het typen is
 */
export function inTekstveld(doel) {
	const el = doel
	if (!el || !el.tagName) {
		return false
	}
	return ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable === true
}
