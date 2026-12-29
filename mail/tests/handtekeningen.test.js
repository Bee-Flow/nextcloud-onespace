// SPDX-License-Identifier: AGPL-3.0-or-later
// 1.5.0: meerdere handtekeningen per account, overname van de accounthandtekening uit Mail
import { describe, expect, it, vi } from 'vitest'

vi.mock('@nextcloud/initial-state', () => ({ loadState: () => '{}' }))
vi.mock('../src/services/api.js', () => ({}))
vi.mock('../src/services/l10n.js', () => ({ t: (s) => s }))
vi.mock('../src/services/tekst.js', () => ({
	schoonHtml: (s) => String(s || '').replace(/<script[\s\S]*?<\/script>/gi, ''),
	tekstNaarHtml: (s) => String(s).replace(/\n/g, '<br>'),
}))

const { blokHtml, leesJson, werkBij } = await import('../src/handtekeningen.js')

describe('werkBij', () => {
	it('maakt de bestaande accounthandtekening de standaard (ook HTML met logo)', () => {
		const d = { accounts: {} }
		const sig = '<p>Groet</p><img src="data:image/png;base64,AAAA">'
		expect(werkBij(d, [{ id: 1, signature: sig }, { id: 2, signature: '' }])).toEqual(['1', '2'])
		const e = d.accounts['1']
		expect(e.lijst).toHaveLength(1)
		expect(e.standaard).toBe(e.lijst[0].id)
		expect(e.lijst[0].html).toBe(sig)
		expect(e.mail).toBe(sig)
		expect(d.accounts['2']).toEqual({ standaard: null, lijst: [], mail: '' })
	})
	it('platte tekst wordt HTML met regeleinden', () => {
		const d = { accounts: {} }
		werkBij(d, [{ id: 1, signature: 'Groet\nSanne' }])
		expect(d.accounts['1'].lijst[0].html).toBe('Groet<br>Sanne')
	})
	it('niets gewijzigd: niets te bewaren', () => {
		const d = { accounts: {} }
		werkBij(d, [{ id: 1, signature: 'a' }])
		expect(werkBij(d, [{ id: 1, signature: 'a' }])).toEqual([])
	})
	it('in de Mail-app gewijzigd: die versie komt erbij als standaard, de oude blijft', () => {
		const d = { accounts: {} }
		werkBij(d, [{ id: 1, signature: '<b>oud</b>' }])
		expect(werkBij(d, [{ id: 1, signature: '<b>nieuw</b>' }])).toEqual(['1'])
		const e = d.accounts['1']
		expect(e.lijst.map((h) => h.html)).toEqual(['<b>oud</b>', '<b>nieuw</b>'])
		expect(e.lijst.find((h) => h.id === e.standaard).html).toBe('<b>nieuw</b>')
	})
	it('in de Mail-app terug naar een bekende: die wordt de standaard, geen dubbele', () => {
		const d = { accounts: {} }
		werkBij(d, [{ id: 1, signature: '<b>a</b>' }])
		werkBij(d, [{ id: 1, signature: '<b>b</b>' }])
		werkBij(d, [{ id: 1, signature: '<b>a</b>' }])
		const e = d.accounts['1']
		expect(e.lijst).toHaveLength(2)
		expect(e.lijst.find((h) => h.id === e.standaard).html).toBe('<b>a</b>')
	})
	it('in de Mail-app gewist: geen standaard meer, handtekeningen blijven', () => {
		const d = { accounts: {} }
		werkBij(d, [{ id: 1, signature: '<b>a</b>' }])
		werkBij(d, [{ id: 1, signature: '' }])
		expect(d.accounts['1'].standaard).toBeNull()
		expect(d.accounts['1'].lijst).toHaveLength(1)
	})
})

describe('blokHtml en leesJson', () => {
	it('maakt een blok met het id als merkteken, en niets zonder inhoud', () => {
		expect(blokHtml({ id: 'h1', html: 'Groet' })).toBe('<div data-handtekening="h1">-- <br>Groet</div>')
		expect(blokHtml({ id: 'h"><x', html: 'G' })).toBe('<div data-handtekening="hx">-- <br>G</div>')
		expect(blokHtml({ id: 'h1', html: '  ' })).toBe('')
		expect(blokHtml(null)).toBe('')
	})
	it('onleesbare of verkeerde gegevens worden leeg', () => {
		expect(leesJson('{kapot')).toEqual({ versie: 1, accounts: {} })
		expect(leesJson('[]')).toEqual({ versie: 1, accounts: {} })
		expect(leesJson('{"accounts":[]}')).toEqual({ versie: 1, accounts: {} })
		expect(leesJson('{"accounts":{"1":{"lijst":[]}}}').accounts['1']).toEqual({ lijst: [] })
	})
})
