// SPDX-License-Identifier: AGPL-3.0-or-later
// Geen opslag, mail- of netwerkverkeer in deze module.
const tekst = new TextEncoder()
const lezer = new TextDecoder('utf-8', { fatal: true })
const toeval = (n) => crypto.getRandomValues(new Uint8Array(n))
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
export const MAX_BYTES = 8192
export const MAX_BESTAND = 10 * 1024 * 1024
const MAX_NAAM = 1024
const MAX_V2 = 4 + MAX_NAAM + MAX_BYTES + MAX_BESTAND
export const nieuweCode = () => hex(toeval(16)).match(/.{4}/g).join('-')
export const normaliseerCode = (s) => s.replace(/[\s-]/g, '').toLowerCase()
export const codeGeldig = (s) => /^[a-f0-9]{32}$/.test(normaliseerCode(s))
export const geldigFragment = (s) => /^#v[12]\.[sl]\.[a-zA-Z0-9_-]{43}$/.test(s)
export const metBestand = (s) => s.startsWith('#v2.')
export const metCode = (s) => s.startsWith('s.', 4)

// Ook in browsers zonder Uint8Array.toBase64, zonder grote argumentlijsten.
/** @param {Uint8Array} bytes gegevens voor base64url */
function encode(bytes) {
	const stukken = []
	for (let i = 0; i < bytes.length; i += 24576) {
		stukken.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))))
	}
	return stukken.join('').replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

/** @param {string} s base64url zonder opvulling */
function decode(s) {
	const binair = atob(s.replaceAll('-', '+').replaceAll('_', '/'))
	const bytes = new Uint8Array(binair.length)
	for (let i = 0; i < bytes.length; i++) {
		bytes[i] = binair.charCodeAt(i)
	}
	return bytes
}

/**
 * Twee gescheiden uitkomsten uit HKDF. Alleen het bewijs gaat bij ophalen
 * naar de server. Bij aanmaken gaat alleen de hash van dat bewijs mee.
 *
 * @param {string} fragment linkdeel inclusief #
 * @param {string} code via apart kanaal, of leeg
 */
export async function afleiden(fragment, code) {
	if (!geldigFragment(fragment) || (metCode(fragment) ? !codeGeldig(code) : code !== '')) {
		throw new Error('invoer')
	}
	const zaad = fragment.slice(6)
	if (encode(decode(zaad)) !== zaad) {
		throw new Error('invoer')
	}
	const basis = await crypto.subtle.importKey('raw', tekst.encode(fragment + ':' + normaliseerCode(code)), 'HKDF', false, ['deriveBits'])
	const bits = new Uint8Array(await crypto.subtle.deriveBits({
		name: 'HKDF',
		hash: 'SHA-256',
		salt: tekst.encode(metBestand(fragment) ? 'beeflow_mail/v2' : 'beeflow_mail/v1'),
		info: tekst.encode('AES-GCM-256 + open'),
	}, basis, 512))
	try {
		const sleutel = await crypto.subtle.importKey('raw', bits.subarray(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt'])
		return { sleutel, bewijs: encode(bits.subarray(32)) }
	} finally {
		bits.fill(0)
	}
}

// V2: twee big-endian uint16-lengtes, UTF-8-naam, UTF-8-tekst en ongewijzigde bestandsbytes.
// Alles valt binnen dezelfde geauthenticeerde versleuteling, inclusief de lengtes.
/**
 * @param {Uint8Array} bericht optionele tekst in UTF-8
 * @param {File} bestand bestand van de afzender
 */
async function verpak(bericht, bestand) {
	const naam = tekst.encode(bestand.name)
	if (!naam.length || naam.length > MAX_NAAM || bestand.size > MAX_BESTAND) {
		throw new Error('bestand')
	}
	const kop = new DataView(new ArrayBuffer(4))
	kop.setUint16(0, naam.length)
	kop.setUint16(2, bericht.length)
	return new Uint8Array(await new Blob([kop, naam, bericht, bestand]).arrayBuffer())
}

/**
 * @param {string} inhoud platte tekst
 * @param {string} code vooraf gegenereerde code, of leeg
 * @param {File|null} bestand optioneel bestand
 */
export async function verzegel(inhoud, code, bestand = null) {
	const bericht = tekst.encode(inhoud)
	if ((!bestand && !inhoud.trim()) || bericht.length > MAX_BYTES) {
		throw new Error('lengte')
	}
	const fragment = (bestand ? '#v2.' : '#v1.') + (code ? 's.' : 'l.') + encode(toeval(32))
	const { sleutel, bewijs } = await afleiden(fragment, code)
	const iv = toeval(12)
	const hash = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', tekst.encode(bewijs))))
	const bytes = bestand ? await verpak(bericht, bestand) : bericht
	try {
		const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, sleutel, bytes)
		const pakket = new Uint8Array(iv.length + data.byteLength)
		pakket.set(iv)
		pakket.set(new Uint8Array(data), iv.length)
		return { fragment, hash, pakket: encode(pakket) }
	} finally {
		bytes.fill(0)
		bericht.fill(0)
	}
}

/** @param {Uint8Array} bytes ontsleutelde V2-inhoud */
function pakUit(bytes) {
	const kop = new DataView(bytes.buffer, 0, 4)
	const naamLengte = kop.getUint16(0)
	const tekstLengte = kop.getUint16(2)
	const begin = 4 + naamLengte + tekstLengte
	if (!naamLengte || naamLengte > MAX_NAAM || tekstLengte > MAX_BYTES || begin > bytes.length || bytes.length - begin > MAX_BESTAND) {
		throw new Error('bestand')
	}
	const naam = lezer.decode(bytes.subarray(4, 4 + naamLengte))
		.replace(/[\p{Cc}\p{Cf}\\/:*?"<>|]/gu, '_').trim().replace(/^[. ]+|[. ]+$/g, '') || 'download'
	const inhoud = lezer.decode(bytes.subarray(4 + naamLengte, begin))
	// Geef de browser nooit een uitvoerbaar of inline mediatype van de afzender.
	const bestand = new File([bytes.subarray(begin)], naam, { type: 'application/octet-stream' })
	return { inhoud, bestand }
}

/**
 * @param {string} pakket versleutelde gegevens inclusief IV en tag
 * @param {CryptoKey} sleutel lokale AES-sleutel
 * @param {boolean} bestand V2-pakket met bestand
 */
export async function ontsluit(pakket, sleutel, bestand = false) {
	const max = (bestand ? MAX_V2 : MAX_BYTES) + 28
	if (typeof pakket !== 'string' || pakket.length > Math.ceil(max * 4 / 3)) {
		throw new Error('pakket')
	}
	const data = decode(pakket)
	const bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.subarray(0, 12) }, sleutel, data.subarray(12)))
	try {
		return bestand ? pakUit(bytes) : lezer.decode(bytes)
	} finally {
		bytes.fill(0)
	}
}
