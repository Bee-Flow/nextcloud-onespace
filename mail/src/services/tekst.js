// SPDX-License-Identifier: AGPL-3.0-or-later
// Tekstbewerkingen voor lezen en opstellen. HTML van buiten gaat altijd eerst door DOMPurify.
import DOMPurify from 'dompurify'
import { isEigenBeeld } from './beeld.js'

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (k) => ESC[k])

/**
 * Schoont HTML op voor gebruik in de opsteller (plakken, handtekening, citaat). Geen scripts, geen
 * formulieren, geen externe bronnen behalve gewone links en afbeeldingen via http(s)/data/cid.
 *
 * @param {string} html ruwe HTML
 * @param {string[]} [extraAttributen] extra toegestane attributen
 * @return {string} veilige HTML
 */
export function schoonHtml(html, extraAttributen = []) {
	return DOMPurify.sanitize(String(html ?? ''), {
		FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'iframe', 'object', 'embed', 'svg', 'math', 'video', 'audio', 'link', 'meta', 'base'],
		FORBID_ATTR: ['srcset', 'ping', 'id', 'class'],
		ALLOW_DATA_ATTR: false,
		ADD_ATTR: extraAttributen,
	})
}

/**
 * Als schoonHtml, maar met behoud van de eigen merktekens voor handtekening en citaat.
 *
 * @param {string} html HTML voor in de opsteller
 * @return {string}
 */
export const schoonOpstelHtml = (html) => schoonHtml(html, ['data-handtekening', 'data-citaat', 'data-mp-bron'])

/** Plaatje dat in de opsteller de plek van een externe afbeelding inneemt (OP4): er wordt niets van buiten geladen. */
const VERVANGER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 120 60"><rect x="1" y="1" width="118" height="58" fill="#eee" stroke="#999" stroke-dasharray="4"/><path d="M40 44l14-18 10 12 6-7 10 13z" fill="#999"/><circle cx="74" cy="20" r="5" fill="#999"/></svg>')

const ontleed = (html) => new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')

/**
 * Het echte adres van een afbeelding. Mail vervangt externe adressen door zijn eigen proxy
 * (/apps/mail/proxy?...&src=...); die adressen mogen niet mee de deur uit.
 *
 * @param {string} url adres uit het bericht (al dan niet via de proxy)
 * @return {string|null} http(s)-adres, of null als het dat niet is
 */
export function afbeeldingBron(url) {
	try {
		let u = new URL(String(url || ''), 'https://leeg.invalid/')
		if (/\/apps\/mail\/proxy$/.test(u.pathname)) {
			u = new URL(u.searchParams.get('src') || '')
		}
		return ['http:', 'https:'].includes(u.protocol) && u.hostname !== 'leeg.invalid' ? u.href : null
	} catch {
		return null
	}
}

/**
 * Maakt van de HTML van een ontvangen of bewaard bericht HTML voor in de opsteller (OP4): externe
 * afbeeldingen worden een vervanger met het echte adres in data-mp-bron, zodat er niets van buiten
 * (trackers) geladen wordt; ingesloten afbeeldingen worden de tekst "[afbeelding: naam]". Adressen
 * van deze server blijven nergens staan.
 *
 * @param {string} html ongeschoonde HTML; wordt hier geschoond, vóór en na het ombouwen
 * @param {(id: string|null) => string} [tekstVan] krijgt het bijlage-id van een ingesloten afbeelding (of null), geeft de tekst
 * @param {boolean} [eigen] de HTML komt uit de eigen opsteller: de merktekens blijven staan
 * @param {(id: string|null) => string|null} [beeldVan] geeft voor een ingesloten afbeelding een eigen data:-URI
 *   (een heropend concept, 1.5.0); zonder die wordt het de tekst van tekstVan
 * @return {string} veilige HTML
 */
export function zonderExterneBronnen(html, tekstVan = () => '', eigen = false, beeldVan = () => null) {
	const eigenMerken = eigen ? ['data-handtekening', 'data-citaat', 'data-mp-bron'] : []
	// Een los document: er wordt niets uitgevoerd en niets geladen
	const doc = ontleed(schoonHtml(html, ['data-original-src', ...eigenMerken]))
	for (const el of doc.body.querySelectorAll('*')) {
		for (const naam of ['background', 'poster', ...(el.tagName === 'IMG' ? [] : ['src', 'srcset'])]) {
			el.removeAttribute(naam)
		}
		for (const eigenschap of [...(el.style || [])]) {
			if (eigenschap.startsWith('--') || /url\(|image\(|image-set\(|\\/i.test(el.style.getPropertyValue(eigenschap))) {
				el.style.removeProperty(eigenschap)
			}
		}
	}
	for (const img of doc.body.querySelectorAll('img')) {
		const src = (img.getAttribute('src') || '').trim()
		const origineel = img.getAttribute('data-mp-bron') || img.getAttribute('data-original-src')
		img.removeAttribute('data-original-src')
		const bijlage = /\/apps\/mail\/api\/messages\/\d+\/attachment\/([^/?#]+)/.exec(src)
		const bron = afbeeldingBron(origineel || src)
		if (!origineel && (bijlage || /^cid:/i.test(src))) {
			const id = bijlage ? decodeURIComponent(bijlage[1]) : null
			const eigenBeeld = beeldVan(id)
			if (eigenBeeld && isEigenBeeld(eigenBeeld)) {
				img.setAttribute('src', eigenBeeld)
				img.removeAttribute('data-cid')
			} else {
				img.replaceWith(doc.createTextNode(tekstVan(id)))
			}
		} else if (!origineel && /^data:/i.test(src)) {
			// Alleen png/jpeg/gif/webp als data:-URI blijven staan; svg en andere soorten niet (1.5.0)
			if (!isEigenBeeld(src)) {
				img.remove()
			}
		} else if (!bron || (!origineel && /\/mail\/img\/blocked-image\.png/.test(src))) {
			// Een door Mail tegengehouden volgpixel of een adres op deze server: niets om door te geven
			img.remove()
		} else {
			img.setAttribute('data-mp-bron', bron)
			img.setAttribute('src', VERVANGER)
			img.style.removeProperty('display')
		}
	}
	return schoonOpstelHtml(doc.body.innerHTML)
}

/**
 * HTML uit de opsteller zoals ze verzonden wordt: de vervangers zijn weer de echte afbeeldingen. Het
 * resultaat is alleen om te versturen of te bewaren en mag niet in de pagina.
 *
 * @param {string} html HTML uit de opsteller
 * @return {string}
 */
export function verzendHtml(html) {
	const doc = ontleed(schoonOpstelHtml(html))
	for (const img of doc.body.querySelectorAll('img[data-mp-bron]')) {
		const bron = afbeeldingBron(img.getAttribute('data-mp-bron'))
		if (bron) {
			img.setAttribute('src', bron)
		} else {
			img.remove()
		}
	}
	// Eigen afbeeldingen gaan als data:-URI mee (Mail maakt er cid-delen van); andere data:-URI's niet
	for (const img of doc.body.querySelectorAll('img:not([data-mp-bron])')) {
		const src = (img.getAttribute('src') || '').trim()
		if (/^data:/i.test(src) && !isEigenBeeld(src)) {
			img.remove()
		}
	}
	return schoonHtml(doc.body.innerHTML)
}

/**
 * Geplakte HTML voor de opsteller, zonder afbeeldingen die alleen op deze computer bestaan (OP7).
 *
 * @param {string} html HTML van het klembord
 * @return {{html: string, bruikbaar: boolean}} bruikbaar = er zit zichtbare tekst of een tabel in
 */
export function plakHtml(html) {
	// Afbeeldingen uit de eigen opsteller (een geknipt stuk) tellen als inhoud; een los webplaatje niet
	const eigen = [...ontleed(schoonHtml(html, ['data-mp-bron'])).body.querySelectorAll('img')].some((i) => i.hasAttribute('data-mp-bron') || isEigenBeeld(i.getAttribute('src')))
	// Net als bij een citaat: webafbeeldingen worden een vervanger, er wordt niets van buiten geladen (OP4)
	const doc = ontleed(zonderExterneBronnen(html, () => '', true))
	// Eigen afbeeldingen (data:-URI, png/jpeg/gif/webp) blijven; de rest weg
	doc.body.querySelectorAll('img:not([data-mp-bron])').forEach((img) => !isEigenBeeld(img.getAttribute('src')) && img.remove())
	const bruikbaar = eigen || Boolean(doc.body.textContent.trim() || doc.body.querySelector('table'))
	return { html: schoonHtml(doc.body.innerHTML, ['data-mp-bron']), bruikbaar }
}

/**
 * Alle zichtbare tekst zonder witruimte, om te vergelijken of twee berichten hetzelfde zijn.
 *
 * @param {string} html HTML
 * @return {string}
 */
export const kaleTekst = (html) => (ontleed(schoonHtml(html)).body.textContent || '').replace(/\s+/g, '')

/**
 * Zet de merktekens voor handtekening en citaat terug in een concept uit de map Concepten (OP9): de
 * mailserver bewaart ze niet.
 *
 * @param {string} html geschoonde HTML
 * @param {RegExp[]} kopregels patronen voor de regel boven een citaat
 * @return {string} veilige HTML
 */
export function merkDelen(html, kopregels) {
	const doc = ontleed(schoonOpstelHtml(html))
	const blokken = [...doc.body.querySelectorAll('p, div')].filter((el) => !el.closest('blockquote'))
	const kop = blokken.find((el) => !el.querySelector('p, div, blockquote') && kopregels.some((r) => r.test(el.textContent.trim())))
	// Alleen een handtekening vóór het citaat is die van de schrijver zelf
	const hand = blokken.find((el) => el.firstChild?.nodeType === 3 && el.firstChild.nodeValue.trim() === '--' && el.childNodes[1]?.nodeName === 'BR'
		&& (!kop || (el !== kop && !el.contains(kop) && Boolean(el.compareDocumentPosition(kop) & 4))))
	if (hand) {
		hand.setAttribute('data-handtekening', '1')
	}
	if (kop) {
		kop.setAttribute('data-citaat', '1')
		if (/^(BLOCKQUOTE|DIV)$/.test(kop.nextElementSibling?.tagName || '')) {
			kop.nextElementSibling.setAttribute('data-citaat', '1')
		}
	}
	return schoonOpstelHtml(doc.body.innerHTML)
}

/**
 * De platte-tekstbody van Mail terug naar echte platte tekst. Mail 5.13.2 stuurt die body niet als
 * tekst maar als HTML: ontsnapt (&amp;, &lt;) en met <a href>-links (Html::convertLinks +
 * HTMLPurifier). DOMParser voert geen scripts uit en laadt niets; het resultaat is weer ruwe tekst
 * en moet dus weer ontsnapt worden (tekstNaarHtml) voordat het in de pagina komt.
 *
 * @param {string} body inhoud.body van een bericht zonder HTML-deel
 * @return {string} platte tekst
 */
export function mailTekst(body) {
	return new DOMParser().parseFromString(String(body || ''), 'text/html').body.textContent || ''
}

/**
 * Platte tekst naar veilige HTML met klikbare links (webadressen en e-mailadressen, LI9).
 *
 * @param {string} tekst platte tekst
 * @return {string} HTML (alle tekst ontsnapt)
 */
export function tekstNaarHtml(tekst) {
	return escapeHtml(tekst)
		.replace(/(\bhttps?:\/\/[^\s<>"]+[^\s<>".,;:!?)])|(?<![\w.%+-])[a-z0-9][\w.%+-]*@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}\b/gi, (vondst, url) => (url
			? `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
			: `<a href="mailto:${encodeURIComponent(vondst).replace('%40', '@')}">${vondst}</a>`))
		.replace(/\r?\n/g, '<br>')
}

/**
 * HTML naar platte tekst (voor het tekstdeel van een bericht en voor controles).
 *
 * @param {string} html HTML uit de opsteller
 * @return {string}
 */
export function htmlNaarTekst(html) {
	const doc = new DOMParser().parseFromString(`<body>${schoonHtml(html)}</body>`, 'text/html')
	const blokken = new Set(['P', 'DIV', 'LI', 'TR', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'UL', 'OL', 'PRE'])
	const loop = (knoop, citaat) => {
		let uit = ''
		for (const k of knoop.childNodes) {
			if (k.nodeType === 3) {
				uit += k.nodeValue.replace(/\s+/g, ' ')
			} else if (k.nodeType === 1) {
				if (k.tagName === 'BR') {
					uit += '\n'
					continue
				}
				let binnen = loop(k, citaat || k.tagName === 'BLOCKQUOTE')
				if (k.tagName === 'A' && k.getAttribute('href') && !binnen.includes(k.getAttribute('href')) && /^https?:/.test(k.getAttribute('href'))) {
					binnen += ` (${k.getAttribute('href')})`
				}
				if (k.tagName === 'LI') {
					binnen = '- ' + binnen
				}
				if (k.tagName === 'UL' || k.tagName === 'OL') {
					// Lijstpunten onder elkaar, zonder witregels ertussen
					binnen = binnen.replace(/\n+(?=- )/g, '\n')
				}
				if (k.tagName === 'BLOCKQUOTE') {
					binnen = binnen.trim().split('\n').map((r) => '> ' + r).join('\n')
				}
				uit += blokken.has(k.tagName) ? `\n${binnen}\n` : binnen
			}
		}
		return uit
	}
	return loop(doc.body, false).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

const BIJLAGE_WOORDEN = /\b(bijlagen?|bijgevoegd|bijgesloten|meegestuurd|attach(?:ed|ment|ments)?|enclosed)\b/i

/**
 * Noemt de eigen tekst (zonder citaat en handtekening) een bijlage?
 *
 * @param {string} html HTML uit de opsteller
 * @param {string} onderwerp onderwerp
 * @return {boolean}
 */
export function noemtBijlage(html, onderwerp = '') {
	// Alleen ontleden om de tekst te lezen; er komt niets van in de pagina
	const doc = new DOMParser().parseFromString(`<body>${schoonOpstelHtml(html)}</body>`, 'text/html')
	doc.body.querySelectorAll('blockquote, [data-handtekening], [data-citaat]').forEach((el) => el.remove())
	return BIJLAGE_WOORDEN.test(doc.body.textContent || '') || BIJLAGE_WOORDEN.test(onderwerp.replace(/^((re|fw|fwd|antw|doorst):\s*)+/i, ''))
}

/**
 * @param {string} onderwerp oorspronkelijk onderwerp
 * @param {string} voorvoegsel 'Re' of 'Fwd'
 * @return {string} onderwerp met precies één voorvoegsel
 */
export function metVoorvoegsel(onderwerp, voorvoegsel) {
	const kaal = String(onderwerp || '').replace(/^((re|fw|fwd|antw|doorst|aw)\s*:\s*)+/i, '').trim()
	return `${voorvoegsel}: ${kaal}`
}

const ADRES = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]+$/

/**
 * @param {string} s tekst
 * @return {boolean} of het een geldig e-mailadres lijkt
 */
export const isAdres = (s) => ADRES.test(String(s || '').trim())

/**
 * Leest "Naam <adres>", "adres" of een lijst gescheiden door komma's/puntkomma's. Een komma tussen
 * aanhalingstekens of in een naam ("Jansen, Piet <piet@x.nl>") scheidt niet.
 *
 * @param {string} invoer getypte of geplakte tekst
 * @return {{adressen: {label: string, email: string}[], ongeldig: string[]}} geldige adressen en wat er overblijft (OP5)
 */
export function ontleedAdressen(invoer) {
	const delen = (String(invoer || '').match(/(?:"[^"\n]*"|[^;,\n])+/g) || []).map((d) => d.trim()).filter(Boolean)
	const adressen = []
	const ongeldig = []
	for (let i = 0; i < delen.length; i++) {
		let s = delen[i]
		if (/^[^@<>"]+$/.test(s) && /^[^@<>"]+<[^<>]+>$/.test(delen[i + 1] || '')) {
			s = `${s}, ${delen[++i]}`
		}
		const m = /^"?([^"<]*?)"?\s*<([^<>]+)>$/.exec(s)
		const email = (m ? m[2] : s).trim()
		if (isAdres(email)) {
			adressen.push({ label: (m && m[1].trim()) || email, email })
		} else {
			ongeldig.push(s)
		}
	}
	return { adressen, ongeldig }
}

/**
 * @param {string} invoer getypte of geplakte tekst
 * @return {{label: string, email: string}[]} alleen de geldige adressen
 */
export const leesAdressen = (invoer) => ontleedAdressen(invoer).adressen

/**
 * Ontleedt een mailto-link (LI9).
 *
 * @param {string} href de link
 * @return {{to: object[], cc: object[], bcc: object[], onderwerp: string, tekst: string}|null} null als het geen mailto-link is
 */
export function ontleedMailto(href) {
	const m = /^\s*mailto:([^?#]*)(?:\?([^#]*))?/i.exec(String(href || ''))
	if (!m) {
		return null
	}
	const lees = (s) => {
		try {
			return decodeURIComponent(s)
		} catch {
			return s
		}
	}
	const uit = { to: leesAdressen(lees(m[1])), cc: [], bcc: [], onderwerp: '', tekst: '' }
	for (const deel of (m[2] || '').split(/&(?:amp;)?/)) {
		const [naam, ...rest] = deel.split('=')
		// In een mailto-link is een plusteken gewoon een plusteken (RFC 6068)
		const waarde = lees(rest.join('='))
		const sleutel = lees(naam).toLowerCase()
		if (['to', 'cc', 'bcc'].includes(sleutel)) {
			uit[sleutel].push(...leesAdressen(waarde))
		} else if (sleutel === 'subject') {
			uit.onderwerp = waarde.replace(/[\r\n]+/g, ' ')
		} else if (sleutel === 'body') {
			uit.tekst = waarde
		}
	}
	return uit
}

/**
 * Initialen voor een avatar-rondje.
 *
 * @param {string} naam naam of adres
 * @return {string} één of twee hoofdletters
 */
export function initialen(naam) {
	const s = String(naam || '?').replace(/[<"'(].*$/, '').trim() || '?'
	const delen = s.includes('@') ? [s] : s.split(/\s+/)
	const eerste = delen[0][0] || '?'
	const laatste = delen.length > 1 ? delen[delen.length - 1][0] : ''
	return (eerste + laatste).toUpperCase()
}

/**
 * Vaste, rustige kleur bij een naam (voor avatar-rondjes), uit het themapalet onafhankelijk.
 *
 * @param {string} sleutel naam of adres
 * @return {string} hsl-kleur
 */
export function kleurVan(sleutel) {
	let h = 0
	for (const teken of String(sleutel || '')) {
		h = (h * 31 + teken.charCodeAt(0)) % 360
	}
	return `hsl(${h} 45% 42%)`
}

/**
 * @param {number} bytes grootte
 * @return {string} leesbare grootte
 */
export function grootte(bytes) {
	if (!bytes && bytes !== 0) {
		return ''
	}
	if (bytes < 1024) {
		return `${bytes} B`
	}
	if (bytes < 1024 * 1024) {
		return `${Math.round(bytes / 1024)} kB`
	}
	return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

/**
 * Mag een koppeling uit een contactkaartje als link getoond worden? Alleen http(s), tel: of een pad
 * op deze server. Tabs en regeleinden worden door de browser genegeerd ("/\t/evil.test" wordt
 * "//evil.test"), dus die moeten er eerst uit zijn; een pad moet na het oplossen hier blijven.
 *
 * @param {string} link te controleren adres
 * @param {string} [origin] eigen origin (standaard die van de pagina)
 * @return {boolean}
 */
export function veiligeLink(link, origin = globalThis.location?.origin) {
	const l = String(link || '')
	if (!l || /[\t\n\r]/.test(l) || /^mailto:/i.test(l)) {
		return false
	}
	if (/^(https?:\/\/|tel:)/i.test(l)) {
		return true
	}
	if (!l.startsWith('/') || /^\/[/\\]/.test(l) || !origin) {
		return false
	}
	try {
		return new URL(l, origin).origin === origin
	} catch {
		return false
	}
}
