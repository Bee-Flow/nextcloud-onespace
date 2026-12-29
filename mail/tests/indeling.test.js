// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { wachtendeIndeling } from '../src/services/indeling.js'

function tabblad() {
	const map = new Map()
	return () => ({
		getItem: (k) => map.get(k) ?? null,
		setItem: (k, v) => map.set(k, v),
		removeItem: (k) => map.delete(k),
	})
}

describe('nog niet bevestigde schermkeuzes', () => {
	it('herstelt alleen geldige indeling van dit tabblad en deze gebruiker', () => {
		const opslag = tabblad()
		const a = wachtendeIndeling('a', opslag)
		a.kies('breedteMappen', 290)
		a.kies('breedteLijst', 4000)
		a.kies('hoogteLijst', '400')
		a.kies('leesvenster', 'rechts')
		a.kies('zoek', 'geheim')
		a.kies('favorieten', [1, 2])
		a.kies('opvolgMail', { bericht: 1 })
		a.kies('__proto__', 'test')
		expect(wachtendeIndeling('a', opslag).waarden).toEqual({ breedteMappen: 290, leesvenster: 'rechts' })
		expect(wachtendeIndeling('b', opslag).waarden).toEqual({})
		expect(wachtendeIndeling('a', tabblad()).waarden).toEqual({})
	})
	it('een traag antwoord wist de laatste wijziging niet', () => {
		const opslag = tabblad()
		const a = wachtendeIndeling('a', opslag)
		a.kies('leesvenster', 'uit')
		a.kies('breedteLijst', 480)
		a.kies('leesvenster', 'rechts')
		a.bevestig({ leesvenster: 'uit', breedteLijst: 480 })
		expect(wachtendeIndeling('a', opslag).waarden).toEqual({ leesvenster: 'rechts' })
		a.bevestig({ leesvenster: 'rechts' })
		expect(opslag().getItem('onespace.mail.indeling.a')).toBeNull()
	})
	it('negeert ongeldige, te oude en toekomstige waarden', () => {
		const opslag = tabblad()
		for (const tijd of [Date.now() - 150000, Date.now() + 150000]) {
			opslag().setItem('onespace.mail.indeling.a', JSON.stringify({ tijd, waarden: { leesvenster: 'uit' } }))
			expect(wachtendeIndeling('a', opslag).waarden).toEqual({})
		}
		opslag().setItem('onespace.mail.indeling.a', '{')
		expect(wachtendeIndeling('a', opslag).waarden).toEqual({})
	})
	it('kan keuzes in het geheugen bijhouden als sessieopslag is geblokkeerd', () => {
		const a = wachtendeIndeling('a', () => {
			throw new Error('opslag geblokkeerd')
		})
		a.kies('dichtheid', 'compact')
		expect(a.waarden).toEqual({ dichtheid: 'compact' })
		a.bevestig({ dichtheid: 'compact' })
		expect(a.waarden).toEqual({})
	})
})
