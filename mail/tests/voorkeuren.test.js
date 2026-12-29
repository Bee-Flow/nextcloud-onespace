// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest'
import { voegVoorkeurenSamen } from '../src/services/voorkeuren.js'

const basis = { dichtheid: 'normaal', favorieten: [1, 2], opvolgen: { 5: { dag: '2026-12-01' } } }

describe('voorkeuren van twee tabbladen samenvoegen (OR10)', () => {
	it('houdt wat het andere tabblad bewaarde en voegt de eigen wijzigingen toe', () => {
		const mijn = { dichtheid: 'ruim', favorieten: [1, 2, 3], opvolgen: { 5: { dag: '2026-12-01' }, 6: { dag: '2026-12-05' } } }
		const vers = { dichtheid: 'normaal', favorieten: [2], opvolgen: { 5: { dag: '2026-12-02' }, 7: { dag: '2026-12-09' } }, meldingen: true }
		expect(voegVoorkeurenSamen(basis, mijn, vers)).toEqual({
			dichtheid: 'ruim',
			favorieten: [2, 3],
			opvolgen: { 5: { dag: '2026-12-02' }, 6: { dag: '2026-12-05' }, 7: { dag: '2026-12-09' } },
			meldingen: true,
		})
	})

	it('verwijdert alleen wat dit tabblad verwijderde', () => {
		const mijn = { ...basis, favorieten: [2], opvolgen: {} }
		expect(voegVoorkeurenSamen(basis, mijn, { ...basis, favorieten: [1, 2, 9], opvolgen: { 5: { dag: 'x' }, 8: { dag: 'y' } } }))
			.toEqual({ dichtheid: 'normaal', favorieten: [2, 9], opvolgen: { 8: { dag: 'y' } } })
	})
})
