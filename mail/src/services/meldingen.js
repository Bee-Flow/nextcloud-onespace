// SPDX-License-Identifier: AGPL-3.0-or-later
// Korte meldingen onderin beeld (met optionele actieknop, bijvoorbeeld "Ongedaan maken").
import { reactive } from 'vue'

export const meldingen = reactive([])
let teller = 0

/**
 * @param {string} tekst de melding
 * @param {object} [opties] { soort: 'info'|'fout'|'goed', actie: { tekst, doe }, duur: ms (0 = blijft), aftellen: s }
 * @return {object} de melding, met sluit()
 */
export function meld(tekst, opties = {}) {
	const m = reactive({
		id: ++teller,
		tekst,
		soort: opties.soort || 'info',
		actie: opties.actie || null,
		aftellen: opties.aftellen || 0,
		sluit() {
			clearTimeout(m.timer)
			clearInterval(m.tik)
			const i = meldingen.findIndex((x) => x.id === m.id)
			if (i >= 0) {
				meldingen.splice(i, 1)
			}
		},
	})
	const duur = opties.duur ?? (m.soort === 'fout' ? 9000 : 5000)
	if (duur > 0) {
		m.timer = setTimeout(m.sluit, duur)
	}
	if (m.aftellen) {
		m.tik = setInterval(() => {
			m.aftellen = Math.max(0, m.aftellen - 1)
		}, 1000)
	}
	meldingen.push(m)
	if (meldingen.length > 4) {
		meldingen[0].sluit()
	}
	return m
}

export const meldFout = (tekst) => meld(tekst, { soort: 'fout' })
