// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { MAX_OPVOLG, neemOver, opvolgVan, verhuisOpvolg, wisOpvolg, zetOpvolg } from '../src/services/opvolg.js'
import { voegVoorkeurenSamen } from '../src/services/voorkeuren.js'

const vk = (opvolgen = {}) => ({ opvolgen, opvolgMail: {} })
const e = (databaseId, messageId = '<a@x>') => ({ databaseId, messageId })

describe('opvolgdatums op Message-ID', () => {
	it('blijft staan na verplaatsen (nieuw bericht-id)', () => {
		const v = vk()
		zetOpvolg(v, e(1), '2026-12-04')
		verhuisOpvolg(v, e(1))
		expect(v.opvolgen).toEqual({})
		expect(opvolgVan(v, e(99))).toEqual({ dag: '2026-12-04' })
	})
	it('neemt datums van 1.3.0 over, ook als het bericht meteen verplaatst wordt', () => {
		const v = vk({ 7: { dag: '2026-12-09' } })
		expect(opvolgVan(v, e(7))).toEqual({ dag: '2026-12-09' })
		verhuisOpvolg(v, e(7))
		expect(opvolgVan(v, e(8))).toEqual({ dag: '2026-12-09' })
		expect(neemOver(vk({ 7: { dag: 'x' } }), e(7, null))).toBe(false)
	})
	it('zonder Message-ID geldt alleen het bericht-id, en verplaatsen gooit niets weg', () => {
		const v = vk()
		zetOpvolg(v, e(3, null), '2026-12-04')
		verhuisOpvolg(v, e(3, null))
		expect(opvolgVan(v, e(3, null))).toEqual({ dag: '2026-12-04' })
	})
	it('wissen haalt beide weg', () => {
		const v = vk()
		zetOpvolg(v, e(1), '2026-12-04')
		wisOpvolg(v, e(1))
		expect(v).toEqual(vk())
	})
	it('houdt een bovengrens aan en gooit de oudste dag weg', () => {
		const v = vk()
		for (let i = 0; i <= MAX_OPVOLG; i++) {
			zetOpvolg(v, e(i, `<${i}@x>`), i === 5 ? '2020-01-01' : '2026-12-04')
		}
		expect(Object.keys(v.opvolgMail)).toHaveLength(MAX_OPVOLG)
		expect(v.opvolgMail['<5@x>']).toBe(undefined)
	})
	it('twee tabbladen worden per bericht samengevoegd', () => {
		const uit = voegVoorkeurenSamen({ opvolgMail: {} }, { opvolgMail: { a: 1 } }, { opvolgMail: { b: 2 } })
		expect(uit.opvolgMail).toEqual({ a: 1, b: 2 })
	})
})
