// SPDX-License-Identifier: AGPL-3.0-or-later
// Voorkeuren van twee open tabbladen of apparaten samenvoegen (OR10).

/** Voorkeuren die per sleutel samengevoegd worden in plaats van als geheel. */
const PER_SLEUTEL = ['opvolgen', 'opvolgMail']

/**
 * Voeg de wijzigingen van dit tabblad (t.o.v. `basis`) samen met de verse voorkeuren van de server,
 * zodat een ander tabblad of apparaat niet overschreven wordt (OR10).
 *
 * @param {object} basis laatst gelezen of geschreven toestand
 * @param {object} mijn huidige toestand in dit tabblad
 * @param {object} vers toestand op de server
 * @return {object}
 */
export function voegVoorkeurenSamen(basis, mijn, vers) {
	const uit = { ...vers }
	const gelijk = (a, b) => JSON.stringify(a) === JSON.stringify(b)
	for (const k of Object.keys(mijn)) {
		if (gelijk(mijn[k], basis[k])) {
			continue
		}
		if (PER_SLEUTEL.includes(k)) {
			const o = { ...(vers[k] || {}) }
			for (const id of new Set([...Object.keys(basis[k] || {}), ...Object.keys(mijn[k] || {})])) {
				if (!gelijk((mijn[k] || {})[id], (basis[k] || {})[id])) {
					if ((mijn[k] || {})[id] === undefined) {
						delete o[id]
					} else {
						o[id] = mijn[k][id]
					}
				}
			}
			uit[k] = o
		} else if (Array.isArray(mijn[k]) && Array.isArray(basis[k])) {
			const erbij = mijn[k].filter((x) => !basis[k].includes(x))
			const eraf = basis[k].filter((x) => !mijn[k].includes(x))
			const lijst = (Array.isArray(vers[k]) ? vers[k] : []).filter((x) => !eraf.includes(x))
			uit[k] = [...lijst, ...erbij.filter((x) => !lijst.includes(x))]
		} else {
			uit[k] = mijn[k]
		}
	}
	return uit
}
