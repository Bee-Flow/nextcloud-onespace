// SPDX-License-Identifier: AGPL-3.0-or-later
// Opvolgdatums. Ze staan op Message-ID (opvolgMail), want het bericht-id van Mail verandert bij verplaatsen,
// ongedaan maken en het hernoemen van een map. De oude lijst op bericht-id (opvolgen, t/m 1.3.0) wordt nog
// gelezen en meegeschreven, zodat een terugweg naar 1.3.0 de datums houdt.

/** Zoveel datums op Message-ID bewaren we hooguit; de oudste dagen vervallen het eerst. */
export const MAX_OPVOLG = 300

/**
 * @param {object} vk voorkeuren
 * @param {object} e bericht uit de lijst of het leesvenster
 * @return {{dag: string}|undefined}
 */
export function opvolgVan(vk, e) {
	return (e?.messageId && vk.opvolgMail?.[e.messageId]) || vk.opvolgen?.[e?.databaseId]
}

/**
 * @param {object} vk voorkeuren
 * @param {object} e bericht
 * @param {string} dag JJJJ-MM-DD
 */
export function zetOpvolg(vk, e, dag) {
	vk.opvolgen[e.databaseId] = { dag }
	if (!e.messageId || e.messageId.length > 300) {
		return
	}
	vk.opvolgMail[e.messageId] = { dag }
	const sleutels = Object.keys(vk.opvolgMail)
	if (sleutels.length > MAX_OPVOLG) {
		sleutels.filter((k) => k !== e.messageId)
			.sort((a, b) => String(vk.opvolgMail[a]?.dag).localeCompare(String(vk.opvolgMail[b]?.dag)))
			.slice(0, sleutels.length - MAX_OPVOLG)
			.forEach((k) => delete vk.opvolgMail[k])
	}
}

/**
 * De vlag is weg (of het bericht definitief): de datum vervalt.
 *
 * @param {object} vk voorkeuren
 * @param {object} e bericht
 */
export function wisOpvolg(vk, e) {
	delete vk.opvolgen[e.databaseId]
	if (e.messageId) {
		delete vk.opvolgMail[e.messageId]
	}
}

/**
 * Het bericht is verplaatst: het oude bericht-id bestaat niet meer, de datum blijft op Message-ID staan.
 *
 * @param {object} vk voorkeuren
 * @param {object} e bericht zoals het vóór het verplaatsen was
 */
export function verhuisOpvolg(vk, e) {
	neemOver(vk, e)
	if (e.messageId && vk.opvolgMail[e.messageId]) {
		delete vk.opvolgen[e.databaseId]
	}
}

/**
 * Datum die nog alleen op bericht-id staat (van 1.3.0) ook op Message-ID zetten.
 *
 * @param {object} vk voorkeuren
 * @param {object} e bericht
 * @return {boolean} is er iets overgenomen?
 */
export function neemOver(vk, e) {
	const oud = vk.opvolgen?.[e?.databaseId]
	if (!oud || !e.messageId || e.messageId.length > 300 || vk.opvolgMail[e.messageId]) {
		return false
	}
	vk.opvolgMail[e.messageId] = { ...oud }
	return true
}
