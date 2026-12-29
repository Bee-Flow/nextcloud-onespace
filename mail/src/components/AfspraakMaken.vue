<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- "Maak afspraak van deze mail": opent het bewerkscherm van de agenda (sinds 1.1.0),
     met het onderwerp als titel en de tekst van de mail als beschrijving. -->
<script>
import { htmlNaarTekst, mailTekst } from '../services/tekst.js'
import { nieuweAfspraak } from '../weergave.js'

export default {
	name: 'AfspraakMaken',
	props: {
		e: { type: Object, required: true },
		inhoud: { type: Object, default: null },
	},

	emits: ['sluit'],
	mounted() {
		const begin = new Date()
		begin.setDate(begin.getDate() + 1)
		begin.setHours(10, 0, 0, 0)
		const einde = new Date(begin.getTime() + 3600000)
		const van = this.e.from?.[0]
		const tekst = this.inhoud ? (this.inhoud.hasHtmlBody ? htmlNaarTekst(typeof this.inhoud.body === 'string' ? this.inhoud.body : '') : mailTekst(this.inhoud.body)) : (this.e.previewText || '')
		nieuweAfspraak({
			titel: (this.e.subject || '').replace(/^((re|fw|fwd)\s*:\s*)+/i, ''),
			beschrijving: `${this.t('Naar aanleiding van de mail van {naam}', { naam: van ? (van.label || van.email) : '' })}\n\n${tekst.trim().slice(0, 1500)}`,
			begin,
			einde,
		})
		this.$emit('sluit')
	},

	render() {
		return null
	},
}
</script>
