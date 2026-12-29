// SPDX-License-Identifier: AGPL-3.0-or-later
// Het weekpaneel en uitnodigingen hebben al bij de start van Mail de
// tijdzone en zichtbaarheid nodig. De volledige kalender kan later laden.
import { loadState } from '@nextcloud/initial-state'
import { ref } from 'vue'

/**
 * @param {string} sleutel naam van de beginwaarde
 * @param {unknown} standaard waarde als hij ontbreekt
 * @return {unknown}
 */
export function begin(sleutel, standaard) {
	try {
		return loadState('onespace', sleutel) ?? standaard
	} catch {
		return standaard
	}
}

/**
 *
 */
function leesVoorkeuren() {
	try {
		const waarde = JSON.parse(begin('agendaVoorkeuren', '{}'))
		return waarde && typeof waarde === 'object' && !Array.isArray(waarde) ? waarde : {}
	} catch {
		return {}
	}
}

export const voorkeuren = leesVoorkeuren()
export const verborgenAgendas = ref(Array.isArray(voorkeuren.verborgen) ? voorkeuren.verborgen.filter((pad) => typeof pad === 'string') : [])
export const tijdzone = begin('tijdzone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
