// SPDX-License-Identifier: AGPL-3.0-or-later
// GE4: een tweede klik direct na het verschijnen van "Ongedaan maken" mag het verzenden niet terugdraaien.
import { describe, expect, it } from 'vitest'
import { KLIK_MARGE, teVroeg } from '../src/services/klikMarge.js'

describe('teVroeg', () => {
	it('negeert een klik binnen de marge (dubbelklik op Verzenden)', () => {
		expect(teVroeg(1000, 1000)).toBe(true)
		expect(teVroeg(1000, 1500)).toBe(true)
		expect(teVroeg(1000, 1000 + KLIK_MARGE - 1)).toBe(true)
	})

	it('laat een bewuste klik na de marge door', () => {
		expect(teVroeg(1000, 1000 + KLIK_MARGE)).toBe(false)
		expect(teVroeg(1000, 5000)).toBe(false)
	})

	it('blokkeert niet bij een onbekend tijdstip of een terugspringende klok', () => {
		expect(teVroeg(undefined, 1000)).toBe(false)
		expect(teVroeg(NaN, 1000)).toBe(false)
		expect(teVroeg(2000, 1000)).toBe(false)
	})
})
