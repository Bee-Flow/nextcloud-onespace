<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!--
	Toont de door Nextcloud Mail opgeschoonde HTML van een bericht in een sandbox-iframe.
	- De bron is /apps/mail/api/messages/{id}/html: Mail haalt daar scripts, formulieren en frames uit
	  en vervangt externe afbeeldingen door een leeg plaatje (het echte adres staat, via de
	  afbeeldingsproxy van Mail, in data-original-src).
	- De sandbox staat geen scripts toe; "allow-same-origin" is alleen nodig om de hoogte te meten en
	  om afbeeldingen op verzoek van de gebruiker terug te zetten. Links openen in een nieuw tabblad.
-->
<template>
	<iframe
		ref="kader"
		class="htmlkader"
		:class="{ 'htmlkader--eenvoudig': eenvoudig }"
		sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
		referrerpolicy="no-referrer"
		:title="titel"
		:src="src"
		:style="{ height: hoogte + 'px' }"
		@load="geladen" />
</template>

<script>
import { htmlUrl } from '../services/api.js'
import { ontleedMailto } from '../services/tekst.js'

const STIJL = `
html { overflow-y: hidden; }
#mp-inhoud { display: flow-root; }
body:not(.mp-eenvoudig) #mp-inhoud { padding-inline: 12px; }
body.mp-eenvoudig { background: var(--mp-leesvlak, #fff); color: var(--mp-leeskleur, #1c1c1c); }
body.mp-eenvoudig a { color: var(--mp-linkkleur); }
body.mp-eenvoudig blockquote { color: inherit; }
::highlight(bf-mail-zoek) { background-color: #ffe294; color: #2b2311; }
body { margin: 0; padding: 4px 2px 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 15px; line-height: 1.5; color: #1c1c1c; background: #fff; word-wrap: break-word; overflow-wrap: anywhere; }
img { max-width: 100%; height: auto; }
table { max-width: 100%; }
pre { white-space: pre-wrap; }
blockquote { margin: 8px 0 8px 4px; padding-left: 12px; border-left: 3px solid #c8c8c8; color: #555; }
a { color: #00679e; }
`

export default {
	name: 'HtmlKader',
	props: {
		id: { type: Number, required: true },
		titel: { type: String, default: '' },
		afbeeldingen: { type: Boolean, default: false },
	},

	emits: ['geblokkeerd', 'mailto', 'weergave'],
	data() {
		return { hoogte: 120, eenvoudig: false }
	},

	computed: {
		src() {
			return htmlUrl(this.id)
		},
	},

	watch: {
		afbeeldingen(aan) {
			if (aan) {
				this.toonAfbeeldingen()
			}
		},
	},

	beforeUnmount() {
		this.meter?.disconnect()
		this.stopThema?.()
	},

	methods: {
		doc() {
			try {
				return this.$refs.kader?.contentDocument || null
			} catch {
				return null
			}
		},

		geladen() {
			const doc = this.doc()
			if (!doc || !doc.body) {
				return
			}
			// Alleen onopgemaakte tekst kan veilig de voor- en achtergrond van
			// het leesvenster overnemen. Opmaak met eigen kleuren blijft op wit.
			this.eenvoudig = !doc.querySelector('style, link[rel="stylesheet"], [style], [color], [bgcolor], [background], img, svg, table')
			this.stopThema?.()
			this.stopThema = null
			doc.body.classList.toggle('mp-eenvoudig', this.eenvoudig)
			if (this.eenvoudig) {
				const pasAan = () => {
					const ouder = this.$refs.kader?.parentElement
					if (ouder) {
						const kleuren = getComputedStyle(ouder)
						// Een transparant frame kan wit worden als het kleurenschema
						// van de mail afwijkt van dat van het bovenliggende venster.
						const vlak = kleuren.getPropertyValue('--mp-papier').trim()
						doc.body.style.setProperty('--mp-leesvlak', vlak || '#fff')
						doc.body.style.setProperty('--mp-leeskleur', vlak ? kleuren.color : '#1c1c1c')
						doc.body.style.setProperty('--mp-linkkleur', (vlak && kleuren.getPropertyValue('--mp-accent')) || '#00679e')
					}
				}
				pasAan()
				const thema = new MutationObserver(pasAan)
				for (const el of [document.documentElement, document.body]) {
					thema.observe(el, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-themes', 'data-theme-dark'] })
				}
				const systeem = window.matchMedia('(prefers-color-scheme: dark)')
				systeem.addEventListener('change', pasAan)
				this.stopThema = () => {
					thema.disconnect()
					systeem.removeEventListener('change', pasAan)
				}
			}
			const stijl = doc.createElement('style')
			stijl.textContent = STIJL
			doc.head.prepend(stijl)
			const basis = doc.createElement('base')
			basis.target = '_blank'
			doc.head.append(basis)
			for (const a of doc.querySelectorAll('a[href]')) {
				a.target = '_blank'
				a.rel = 'noopener noreferrer'
			}
			// Een mailto-link opent een nieuw bericht in OneSpace Mail in plaats van het mailprogramma (LI9)
			doc.addEventListener('click', (e) => {
				const mailto = ontleedMailto(e.target?.closest?.('a[href]')?.getAttribute('href'))
				if (mailto) {
					e.preventDefault()
					this.$emit('mailto', mailto)
				}
			}, true)
			const geblokkeerd = this.haalImportsWeg(doc) + doc.querySelectorAll('[data-original-src], [data-original-style]').length
			this.$emit('geblokkeerd', geblokkeerd)
			if (this.afbeeldingen) {
				this.toonAfbeeldingen()
			}
			// De HTML van Mail heeft geen doctype; de body vult dan altijd het hele kader. Daarom meten we
			// een eigen omhulsel om de inhoud heen.
			const hul = doc.createElement('div')
			hul.id = 'mp-inhoud'
			hul.append(...doc.body.childNodes)
			doc.body.append(hul)
			this.hul = hul
			this.$emit('weergave', hul)
			this.meet()
			this.meter?.disconnect()
			this.meter = new ResizeObserver(() => this.meet())
			this.meter.observe(hul)
			for (const img of doc.images) {
				img.addEventListener('load', () => this.meet())
			}
		},

		/**
		 * Verdediging in de diepte: Mail laat @import in een <style> staan. De CSP van Mail houdt het
		 * laden tegen; hier verdwijnt de regel ook uit het document. Komt nooit terug, ook niet bij
		 * "afbeeldingen tonen".
		 *
		 * @param {Document} doc document in het kader
		 * @return {number} aantal weggehaalde @import-regels
		 */
		haalImportsWeg(doc) {
			let weg = 0
			for (const sheet of [...doc.styleSheets]) {
				try {
					const regels = sheet.cssRules
					for (let i = regels.length - 1; i >= 0; i--) {
						if (regels[i].type === CSSRule.IMPORT_RULE) {
							sheet.deleteRule(i)
							weg++
						}
					}
				} catch {
					// sheet van een ander domein: niet leesbaar
				}
			}
			for (const el of doc.querySelectorAll('style')) {
				const tekst = el.textContent || ''
				if (/@import/i.test(tekst)) {
					el.textContent = tekst.replace(/@import[^;]*;?/gi, '')
				}
			}
			return weg
		},

		meet() {
			if (this.hul) {
				this.hoogte = Math.max(40, Math.ceil(this.hul.getBoundingClientRect().height) + 20)
			}
		},

		/** Zet de externe afbeeldingen terug; ze lopen via de afbeeldingsproxy van Mail. */
		toonAfbeeldingen() {
			const doc = this.doc()
			if (!doc) {
				return
			}
			for (const el of doc.querySelectorAll('[data-original-src]')) {
				el.setAttribute('src', el.getAttribute('data-original-src'))
				el.removeAttribute('data-original-src')
				if (!el.hasAttribute('data-original-style')) {
					el.style.removeProperty('display')
				}
			}
			for (const el of doc.querySelectorAll('[data-original-style]')) {
				el.setAttribute('style', el.getAttribute('data-original-style'))
				el.removeAttribute('data-original-style')
			}
			this.$nextTick(() => this.meet())
		},
	},
}
</script>

<style scoped>
.htmlkader {
	display: block;
	width: 100%;
	border: 0;
	background: #fff;
	border-radius: var(--border-radius, 6px);
}
.htmlkader--eenvoudig {
	background: var(--mp-papier);
}
</style>
