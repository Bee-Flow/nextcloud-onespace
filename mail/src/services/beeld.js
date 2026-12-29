// SPDX-License-Identifier: AGPL-3.0-or-later
// Afbeeldingen in de tekst van een bericht of handtekening (sinds 1.5.0). Ze gaan als data:-URI in de
// HTML; Nextcloud Mail maakt er bij verzenden ingesloten delen (multipart/related, cid:) van.

/** Alleen gewone pixelafbeeldingen. Geen SVG: dat kan scripts en verwijzingen naar buiten bevatten. */
export const TOEGESTAAN = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

/** Grenzen voor een bericht en voor een handtekening. */
export const GRENZEN = {
	bericht: { breed: 1600, perStuk: 1.5 * 1024 * 1024, totaal: 4 * 1024 * 1024, kwaliteit: 0.82 },
	handtekening: { breed: 600, perStuk: 200 * 1024, totaal: 300 * 1024, kwaliteit: 0.85 },
}

/** Een bestand groter dan dit wordt niet eens geopend. */
export const MAX_BESTAND = 20 * 1024 * 1024

const DATA_URI = /^data:(image\/(?:png|jpeg|gif|webp));base64,[a-z0-9+/=\s]+$/i

/**
 * @param {string} src waarde van een src-attribuut
 * @return {boolean} een eigen, toegestane afbeelding als data:-URI
 */
export const isEigenBeeld = (src) => DATA_URI.test(String(src || '').trim())

/**
 * @param {string} src data:-URI
 * @return {number} aantal bytes van de afbeelding zelf
 */
export function bytesVan(src) {
	const b64 = String(src || '').split(',')[1] || ''
	const schoon = b64.replace(/\s/g, '')
	return Math.floor(schoon.length * 3 / 4) - (schoon.endsWith('==') ? 2 : schoon.endsWith('=') ? 1 : 0)
}

/**
 * Samen hoeveel bytes aan eigen afbeeldingen in deze HTML staan.
 *
 * @param {string|Element} html HTML of een element
 * @return {number}
 */
export function beeldBytes(html) {
	let el = html
	if (typeof html === 'string') {
		el = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body
	}
	return [...el.querySelectorAll('img')].map((i) => i.getAttribute('src') || '').filter(isEigenBeeld).reduce((s, x) => s + bytesVan(x), 0)
}

/**
 * Herkent het echte soort bestand aan de eerste bytes (de extensie en het opgegeven type tellen niet).
 *
 * @param {Uint8Array} b eerste bytes
 * @return {string|null} mime-type of null
 */
export function soortVan(b) {
	const is = (...x) => x.every((v, i) => b[i] === v)
	if (is(0x89, 0x50, 0x4e, 0x47)) {
		return 'image/png'
	}
	if (is(0xff, 0xd8, 0xff)) {
		return 'image/jpeg'
	}
	if (is(0x47, 0x49, 0x46, 0x38)) {
		return 'image/gif'
	}
	if (is(0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
		return 'image/webp'
	}
	return null
}

/**
 * @param {Blob} blob inhoud van het bestand
 */
function leesAlsDataUri(blob) {
	return new Promise((klaar, mis) => {
		const r = new FileReader()
		r.onload = () => klaar(String(r.result))
		r.onerror = () => mis(r.error)
		r.readAsDataURL(blob)
	})
}

/**
 * @param {string} url bronadres van de afbeelding
 */
function laadBeeld(url) {
	return new Promise((klaar, mis) => {
		const img = new Image()
		img.onload = () => klaar(img)
		img.onerror = () => mis(new Error('kapot'))
		img.src = url
	})
}

/**
 * Een opgehaalde afbeelding (bijvoorbeeld uit een concept) als data:-URI, alleen als de bytes echt een
 * toegestane afbeelding zijn.
 *
 * @param {Blob} blob inhoud
 * @return {Promise<string|null>}
 */
export async function blobNaarBeeld(blob) {
	const type = soortVan(new Uint8Array(await blob.slice(0, 16).arrayBuffer()))
	if (!type || blob.size > MAX_BESTAND) {
		return null
	}
	const src = await leesAlsDataUri(new Blob([blob], { type }))
	return isEigenBeeld(src) ? src : null
}

/** Fout met een uitleg voor de gebruiker (`reden`) en de grootte waar het om ging. */
export class BeeldFout extends Error {
	constructor(reden, extra = {}) {
		super(reden)
		this.reden = reden
		Object.assign(this, extra)
	}
}

/**
 * Lees een afbeelding en maak hem klaar voor in de tekst: alleen png/jpeg/gif/webp, te brede afbeeldingen
 * verkleind, webp omgezet (veel mailprogramma's tonen dat niet). Een kleine gif blijft zoals hij is
 * (animatie blijft dan behouden).
 *
 * @param {Blob} bestand het bestand
 * @param {'bericht'|'handtekening'} soort welke grenzen
 * @return {Promise<{src: string, breed: number, hoog: number, bytes: number}>}
 */
export async function maakBeeld(bestand, soort = 'bericht') {
	const g = GRENZEN[soort]
	if (bestand.size > MAX_BESTAND) {
		throw new BeeldFout('te-groot-bestand', { bytes: bestand.size })
	}
	const type = soortVan(new Uint8Array(await bestand.slice(0, 16).arrayBuffer()))
	if (!type || !TOEGESTAAN.includes(type)) {
		throw new BeeldFout('soort')
	}
	const url = URL.createObjectURL(new Blob([bestand], { type }))
	let img
	try {
		img = await laadBeeld(url)
	} catch {
		URL.revokeObjectURL(url)
		throw new BeeldFout('kapot')
	}
	URL.revokeObjectURL(url)
	const breed = img.naturalWidth
	const hoog = img.naturalHeight
	if (!breed || !hoog) {
		throw new BeeldFout('kapot')
	}
	// Zoals hij is, als hij klein genoeg is en geen webp
	if (type !== 'image/webp' && breed <= g.breed && bestand.size <= g.perStuk) {
		const src = await leesAlsDataUri(new Blob([bestand], { type }))
		return { src, breed, hoog, bytes: bestand.size }
	}
	const schaal = Math.min(1, g.breed / breed)
	const w = Math.max(1, Math.round(breed * schaal))
	const h = Math.max(1, Math.round(hoog * schaal))
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	// png/gif/webp kunnen doorzichtig zijn: als png bewaren. Een foto (jpeg) blijft jpeg.
	const uitType = type === 'image/jpeg' ? 'image/jpeg' : 'image/png'
	ctx.drawImage(img, 0, 0, w, h)
	let src = canvas.toDataURL(uitType, g.kwaliteit)
	if (bytesVan(src) > g.perStuk && uitType === 'image/png') {
		// Te groot als png (bijvoorbeeld een foto met doorzichtigheid): jpeg op een witte ondergrond
		ctx.globalCompositeOperation = 'destination-over'
		ctx.fillStyle = '#fff'
		ctx.fillRect(0, 0, w, h)
		src = canvas.toDataURL('image/jpeg', g.kwaliteit)
	}
	for (let q = g.kwaliteit - 0.15; bytesVan(src) > g.perStuk && q >= 0.45; q -= 0.15) {
		src = canvas.toDataURL('image/jpeg', q)
	}
	const bytes = bytesVan(src)
	if (bytes > g.perStuk || !isEigenBeeld(src)) {
		throw new BeeldFout('te-groot', { bytes })
	}
	return { src, breed: w, hoog: h, bytes }
}

/** Standaardbreedtes voor Klein / Middel; Origineel = de eigen breedte (begrensd door het venster). */
export const MATEN = { klein: 200, middel: 400 }

/**
 * Zet de weergavegrootte van een afbeelding in de tekst. Met width-attribuut (ook Outlook volgt dat) en
 * max-width, zodat een brede afbeelding op een telefoon niet buiten beeld valt.
 *
 * @param {HTMLImageElement} img de afbeelding
 * @param {'klein'|'middel'|'origineel'} maat gekozen maat
 */
export function zetMaat(img, maat) {
	const eigen = img.naturalWidth || Number(img.getAttribute('data-breed')) || 0
	const doel = MATEN[maat] ? Math.min(MATEN[maat], eigen || MATEN[maat]) : eigen
	if (doel) {
		img.setAttribute('width', String(doel))
	} else {
		img.removeAttribute('width')
	}
	img.removeAttribute('height')
	img.style.maxWidth = '100%'
	img.style.height = 'auto'
}

/**
 * @param {HTMLImageElement} img de afbeelding
 * @return {'klein'|'middel'|'origineel'} de huidige maat
 */
export function maatVan(img) {
	const w = Number(img.getAttribute('width')) || 0
	const eigen = img.naturalWidth || 0
	if (!w || (eigen && w >= eigen)) {
		return 'origineel'
	}
	return w <= MATEN.klein ? 'klein' : 'middel'
}
