// SPDX-License-Identifier: AGPL-3.0-or-later
// Review 19-11 N5: koppelingen uit een contactkaartje
import { describe, expect, it } from 'vitest'
import { veiligeLink } from '../src/services/tekst.js'

const O = 'https://cloud.voorbeeld.test'
describe('veiligeLink', () => {
	it('laat gewone koppelingen door', () => {
		for (const l of ['/u/piet', '/index.php/u/piet', 'https://x.test/', 'tel:+31201234567']) {
			expect(veiligeLink(l, O)).toBe(true)
		}
	})
	it('weert links naar een andere server en verborgen tekens', () => {
		for (const l of ['//evil.test', '/\\evil.test', '/\t/evil.test', '/\n/evil.test', '\t//evil.test', 'javascript:alert(1)', 'mailto:a@b.test', 'evil.test', '']) {
			expect(veiligeLink(l, O)).toBe(false)
		}
	})
})
