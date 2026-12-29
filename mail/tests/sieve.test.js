// SPDX-License-Identifier: AGPL-3.0-or-later
// Regels: waarden van voorwaarden (OR2), mappen in regels (LI6, OR6) en regels van buiten de app (OR1).
import { describe, expect, it } from 'vitest'
import { externeRegels, externNaarMap, hernoemInRegels, isAdres, waarden, zetUitInRegels } from '../src/services/sieve.js'

describe('waarden', () => {
	it('houdt spaties en splitst op komma', () => {
		expect(waarden({ values: [], tekst: 'factuur maart, jan' })).toEqual(['factuur maart', 'jan'])
	})

	it('knipt een ongewijzigde waarde met een komma niet in tweeën', () => {
		expect(waarden({ values: ['Jansen, Piet'], tekst: 'Jansen, Piet' })).toEqual(['Jansen, Piet'])
	})
})

describe('mappen in regels', () => {
	const regels = [
		{ name: 'A', enable: true, actions: [{ type: 'fileinto', mailbox: 'Oud' }, { type: 'stop' }] },
		{ name: 'B', enable: true, actions: [{ type: 'fileinto', mailbox: 'Oud/Sub' }] },
		{ name: 'C', enable: true, actions: [{ type: 'fileinto', mailbox: 'Ouder' }] },
		{ name: 'D', enable: false, actions: [{ type: 'fileinto', mailbox: 'Oud' }] },
	]

	it('hernoemt de map en submappen, niet een map die toevallig zo begint', () => {
		const u = hernoemInRegels(regels, 'Oud', 'Nieuw', '/')
		expect(u.geraakt).toEqual(['A', 'B', 'D'])
		expect(u.regels.map((r) => r.actions[0].mailbox)).toEqual(['Nieuw', 'Nieuw/Sub', 'Ouder', 'Nieuw'])
		expect(regels[0].actions[0].mailbox).toBe('Oud')
	})

	it('zet alleen de actieve regels naar de map uit', () => {
		const u = zetUitInRegels(regels, 'Oud', '/')
		expect(u.geraakt).toEqual(['A', 'B'])
		expect(u.regels.map((r) => r.enable)).toEqual([false, false, true, false])
	})
})

const VAN_MAIL = [
	'### Nextcloud Mail: Filters ### DON\'T EDIT ###',
	'# FILTER: [{"name":"Intern"}]',
	'if header :contains "Subject" ["x"] {',
	'\tfileinto "Intern";',
	'}',
	'### Nextcloud Mail: Filters ### DON\'T EDIT ###',
].join('\r\n')

describe('externeRegels', () => {
	it('toont niets als er alleen regels van Mail zijn', () => {
		expect(externeRegels(VAN_MAIL)).toEqual({ regels: [], ruw: '', kapot: false })
		expect(externeRegels('').regels).toEqual([])
		expect(externeRegels(`require ["fileinto"];\r\n# alleen commentaar\r\n\r\n${VAN_MAIL}`).ruw).toBe('')
	})

	it('leest naam en acties van Open-Xchange en Roundcube', () => {
		const u = externeRegels([
			'require ["fileinto", "copy"];',
			'## Flag: |UniqueId:0|Rulename: Facturen } ',
			'if header :contains "Subject" "} redirect" {',
			'\tfileinto "Archief/Facturen";',
			'\tstop;',
			'}',
			'# rule:[Doorsturen]',
			'if true { redirect :copy "a@b.nl"; }',
			'if false { discard; }',
			VAN_MAIL,
		].join('\r\n'))
		expect(u.regels).toEqual([
			{ naam: 'Facturen }', acties: [{ soort: 'fileinto', doel: 'Archief/Facturen', kopie: false }] },
			{ naam: 'Doorsturen', acties: [{ soort: 'redirect', doel: 'a@b.nl', kopie: true }] },
			{ naam: '', acties: [{ soort: 'discard', doel: '', kopie: false }] },
		])
		expect(u.ruw).not.toContain('Intern')
		expect(u.kapot).toBe(false)
	})

	it('houdt een if met elsif en else bij elkaar', () => {
		const u = externeRegels('if a { fileinto "X"; } elsif b { fileinto "Y"; } else { keep; }')
		expect(u.regels.length).toBe(1)
		expect(u.regels[0].acties.map((a) => a.doel)).toEqual(['X', 'Y'])
	})

	it('herkent een blok van Mail dat niet is afgesloten', () => {
		expect(externeRegels(VAN_MAIL + '\r\n### Nextcloud Mail: Filters ### DON\'T EDIT ###\r\ndiscard;').kapot).toBe(true)
	})

	it('vindt externe regels naar een map', () => {
		expect(externNaarMap('# rule:[R]\nif true { fileinto "Oud/Sub"; }', 'Oud', '/')).toEqual(['R'])
		expect(externNaarMap('if true { fileinto "Ouder"; }', 'Oud', '/')).toEqual([])
	})
})

describe('isAdres', () => {
	it('keurt alleen gewone adressen goed', () => {
		expect(isAdres('a@b.nl')).toBe(true)
		expect(['', 'a', 'a@b', 'a b@c.nl', 'a@b.nl, c@d.nl'].some(isAdres)).toBe(false)
	})
})
