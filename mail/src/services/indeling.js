// SPDX-License-Identifier: AGPL-3.0-or-later
// Alleen de indeling mag een snelle herlaadactie in hetzelfde tabblad
// overleven. Geen accountgegevens, mapnummers, zoektermen of mailinhoud.
const maat = (min, max) => (v) => Number.isInteger(v) && v >= min && v <= max
const opties = {
	breedteMappen: maat(170, 460),
	breedteLijst: maat(280, 1000),
	hoogteLijst: maat(120, 900),
	leesvenster: (v) => ['rechts', 'onder', 'uit'].includes(v),
	dichtheid: (v) => ['compact', 'normaal', 'ruim'].includes(v),
	sorteerOp: (v) => ['datum', 'afzender', 'onderwerp'].includes(v),
	agendaPaneel: (v) => typeof v === 'boolean',
	gesprekken: (v) => typeof v === 'boolean',
	groeperen: (v) => typeof v === 'boolean',
}
const GELDIG = 120000

/**
 * Bewaar een keuze tot Nextcloud die heeft bevestigd. De normale opslag
 * bij de gebruiker blijft werken wanneer sessieopslag is geblokkeerd.
 *
 * @param {string} uid gebruiker binnen deze Nextcloud
 * @param {() => Storage} opslag toegang tot het huidige tabblad
 */
export function wachtendeIndeling(uid, opslag = () => window.sessionStorage) {
	const sleutel = 'onespace.mail.indeling.' + uid
	const waarden = {}
	const geldig = (k, v) => Object.hasOwn(opties, k) && opties[k](v)
	const schrijf = () => {
		if (!uid) {
			return
		}
		try {
			if (Object.keys(waarden).length) {
				opslag().setItem(sleutel, JSON.stringify({ tijd: Date.now(), waarden }))
			} else {
				opslag().removeItem(sleutel)
			}
		} catch {
			// Sessieopslag is optioneel.
		}
	}
	try {
		const vorig = uid && JSON.parse(opslag().getItem(sleutel))
		if (vorig) {
			const leeftijd = Date.now() - vorig.tijd
			if (leeftijd >= 0 && leeftijd < GELDIG) {
				for (const [k, v] of Object.entries(vorig.waarden || {})) {
					if (geldig(k, v)) {
						waarden[k] = v
					}
				}
			}
			if (!Object.keys(waarden).length) {
				schrijf()
			}
		}
	} catch {
		// De serverinstellingen volstaan bij een onleesbare waarde.
	}
	return {
		waarden,
		kies(k, v) {
			if (geldig(k, v)) {
				waarden[k] = v
				schrijf()
			}
		},
		bevestig(opgeslagen) {
			for (const [k, v] of Object.entries(waarden)) {
				if (opgeslagen[k] === v) {
					delete waarden[k]
				}
			}
			schrijf()
		},
	}
}
