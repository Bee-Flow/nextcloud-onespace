// SPDX-License-Identifier: AGPL-3.0-or-later
// Welke weergave (Mail of Agenda) actief is, het adres (#/mail, #/agenda/week/2026-11-19)
// en verzoeken van Mail aan de agenda (spring naar een dag, open het bewerkscherm).
import { reactive } from 'vue'
import { APPS, staat as mailStaat } from './store.js'

export const WEERGAVEN = APPS.calendarOnly ? ['agenda'] : (APPS.calendar ? ['mail', 'agenda'] : ['mail'])

export const schil = reactive({
	actief: WEERGAVEN[0],
	mailGeladen: false,
	/** De agenda wordt pas geladen als hij voor het eerst getoond wordt. */
	agendaGeladen: false,
	/** Laatste verzoek aan de agenda: { n, dag?: 'JJJJ-MM-DD', weergave?, nieuw?: object } */
	verzoek: null,
})

let teller = 0

/**
 * De laatst gekozen weergave, per apparaat (localStorage): zo schrijft wisselen tussen Mail en Agenda niet
 * naar de gedeelde voorkeuren (OR10). vk.app is de oude plek en geldt alleen nog als begin.
 */
const SLEUTEL = 'onespace.mail.weergave'

/**
 * @param {string} weergave actieve toepassing op dit apparaat
 */
function bewaarLaatste(weergave) {
	try {
		window.localStorage.setItem(SLEUTEL, weergave)
	} catch {
		// geen opslag (privévenster): dan begint OneSpace Mail de volgende keer gewoon met Mail
	}
}

/** Herstel de laatst gekozen toepassing voor dit apparaat. */
function laatsteWeergave() {
	try {
		return window.localStorage.getItem(SLEUTEL) || mailStaat.vk.app
	} catch {
		return mailStaat.vk.app
	}
}

/**
 * @return {string[]} delen van de hash na '#/'
 */
export function hashDelen() {
	return (window.location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean)
}

/**
 * @param {string} weergave 'mail' | 'agenda'
 * @param {boolean} [adres] ook het adres bijwerken
 */
export function kies(weergave, adres = true) {
	if (!WEERGAVEN.includes(weergave)) {
		return
	}
	schil.actief = weergave
	if (weergave === 'agenda') {
		schil.agendaGeladen = true
	} else {
		schil.mailGeladen = true
	}
	if (adres && weergave === 'mail') {
		zetHash('#/mail')
	}
	// De agenda zet zelf zijn adres (met weergave en datum)
	if (!APPS.calendarOnly) bewaarLaatste(weergave)
}

/**
 * @param {string} hash nieuw adresdeel
 */
export function zetHash(hash) {
	if (window.location.hash !== hash) {
		window.history.replaceState(null, '', window.location.pathname + window.location.search + hash)
	}
}

/**
 * Begintoestand: het adres wint, anders de laatst gekozen weergave.
 */
export function beginWeergave() {
	const eerste = hashDelen()[0]
	const laatste = laatsteWeergave()
	const w = WEERGAVEN.includes(eerste) ? eerste : (WEERGAVEN.includes(laatste) ? laatste : WEERGAVEN[0])
	kies(w, w === 'mail' && !/^#\/mail\/message\/\d+$/.test(window.location.hash))
}

/**
 * @param {Date} d lokale datum
 * @return {string} JJJJ-MM-DD
 */
export function isoDag(d) {
	const p = (x) => String(x).padStart(2, '0')
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/**
 * Open de agenda op een dag.
 *
 * @param {object} [opties] { dag: Date, weergave: 'dag'|'week'|'maand'|'lijst' }
 * @param {Date|string} [opties.dag] lokale datum of kalenderdag in agenda-tijdzone (JJJJ-MM-DD)
 * @param {string} [opties.weergave] weergave van de agenda
 * @param {object} [opties.open] { uid, begin: ISO-tijd }: deze afspraak meteen openen
 * @param {object} [opties.plan] tijd en duur voor een nieuw concept op de gekozen dag
 */
export function naarAgenda({ dag, weergave, open, plan } = {}) {
	const datum = typeof dag === 'string' ? dag : dag && isoDag(dag)
	schil.verzoek = { n: ++teller, dag: datum || null, weergave: weergave || null, open: open || null, plan }
	kies('agenda')
}

/**
 * Open het bewerkscherm van de agenda met vooraf ingevulde gegevens.
 *
 * @param {object} gegevens { titel, beschrijving, locatie, begin: Date, einde: Date }
 */
export function nieuweAfspraak(gegevens) {
	schil.verzoek = { n: ++teller, dag: isoDag(gegevens.begin), nieuw: gegevens }
	kies('agenda')
}
