// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Houd ruimte over voor gelijktijdige interactie met het postvak. Een nieuwe
 * periode breekt lopende verzoeken af en slaat de wachtende agenda's over.
 * Het resultaat behoudt de oorspronkelijke volgorde van de agenda's.
 *
 * @param {object[]} agendas te laden agenda's
 * @param {AbortSignal|undefined} signal afbreken bij navigatie
 * @param {(agenda: object) => Promise<unknown>} haal één aanvraag
 * @return {Promise<unknown[]>} resultaten, leeg bij afbreken
 */
export async function perAgenda(agendas, signal, haal) {
	const uit = new Array(agendas.length)
	let positie = 0
	const verwerk = async () => {
		while (positie < agendas.length && !signal?.aborted) {
			const index = positie++
			uit[index] = await haal(agendas[index])
		}
	}
	await Promise.all(Array.from({ length: Math.min(4, agendas.length) }, verwerk))
	return signal?.aborted ? [] : uit
}
