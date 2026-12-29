// SPDX-License-Identifier: AGPL-3.0-or-later
// Review 30-11: adressen (OP5), mailto-links (LI9) en het echte adres van een afbeelding (OP4)
import { describe, expect, it } from 'vitest'
import { afbeeldingBron, ontleedAdressen, ontleedMailto, tekstNaarHtml } from '../src/services/tekst.js'

describe('ontleedAdressen', () => {
	it('houdt ongeldige delen apart in plaats van ze weg te gooien', () => {
		expect(ontleedAdressen('a@b.nl, jan@bedrijf')).toEqual({ adressen: [{ label: 'a@b.nl', email: 'a@b.nl' }], ongeldig: ['jan@bedrijf'] })
		expect(ontleedAdressen(' ; ,')).toEqual({ adressen: [], ongeldig: [] })
	})
	it('splitst niet op een komma in een naam', () => {
		const piet = { label: 'Jansen, Piet', email: 'p@x.nl' }
		expect(ontleedAdressen('"Jansen, Piet" <p@x.nl>; b@x.nl').adressen).toEqual([piet, { label: 'b@x.nl', email: 'b@x.nl' }])
		expect(ontleedAdressen('Jansen, Piet <p@x.nl>')).toEqual({ adressen: [piet], ongeldig: [] })
	})
})

describe('ontleedMailto', () => {
	it('leest ontvangers, onderwerp en tekst', () => {
		const m = ontleedMailto('MAILTO:a@b.nl,c@d.nl?CC=e@f.nl&subject=Hallo%20daar%0D%0ABcc&body=1+1%0A%3Cb%3E')
		expect(m.to.map((a) => a.email)).toEqual(['a@b.nl', 'c@d.nl'])
		expect(m.cc.map((a) => a.email)).toEqual(['e@f.nl'])
		expect(m.onderwerp).toBe('Hallo daar Bcc')
		expect(m.tekst).toBe('1+1\n<b>')
	})
	it('laat andere links met rust en struikelt niet over kapotte codering', () => {
		expect(ontleedMailto('https://x.test/?mailto:a@b.nl')).toBe(null)
		expect(ontleedMailto(undefined)).toBe(null)
		expect(ontleedMailto('mailto:a@b.nl?subject=100%').onderwerp).toBe('100%')
	})
})

describe('tekstNaarHtml', () => {
	it('maakt webadressen en e-mailadressen klikbaar en ontsnapt de rest', () => {
		expect(tekstNaarHtml('<jan@x.nl>')).toBe('&lt;<a href="mailto:jan@x.nl">jan@x.nl</a>&gt;')
		expect(tekstNaarHtml('https://x.nl/a@b.nl')).toBe('<a href="https://x.nl/a@b.nl" target="_blank" rel="noopener noreferrer">https://x.nl/a@b.nl</a>')
		expect(tekstNaarHtml('"onclick=x@y.nl"')).not.toMatch(/<a [^>]*onclick/)
	})
})

describe('afbeeldingBron', () => {
	it('haalt het echte adres uit de proxy van Mail en geeft nooit een adres op deze server', () => {
		expect(afbeeldingBron('https://cloud.test/index.php/apps/mail/proxy?id=1&hmac=x&src=https%3A%2F%2Fa.test%2Fb.png%3Fc%3D1')).toBe('https://a.test/b.png?c=1')
		expect(afbeeldingBron('https://a.test/b.png')).toBe('https://a.test/b.png')
		for (const u of ['', '/apps/mail/img/x.png', 'javascript:alert(1)', 'data:image/png;base64,x', 'https://cloud.test/apps/mail/proxy?src=file%3A%2F%2F%2Fetc']) {
			expect(afbeeldingBron(u)).toBe(null)
		}
	})
})
