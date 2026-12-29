// SPDX-License-Identifier: AGPL-3.0-or-later
// Bouwt de filtertekst die /apps/mail/api/messages begrijpt (zie FilterStringParser in Mail 5.13.2):
// losse "sleutel:waarde"-delen gescheiden door spaties; waarden zijn URL-gecodeerd.

const c = (waarde) => encodeURIComponent(String(waarde).trim().replace(/[\uD800-\uDFFF]/gu, '\uFFFD'))

/**
 * Groepeer alleen gelijke eerste pagina's, altijd per account. Beperk ook
 * het totale aantal resultaten per verzoek bij de ruimere sorteermodus.
 *
 * @param {object[]} bronnen gesorteerde zoekbronnen met mapId, accountId, filter en cursor
 * @param {number} limiet aantal resultaten per map
 * @param {boolean} tekst zoekfase die ook de mailserver nodig heeft
 * @return {object[]} verzoeken in volgorde van de eerste map
 */
export function zoekGroepen(bronnen, limiet, tekst) {
	const max = Math.min(tekst ? 4 : 8, Math.floor(400 / limiet))
	const open = new Map()
	const groepen = []
	for (const { accountId, mapId, filter, cursor } of bronnen) {
		const sleutel = JSON.stringify([accountId, filter])
		const bundel = accountId && filter && (cursor === null || cursor === undefined)
		let groep = bundel && open.get(sleutel)
		if (!groep || groep.mappen.length >= max) {
			groep = { accountId, mappen: [], filter, limiet }
			groepen.push(groep)
			if (bundel) {
				open.set(sleutel, groep)
			}
		}
		groep.mappen.push(mapId)
	}
	return groepen
}

/**
 * Grote IMAP-resultaten komen soms in meerdere blokken terug, elk met
 * een eigen limiet. Orden eerst het geheel voor de tijdcursor van Mail.
 *
 * @param {object[]} berichten opgehaalde resultaten
 * @param {boolean} oplopend oudste eerst
 * @return {object[]} hooguit één pagina, inclusief gelijke tijden aan de grens
 */
export function tekstPagina(berichten, oplopend) {
	if (berichten.length <= 100) {
		return berichten
	}
	const teken = oplopend ? 1 : -1
	const rij = [...berichten].sort((a, b) => teken * (a.dateInt - b.dateInt || a.databaseId - b.databaseId))
	let tot = 100
	while (tot < rij.length && rij[tot].dateInt === rij[tot - 1].dateInt) {
		tot++
	}
	return rij.slice(0, tot)
}

/**
 * Losse zoekwoorden uit de vrije tekst (ZO3). Tekst tussen aanhalingstekens blijft één woordgroep;
 * losse letters tellen niet mee (behalve als dat alles is).
 *
 * @param {string} tekst vrije tekst
 * @return {string[]} woorden zoals getypt (zonder aanhalingstekens)
 */
export function woorden(tekst) {
	const uit = []
	const re = /"([^"]+)"|(\S+)/g
	let m
	while ((m = re.exec(String(tekst || ''))) !== null) {
		const w = (m[1] ?? m[2]).replace(/"/g, '').trim()
		if (w) {
			uit.push(w)
		}
	}
	const lang = uit.filter((w) => w.length > 1)
	return lang.length ? lang : uit
}

/**
 * Kleine letters, zonder accenten (voor vergelijken in OneSpace Mail zelf).
 *
 * @param {string} x te vergelijken tekst
 */
export const kaal = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const VELDEN = new Map([
	['van', 'van'],
	['from', 'van'],
	['aan', 'aan'],
	['to', 'aan'],
	['onderwerp', 'onderwerp'],
	['subject', 'onderwerp'],
	['vanaf', 'vanaf'],
	['since', 'vanaf'],
	['tot', 'tot'],
	['until', 'tot'],
])

/**
 * @param {string} s mogelijke ISO-datum
 */
function isDatum(s) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s < '0100-01-01') {
		return false
	}
	const datum = new Date(s + 'T00:00:00Z')
	return Number.isFinite(datum.valueOf()) && datum.toISOString().slice(0, 10) === s
}

/**
 * Zet complete veldopdrachten om in dezelfde filters als het zoekpaneel.
 * Onbekende termen, URL's en aangehaalde woorden blijven gewone tekst.
 *
 * @param {string} invoer de invoer in de zoekbalk
 * @return {{tekst: string, velden: object}} vrije tekst en gevonden filters
 */
export function leesZoekregel(invoer) {
	const velden = {}
	const rest = []
	for (const deel of invoer.match(/(?:[a-z]+:)?"[^"]*"(?=\s|$)|\S+/giu) || []) {
		const match = /^([a-z]+):(?:"([^"]+)"|([^"\s]+))$/iu.exec(deel)
		const veld = VELDEN.get(match?.[1].toLowerCase())
		const waarde = (match?.[2] || match?.[3] || '').trim()
		if (/^(heeft:bijlage|has:attachment)$/i.test(deel)) {
			velden.bijlage = true
		} else if (veld && waarde && !velden[veld] && (!['vanaf', 'tot'].includes(veld) || isDatum(waarde))) {
			velden[veld] = waarde
		} else {
			rest.push(deel)
		}
	}
	return { tekst: Object.keys(velden).length ? rest.join(' ') : invoer, velden }
}

/**
 * Markeer letterlijk gevonden woorden, ook in samengestelde Unicode-tekens.
 * Geen HTML, geen patroon uit gebruikersinvoer. Overlap wordt samengevoegd.
 *
 * @param {string} tekst zichtbare tekst
 * @param {string[]} termen zoektermen
 * @return {Array<{tekst: string, raak: boolean}>} delen van de oorspronkelijke tekst
 */
export function markeerTekst(tekst, termen) {
	const s = String(tekst ?? '')
	const gewoon = [{ tekst: s, raak: false }]
	if (!s || !termen.length) {
		return gewoon
	}
	const bron = kaal(s)
	const tref = new Set(termen.slice(0, 24).map(kaal).filter((w) => w && bron.includes(w)))
	if (!tref.size) {
		return gewoon
	}
	const masker = new Uint8Array(bron.length)
	for (const woord of tref) {
		let i = 0
		while ((i = bron.indexOf(woord, i)) >= 0) {
			masker.fill(1, i, i + woord.length)
			i += woord.length
		}
	}
	const uit = []
	// In de meeste teksten is de positie in de zoektekst gelijk aan
	// die in de bron. Knip dan in één keer bij de woordgrenzen, zonder
	// elk teken van een lange mail apart te normaliseren of te kopiëren.
	if (bron.length === s.length && !/[\u0300-\u036f]/.test(s)) {
		let begin = 0
		for (let i = 1; i <= masker.length; i++) {
			if (masker[i] !== masker[begin]) {
				uit.push({ tekst: s.slice(begin, i), raak: Boolean(masker[begin]) })
				begin = i
			}
		}
		return uit
	}
	let pos = 0
	for (const teken of s) {
		const lengte = kaal(teken).length
		const raak = lengte ? Boolean(masker[pos]) : Boolean(uit.at(-1)?.raak)
		if (uit.at(-1)?.raak === raak) {
			uit.at(-1).tekst += teken
		} else {
			uit.push({ tekst: teken, raak })
		}
		pos += lengte
	}
	return uit
}

/**
 * Het langste woord gaat naar Mail; de rest filtert OneSpace Mail zelf (Mail kent alleen een exacte woordgroep).
 *
 * @param {string[]} ws woorden uit de vrije tekst
 */
const langste = (ws) => ws.reduce((a, b) => (b.length > a.length ? b : a), '')

/**
 * Komt elk woord voor in onderwerp, afzender, ontvangers of voorbeeldtekst van het bericht?
 *
 * @param {object} e bericht (envelope van Mail)
 * @param {string[]} ws woorden (zie woorden())
 * @return {boolean}
 */
export function pastBijWoorden(e, ws) {
	const mensen = [...(e.from || []), ...(e.to || []), ...(e.cc || []), ...(e.bcc || [])].flatMap((a) => [a.label, a.email])
	const hooiberg = kaal([e.subject, e.previewText, ...mensen].filter(Boolean).join('\n'))
	return ws.every((w) => hooiberg.includes(kaal(w)))
}

/**
 * Is het bericht gericht aan (Aan of CC) een van deze adressen?
 *
 * @param {object} e bericht
 * @param {string[]} adressen eigen adressen
 * @return {boolean}
 */
export function aanMijPast(e, adressen) {
	const mijn = adressen.map((a) => String(a).toLowerCase())
	return [...(e.to || []), ...(e.cc || [])].some((a) => mijn.includes(String(a.email || '').toLowerCase()))
}

/**
 * @param {object} z zoekopdracht
 * @param {string} [z.tekst] vrije tekst
 * @param {string} [z.van] afzender
 * @param {string} [z.aan] ontvanger
 * @param {string} [z.onderwerp] onderwerp
 * @param {boolean} [z.bijlage] alleen met bijlage
 * @param {string} [z.vanaf] JJJJ-MM-DD
 * @param {string} [z.tot] JJJJ-MM-DD (tot en met)
 * @param {boolean} [z.ongelezen] alleen ongelezen
 * @param {boolean} [z.vlag] alleen met vlag
 * @param {string} [z.aanMij] eigen adres: alleen berichten aan mij
 * @param {string} [z.tabblad] 'prioriteit' | 'overige'
 * @param {string} [z.label] imap-label van een categorie
 * @param {boolean} [z.inTekst] vrije tekst ook in de berichttekst zoeken
 * @return {string} filtertekst, leeg als er niets te filteren valt
 */
export function bouwFilter(z = {}) {
	const delen = []
	const vlaggen = []
	const tekst = (z.tekst || '').trim()
	const sleutel = langste(woorden(tekst))
	const metVelden = Boolean(z.van || z.aan || z.onderwerp)
	const alleenTekst = Boolean(sleutel) && !metVelden
	if (alleenTekst) {
		// Alleen vrije tekst: zoek in onderwerp, afzender en ontvanger (één van de drie is genoeg).
		// Bij meer woorden gaat alleen het langste woord naar Mail; de rest filtert OneSpace Mail (ZO3).
		// body: hoort hier NIET bij: Mail combineert dat fout met de andere velden (zie bouwTekstFilter)
		delen.push(`subject:${c(sleutel)}`, `from:${c(sleutel)}`, `to:${c(sleutel)}`)
		delen.push('match:anyof')
	} else if (sleutel && !z.onderwerp) {
		// Vrije tekst samen met van/aan: alles moet kloppen, de vrije tekst telt als onderwerp. Met een
		// onderwerp erbij niet: twee subject:-waarden voegt Mail samen met OF (ZO6); dan filtert OneSpace Mail zelf
		delen.push(`subject:${c(sleutel)}`)
	}
	if (z.van) {
		delen.push(`from:${c(z.van)}`)
	}
	if (z.aan) {
		delen.push(`to:${c(z.aan)}`)
	}
	if (z.onderwerp) {
		delen.push(`subject:${c(z.onderwerp)}`)
	}
	// "Aan mij" met alleen vrije tekst kan niet in het anyof-filter (dan wordt het "of aan mij"; ZO6):
	// dat filtert OneSpace Mail zelf (aanMijPast)
	if (z.aanMij && !z.aan && !alleenTekst) {
		delen.push(`to:${c(z.aanMij)}`)
	}
	if (metVelden || (z.aanMij && !alleenTekst)) {
		delen.push('match:allof')
	}
	if (z.ongelezen) {
		delen.push('is:unread')
	}
	if (z.vlag) {
		delen.push('is:starred')
	}
	if (z.bijlage) {
		vlaggen.push('attachments')
	}
	if (vlaggen.length) {
		delen.push(`flags:${vlaggen.join(',')}`)
	}
	if (z.tabblad === 'prioriteit') {
		delen.push('is:pi-important')
	} else if (z.tabblad === 'overige') {
		delen.push('is:pi-other')
	}
	if (z.label) {
		delen.push(`tags:${c(z.label)}`)
	}
	const dag = (iso, eind) => {
		const [j, m, d] = iso.split('-').map(Number)
		return Math.floor(new Date(j, m - 1, d + (eind ? 1 : 0)).getTime() / 1000) - (eind ? 1 : 0)
	}
	if (z.vanaf) {
		delen.push(`start:${dag(z.vanaf, false)}`)
	}
	if (z.tot) {
		delen.push(`end:${dag(z.tot, true)}`)
	}
	return delen.join(' ')
}

/**
 * Apart filter om de vrije tekst in de berichttekst te zoeken. Mail 5.13.2 zet body: als
 * "uid IN (imap-treffers)" naast de andere velden en knipt dat per 1000 uids; samen met subject/from/to
 * in één anyof-filter geeft dat 0 of te veel treffers. Daarom een eigen verzoek met body: per woord
 * (de mailserver combineert die met EN), plus van/aan met allof (ZO6). Nooit subject: erbij: dat hangt
 * Mail met OF aan de berichttekst; een onderwerp filtert OneSpace Mail zelf.
 *
 * @param {object} z zoekopdracht (zie bouwFilter)
 * @return {string} filtertekst, leeg als er geen (of te weinig) vrije tekst is
 */
export function bouwTekstFilter(z = {}) {
	const tekst = (z.tekst || '').trim()
	// Pas vanaf 3 tekens: elke body:-zoektocht is een eigen IMAP-verbinding (ZO5)
	if (tekst.length < 3) {
		return ''
	}
	const delen = woorden(tekst).map((w) => `body:${c(w)}`)
	if (z.van) {
		delen.push(`from:${c(z.van)}`)
	}
	if (z.aan) {
		delen.push(`to:${c(z.aan)}`)
	} else if (z.aanMij) {
		delen.push(`to:${c(z.aanMij)}`)
	}
	if (z.van || z.aan || z.aanMij) {
		delen.push('match:allof')
	}
	const rest = bouwFilter({ ...z, tekst: '', van: '', aan: '', onderwerp: '', aanMij: '' })
	return [...delen, rest].filter(Boolean).join(' ')
}

/**
 * @param {object} z zoekopdracht (zie bouwFilter)
 * @return {boolean} of er op iets gezocht wordt (los van tabblad en snelfilters)
 */
export function zoektIets(z = {}) {
	return Boolean((z.tekst || '').trim() || z.van || z.aan || z.onderwerp || z.bijlage || z.vanaf || z.tot)
}
