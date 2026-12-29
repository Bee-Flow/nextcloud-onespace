// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Plaatsing van afspraken in het raster: overlappende afspraken naast
 * elkaar, en hele-dag-afspraken in rijen.
 */

/**
 * Verdeel tijdsblokken van één dag over kolommen.
 *
 * @param {Array<{van: number, tot: number}>} blokken blokken (minuten of ms), wordt niet aangepast
 * @return {Array<{blok: object, kolom: number, kolommen: number, breedte: number}>}
 */
export function verdeelKolommen(blokken) {
	const gesorteerd = blokken
		.map((blok) => ({ blok, van: blok.van, tot: Math.max(blok.tot, blok.van + 1) }))
		.sort((a, b) => a.van - b.van || b.tot - a.tot)
	const uit = []
	let groep = []
	let groepEinde = -Infinity

	const sluitGroep = () => {
		const kolommen = groep.reduce((m, g) => Math.max(m, g.kolom + 1), 0)
		for (const g of groep) {
			// verbreed naar rechts zolang daar niets overlapt
			let breedte = 1
			for (let k = g.kolom + 1; k < kolommen; k++) {
				const botst = groep.some((a) => a.kolom === k && a.van < g.tot && a.tot > g.van)
				if (botst) {
					break
				}
				breedte++
			}
			uit.push({ blok: g.blok, kolom: g.kolom, kolommen, breedte })
		}
		groep = []
	}

	for (const item of gesorteerd) {
		if (groep.length && item.van >= groepEinde) {
			sluitGroep()
			groepEinde = -Infinity
		}
		const bezet = new Set(groep.filter((g) => g.tot > item.van).map((g) => g.kolom))
		let kolom = 0
		while (bezet.has(kolom)) {
			kolom++
		}
		groep.push({ ...item, kolom })
		groepEinde = Math.max(groepEinde, item.tot)
	}
	if (groep.length) {
		sluitGroep()
	}
	return uit
}

/**
 * Verdeel balken (met begin- en eindkolom) over rijen.
 *
 * @param {Array<{van: number, tot: number}>} balken van/tot in kolomindex, tot exclusief
 * @return {Array<{balk: object, rij: number}>}
 */
export function verdeelRijen(balken) {
	const rijen = []
	const uit = []
	const gesorteerd = [...balken].sort((a, b) => a.van - b.van || (b.tot - b.van) - (a.tot - a.van))
	for (const balk of gesorteerd) {
		let rij = 0
		while (rijen[rij] && rijen[rij].some((b) => b.van < balk.tot && b.tot > balk.van)) {
			rij++
		}
		(rijen[rij] ||= []).push(balk)
		uit.push({ balk, rij })
	}
	return uit
}
