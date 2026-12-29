// SPDX-License-Identifier: AGPL-3.0-or-later
// Meerdere handtekeningen per account, met één standaard (sinds 1.5.0). Bewaard in een eigen voorkeur van
// OneSpace (HandtekeningController); de standaard gaat ook naar de accounthandtekening van Nextcloud
// Mail, zodat de gewone Mail-app hem gebruikt.
import { loadState } from '@nextcloud/initial-state'
import { reactive } from 'vue'
import * as api from './services/api.js'
import { t } from './services/l10n.js'
import { schoonHtml, tekstNaarHtml } from './services/tekst.js'

/** Grootte van alle handtekeningen samen (JSON-tekens); de server weigert boven 1,5 miljoen. */
export const MAX_TOTAAL = 1000000

const leeg = () => ({ versie: 1, accounts: {} })

/**
 * @param {string} tekst JSON
 * @return {object} geldige structuur (anders leeg)
 */
export function leesJson(tekst) {
	try {
		const d = JSON.parse(tekst || '{}')
		if (d && typeof d === 'object' && !Array.isArray(d) && d.accounts && typeof d.accounts === 'object' && !Array.isArray(d.accounts)) {
			return { versie: 1, ...d }
		}
	} catch {
		// onleesbaar: leeg beginnen; de accounthandtekening uit Mail komt dan terug als standaard
	}
	return leeg()
}

/** Gegevens uit de beginstatus van de pagina. */
function beginStand() {
	try {
		return loadState('onespace', 'handtekeningen', '{}')
	} catch {
		return '{}'
	}
}

export const hand = reactive({ data: leesJson(beginStand()) })

/**
 * Een accounthandtekening uit Mail (platte tekst of HTML) als veilige HTML.
 *
 * @param {string} h handtekening
 * @return {string}
 */
export function naarHtml(h) {
	const s = String(h || '').trim()
	if (!s) {
		return ''
	}
	return /<[a-z][\s\S]*>/i.test(s) ? schoonHtml(s) : tekstNaarHtml(s)
}

export const nieuwId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

/**
 * @param {number} accountId account
 * @return {{standaard: string|null, lijst: object[], mail: string}|null}
 */
export const vanAccount = (accountId) => hand.data.accounts[String(accountId)] || null

/**
 * @param {number} accountId account
 * @return {object[]} de handtekeningen van het account ({id, naam, html})
 */
export const lijstVan = (accountId) => vanAccount(accountId)?.lijst || []

/**
 * De standaardhandtekening van een account. Zonder eigen gegevens (nog niet bijgewerkt): de
 * accounthandtekening uit Mail.
 *
 * @param {object} account account uit de API
 * @return {{id: string, naam: string, html: string}|null}
 */
export function standaardVan(account) {
	if (!account) {
		return null
	}
	const e = vanAccount(account.id)
	if (!e) {
		const html = naarHtml(account.signature)
		return html ? { id: '1', naam: t('Standaard'), html } : null
	}
	return e.lijst.find((h) => h.id === e.standaard) || null
}

/**
 * Het blok voor in de opsteller. Het merkteken data-handtekening bevat het id van de handtekening.
 *
 * @param {{id: string, html: string}|null} h handtekening
 * @return {string} HTML (leeg zonder handtekening)
 */
export function blokHtml(h) {
	const html = schoonHtml(h?.html || '')
	if (!html.trim()) {
		return ''
	}
	const id = String(h.id || '1').replace(/[^\w-]/g, '')
	return `<div data-handtekening="${id || '1'}">-- <br>${html}</div>`
}

/**
 * Vergelijk de eigen gegevens met de accounthandtekeningen van Mail en werk ze bij. Niets gaat verloren:
 * de eerste keer wordt de accounthandtekening de standaard; is hij intussen in de Mail-app gewijzigd,
 * dan komt die versie erbij als standaard.
 *
 * @param {object} data gegevens (wordt aangepast)
 * @param {object[]} accounts accounts uit de API
 * @return {string[]} id's van de gewijzigde accounts
 */
export function werkBij(data, accounts) {
	const gewijzigd = []
	for (const a of accounts) {
		const sleutel = String(a.id)
		const sig = String(a.signature || '')
		let e = data.accounts[sleutel]
		if (!e || !Array.isArray(e.lijst)) {
			e = { standaard: null, lijst: [], mail: sig }
			const html = naarHtml(sig)
			if (html) {
				const id = nieuwId()
				e.lijst.push({ id, naam: t('Standaard'), html })
				e.standaard = id
			}
			data.accounts[sleutel] = e
			gewijzigd.push(sleutel)
			continue
		}
		if (sig === (e.mail || '')) {
			continue
		}
		if (!sig.trim()) {
			// In de Mail-app gewist: geen standaard meer (de handtekeningen zelf blijven)
			e.standaard = null
		} else {
			const html = naarHtml(sig)
			let h = e.lijst.find((x) => x.html === html || x.html === sig)
			if (!h) {
				h = { id: nieuwId(), naam: t('Uit de Mail-app'), html }
				e.lijst.push(h)
			}
			e.standaard = h.id
		}
		e.mail = sig
		gewijzigd.push(sleutel)
	}
	return gewijzigd
}

/**
 * Bewaar de gegevens van één account. Eerst vers lezen, zodat een ander tabblad of apparaat de andere
 * accounts niet kwijtraakt.
 *
 * @param {string[]} sleutels account-id's
 */
export async function bewaar(sleutels) {
	let vers
	try {
		vers = leesJson(await api.leesHandtekeningen())
	} catch {
		vers = leeg()
	}
	for (const s of sleutels) {
		if (hand.data.accounts[s]) {
			vers.accounts[s] = hand.data.accounts[s]
		}
	}
	for (const [s, e] of Object.entries(hand.data.accounts)) {
		if (!vers.accounts[s]) {
			vers.accounts[s] = e
		}
	}
	const tekst = JSON.stringify(vers)
	if (tekst.length > MAX_TOTAAL) {
		throw new Error(t('Alle handtekeningen samen zijn te groot. Gebruik kleinere afbeeldingen.'))
	}
	await api.bewaarHandtekeningen(tekst)
	hand.data = vers
}

/**
 * Bij het opstarten: eigen gegevens bijwerken met de accounthandtekeningen van Mail.
 *
 * @param {object[]} accounts accounts uit de API
 */
export async function startHandtekeningen(accounts) {
	const gewijzigd = werkBij(hand.data, accounts)
	if (gewijzigd.length) {
		try {
			await bewaar(gewijzigd)
		} catch {
			// Volgende keer opnieuw; in deze sessie werkt alles met de gegevens in het geheugen
		}
	}
}

/**
 * Schrijf de standaard van een account naar de accounthandtekening van Mail (als die anders is).
 *
 * @param {object} account account uit de API (signature wordt bijgewerkt)
 */
export async function naarMail(account) {
	const e = vanAccount(account.id)
	if (!e) {
		return
	}
	const html = e.lijst.find((h) => h.id === e.standaard)?.html || ''
	if (html === (e.mail || '') && html === (account.signature || '')) {
		return
	}
	await api.bewaarHandtekening(account.id, html)
	account.signature = html
	e.mail = html
}
