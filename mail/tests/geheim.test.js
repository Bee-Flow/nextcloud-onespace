// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { afleiden, codeGeldig, geldigFragment, MAX_BESTAND, nieuweCode, ontsluit, verzegel } from '../src/services/geheim.js'

describe('Eenmalig bericht', () => {
	for (const apart of [false, true]) {
		it('werkt met UTF-8 en een uniek linkdeel, aparte code ' + apart, async () => {
			const code = apart ? nieuweCode() : ''
			const tekst = '  fictief\n⚿ Één <voorbeeld>  '
			const a = await verzegel(tekst, code)
			const b = await verzegel(tekst, code)
			expect(a.hash !== b.hash && a.fragment !== b.fragment && a.pakket !== b.pakket).toBe(true)
			const { sleutel } = await afleiden(a.fragment, code.toUpperCase().replaceAll('-', ' '))
			expect(await ontsluit(a.pakket, sleutel)).toEqual(tekst)
			await expect(ontsluit(b.pakket, sleutel)).rejects.toThrow()
			expect(sleutel.extractable).toBe(false)
		})
	}
	it('wijst gewijzigde bytes, een verkeerde en een ontbrekende code af', async () => {
		const code = nieuweCode()
		const { fragment, pakket } = await verzegel('fictief', code)
		const juist = await afleiden(fragment, code)
		const fout = await afleiden(fragment, nieuweCode())
		expect(fout.bewijs !== juist.bewijs).toBe(true)
		await expect(ontsluit(pakket, fout.sleutel)).rejects.toThrow()
		await expect(afleiden(fragment, '')).rejects.toThrow()
		await expect(ontsluit((pakket[0] === 'A' ? 'B' : 'A') + pakket.slice(1), juist.sleutel)).rejects.toThrow()
	})
	it('controleert lengte in bytes en accepteert geen losse of ongeldige onderdelen', async () => {
		await expect(verzegel('🍏'.repeat(2049), '')).rejects.toThrow()
		await expect(verzegel('   ', '')).rejects.toThrow()
		expect((await verzegel('🍏'.repeat(2048), '')).pakket.length).toBe(10960)
		expect(codeGeldig('')).toBe(false)
		expect(geldigFragment('#v1.s.')).toBe(false)
	})
})

describe('Eenmalig bestand', () => {
	for (const code of ['', nieuweCode()]) {
		it('bewaart de naam en binaire inhoud, aparte code ' + !!code, async () => {
			const bytes = new Uint8Array([0x50, 0x4b, 3, 4, 255, 0, 0, 128])
			const bestand = new File([bytes], 'café 🔒.zip', { type: 'application/zip' })
			const tekst = code ? 'Optionele tekst 🔑' : ''
			const { fragment, pakket } = await verzegel(tekst, code, bestand)
			expect(fragment.startsWith(code ? '#v2.s.' : '#v2.l.')).toBe(true)
			const { sleutel, bewijs } = await afleiden(fragment, code)
			const oud = await afleiden(fragment.replace('#v2.', '#v1.'), code)
			expect(oud.bewijs).not.toBe(bewijs)
			const terug = await ontsluit(pakket, sleutel, true)
			expect(terug.inhoud).toBe(tekst)
			expect(terug.bestand.name).toBe(bestand.name)
			expect(terug.bestand.type).toBe('application/octet-stream')
			expect(new Uint8Array(await terug.bestand.arrayBuffer())).toEqual(bytes)
			await expect(ontsluit(pakket, oud.sleutel, true)).rejects.toThrow()
			await expect(ontsluit((pakket[0] === 'A' ? 'B' : 'A') + pakket.slice(1), sleutel, true)).rejects.toThrow()
		})
	}

	it('begrenst de grootte en maakt de downloadnaam veilig', async () => {
		const bestand = new File([], '../<map>\\abc\u202ezip.html', { type: 'text/html' })
		const { fragment, pakket } = await verzegel('', '', bestand)
		const { sleutel } = await afleiden(fragment, '')
		const terug = await ontsluit(pakket, sleutel, true)
		expect(terug.bestand.name).toBe('__map__abc_zip.html')
		expect(terug.bestand.size).toBe(0)
		await expect(verzegel('', '', new File([], 'é'.repeat(513)))).rejects.toThrow()
		await expect(verzegel('', '', new File([new Uint8Array(MAX_BESTAND + 1)], 'test.zip'))).rejects.toThrow()
		await expect(verzegel('🍏'.repeat(2049), '', bestand)).rejects.toThrow()
	})

	it('verwerkt de maximale bestandsgrootte en tekst samen', async () => {
		const bytes = new Uint8Array(MAX_BESTAND)
		bytes[bytes.length - 1] = 255
		const tekst = '🍏'.repeat(2048)
		const { fragment, pakket } = await verzegel(tekst, '', new File([bytes], 'groot.bin'))
		const { sleutel } = await afleiden(fragment, '')
		const terug = await ontsluit(pakket, sleutel, true)
		expect(terug.inhoud).toBe(tekst)
		expect(terug.bestand.size).toBe(MAX_BESTAND)
		expect(new Uint8Array(await terug.bestand.arrayBuffer()).at(-1)).toBe(255)
		await expect(ontsluit(pakket, sleutel)).rejects.toThrow()
	})
})
