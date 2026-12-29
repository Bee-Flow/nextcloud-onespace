<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Gedeelde opmaakbalk voor een bewerkbare tekst (opsteller en handtekening, 1.5.0): opmaak, link,
     afbeeldingen in de tekst (met maat), tabel en tekst herschrijven met de AI van Nextcloud. -->
<template>
	<div class="ob" role="group" :aria-label="t('Opmaak')">
		<button
			v-for="k in basis"
			:key="k.cmd"
			type="button"
			class="mp-icoonknop"
			:class="{ 'mp-icoonknop--aan': actief[k.cmd] }"
			:title="k.naam"
			:aria-label="k.naam"
			:aria-pressed="k.wissel ? String(Boolean(actief[k.cmd])) : null"
			:data-opmaak="k.cmd"
			@mousedown.prevent
			@click="doe(k.cmd)">
			<component :is="k.icoon" :size="20" />
		</button>
		<template v-if="uitgebreid">
			<span class="ob__streep" />
			<select
				class="ob__keuze"
				:title="t('Lettertype')"
				:aria-label="t('Lettertype')"
				data-opmaak="lettertype"
				@change="doe('fontName', $event.target.value, true); $event.target.value = ''">
				<option value="">
					{{ t('Lettertype') }}
				</option>
				<option
					v-for="f in lettertypen"
					:key="f"
					:value="f"
					:style="{ fontFamily: f }">
					{{ f }}
				</option>
			</select>
			<select
				class="ob__keuze ob__keuze--smal"
				:title="t('Tekstgrootte')"
				:aria-label="t('Tekstgrootte')"
				data-opmaak="grootte"
				@change="doe('fontSize', $event.target.value, true); $event.target.value = ''">
				<option value="">
					{{ t('Grootte') }}
				</option>
				<option v-for="g in groottes" :key="g.id" :value="g.id">
					{{ g.naam }}
				</option>
			</select>
			<label class="mp-icoonknop ob__kleur" :title="t('Tekstkleur')">
				<IconPalette :size="20" />
				<input
					type="color"
					:aria-label="t('Tekstkleur')"
					data-opmaak="kleur"
					value="#1a1a1a"
					@change="doe('foreColor', $event.target.value, true)">
			</label>
			<button
				v-for="u in uitlijning"
				:key="u.cmd"
				type="button"
				class="mp-icoonknop"
				:title="u.naam"
				:aria-label="u.naam"
				:data-opmaak="u.cmd"
				@mousedown.prevent
				@click="doe(u.cmd, null, true)">
				<component :is="u.icoon" :size="20" />
			</button>
		</template>
		<span class="ob__streep" />
		<button
			type="button"
			class="mp-icoonknop"
			:title="t('Link invoegen')"
			:aria-label="t('Link invoegen')"
			data-opmaak="link"
			@mousedown.prevent
			@click="link">
			<IconLink :size="20" />
		</button>
		<button
			type="button"
			class="mp-icoonknop"
			:title="t('Afbeelding invoegen')"
			:aria-label="t('Afbeelding invoegen')"
			data-opmaak="afbeelding"
			@mousedown.prevent
			@click="kiesBeeld">
			<IconImage :size="20" />
		</button>
		<button
			v-if="uitgebreid"
			type="button"
			class="mp-icoonknop"
			:title="t('Tabel invoegen (bijvoorbeeld logo naast naam)')"
			:aria-label="t('Tabel invoegen (bijvoorbeeld logo naast naam)')"
			data-opmaak="tabel"
			@mousedown.prevent
			@click="tabel">
			<IconTable :size="20" />
		</button>
		<button
			type="button"
			class="mp-icoonknop"
			:title="t('Opmaak wissen')"
			:aria-label="t('Opmaak wissen')"
			data-opmaak="wis"
			@mousedown.prevent
			@click="doe('removeFormat')">
			<IconFormatClear :size="20" />
		</button>
		<template v-if="aiAan">
			<span class="ob__streep" />
			<Uitklap :label="t('Tekst bewerken met AI')">
				<template #knop>
					<button
						type="button"
						class="mp-tekstknop"
						data-opmaak="ai"
						aria-haspopup="menu"
						:disabled="!selectie"
						:title="selectie ? t('Geselecteerde tekst bewerken met AI') : t('Selecteer eerst tekst om die met AI te bewerken')"
						@mousedown.prevent>
						<IconAi :size="20" />
						<span>{{ t('AI') }}</span>
					</button>
				</template>
				<button
					v-for="k in aiKeuzes"
					:key="k.id"
					type="button"
					class="keuze"
					:data-ai="k.id"
					@click="startAi(k.id)">
					<span class="keuze__tekst">{{ k.naam }}</span>
				</button>
			</Uitklap>
		</template>
		<slot />
		<span
			v-if="beeld"
			class="ob__beeld"
			role="group"
			:aria-label="t('Afbeelding')">
			<span class="ob__streep" />
			<span class="ob__label">{{ t('Afbeelding:') }}</span>
			<button
				v-for="m in maten"
				:key="m.id"
				type="button"
				class="mp-tekstknop"
				:class="{ 'mp-tekstknop--aan': beeldMaat === m.id }"
				:aria-pressed="String(beeldMaat === m.id)"
				:data-beeld="m.id"
				@mousedown.prevent
				@click="maat(m.id)">
				{{ m.naam }}
			</button>
			<button
				type="button"
				class="mp-icoonknop"
				:title="t('Afbeelding verwijderen')"
				:aria-label="t('Afbeelding verwijderen')"
				data-beeld="weg"
				@mousedown.prevent
				@click="beeldWeg">
				<IconDelete :size="18" />
			</button>
		</span>

		<Dialoog v-if="ai" :titel="t('Tekst bewerken met AI')" @sluit="stopAi">
			<div v-if="ai.stap === 'bezig'" class="ob__ai-bezig" data-ai-stap="bezig">
				<span class="ob__spinner" aria-hidden="true" />
				<span role="status">{{ t('De AI van Nextcloud is bezig… Dit kan even duren.') }}</span>
			</div>
			<div v-else-if="ai.stap === 'voorstel'" data-ai-stap="voorstel">
				<p class="ob__ai-kop">
					{{ ai.soort === 'fouten' ? t('Gevonden fouten') : t('Voorstel') }}
				</p>
				<div class="ob__ai-tekst" data-ai="voorstel">
					{{ ai.tekst }}
				</div>
				<p v-if="ai.soort !== 'fouten'" class="ob__ai-uitleg">
					{{ t('Bij vervangen wordt de geselecteerde tekst gewone tekst (vet, kleur en links binnen de selectie vervallen). Met Ctrl+Z of "Ongedaan maken" zet je het terug.') }}
				</p>
			</div>
			<p
				v-else
				class="ob__ai-fout"
				role="alert"
				data-ai-stap="fout">
				{{ ai.fout }}
			</p>
			<template #knoppen>
				<button
					type="button"
					class="mp-knop"
					data-ai-knop="annuleer"
					@click="stopAi">
					{{ ai.stap === 'fout' || ai.soort === 'fouten' ? t('Sluiten') : t('Annuleren') }}
				</button>
				<button
					v-if="ai.stap === 'voorstel' && ai.soort !== 'fouten'"
					type="button"
					class="mp-knop mp-knop--primair"
					data-ai-knop="vervang"
					data-autofocus
					@click="vervangAi">
					{{ t('Vervangen') }}
				</button>
			</template>
		</Dialoog>
	</div>
</template>

<script>
import { markRaw } from 'vue'
import IconAi from 'vue-material-design-icons/CreationOutline.vue'
import IconAlignCenter from 'vue-material-design-icons/FormatAlignCenter.vue'
import IconAlignLeft from 'vue-material-design-icons/FormatAlignLeft.vue'
import IconAlignRight from 'vue-material-design-icons/FormatAlignRight.vue'
import IconBold from 'vue-material-design-icons/FormatBold.vue'
import IconFormatClear from 'vue-material-design-icons/FormatClear.vue'
import IconItalic from 'vue-material-design-icons/FormatItalic.vue'
import IconListBulleted from 'vue-material-design-icons/FormatListBulleted.vue'
import IconListNumbered from 'vue-material-design-icons/FormatListNumbered.vue'
import IconQuote from 'vue-material-design-icons/FormatQuoteClose.vue'
import IconUnderline from 'vue-material-design-icons/FormatUnderline.vue'
import IconImage from 'vue-material-design-icons/ImageOutline.vue'
import IconLink from 'vue-material-design-icons/LinkVariant.vue'
import IconPalette from 'vue-material-design-icons/Palette.vue'
import IconTable from 'vue-material-design-icons/TableLarge.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Dialoog from './Dialoog.vue'
import Uitklap from './Uitklap.vue'
import { aiBeschikbaar, AiFout, bewerkTekst, MAX_TEKENS, TIJDSLIMIET_MS } from '../services/ai.js'
import { beeldBytes, BeeldFout, GRENZEN, maakBeeld, maatVan, MAX_BESTAND, TOEGESTAAN, zetMaat } from '../services/beeld.js'
import { vraagTekst } from '../services/dialoog.js'
import { meld } from '../services/meldingen.js'
import { escapeHtml, grootte } from '../services/tekst.js'

export default {
	name: 'Opmaakbalk',
	components: { Dialoog, IconAi, IconDelete, IconFormatClear, IconImage, IconLink, IconPalette, IconTable, Uitklap },
	props: {
		/** Geeft het bewerkbare element (contenteditable). */
		editor: { type: Function, required: true },
		/** 'bericht' of 'handtekening': welke knoppen en welke grenzen voor afbeeldingen. */
		soort: { type: String, default: 'bericht' },
	},

	emits: ['gewijzigd', 'fout'],
	data() {
		return { actief: {}, selectie: false, beeld: null, beeldMaat: '', aiAan: false, aiTekst: false, aiFouten: false, ai: null }
	},

	computed: {
		uitgebreid() {
			return this.soort === 'handtekening'
		},

		basis() {
			const k = [
				{ cmd: 'bold', naam: this.t('Vet (Ctrl+B)'), icoon: markRaw(IconBold), wissel: true },
				{ cmd: 'italic', naam: this.t('Cursief (Ctrl+I)'), icoon: markRaw(IconItalic), wissel: true },
				{ cmd: 'underline', naam: this.t('Onderstrepen (Ctrl+U)'), icoon: markRaw(IconUnderline), wissel: true },
			]
			if (this.soort === 'bericht') {
				k.push(
					{ cmd: 'insertUnorderedList', naam: this.t('Lijst met opsommingstekens'), icoon: markRaw(IconListBulleted), wissel: true },
					{ cmd: 'insertOrderedList', naam: this.t('Genummerde lijst'), icoon: markRaw(IconListNumbered), wissel: true },
					{ cmd: 'formatBlock', naam: this.t('Citaat'), icoon: markRaw(IconQuote) },
				)
			}
			return k
		},

		uitlijning() {
			return [
				{ cmd: 'justifyLeft', naam: this.t('Links uitlijnen'), icoon: markRaw(IconAlignLeft) },
				{ cmd: 'justifyCenter', naam: this.t('Centreren'), icoon: markRaw(IconAlignCenter) },
				{ cmd: 'justifyRight', naam: this.t('Rechts uitlijnen'), icoon: markRaw(IconAlignRight) },
			]
		},

		lettertypen() {
			return ['Arial', 'Calibri', 'Georgia', 'Helvetica', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Courier New']
		},

		groottes() {
			return [
				{ id: '1', naam: this.t('Heel klein') },
				{ id: '2', naam: this.t('Klein') },
				{ id: '3', naam: this.t('Normaal') },
				{ id: '4', naam: this.t('Groot') },
				{ id: '5', naam: this.t('Groter') },
				{ id: '6', naam: this.t('Heel groot') },
			]
		},

		maten() {
			return [{ id: 'klein', naam: this.t('Klein') }, { id: 'middel', naam: this.t('Middel') }, { id: 'origineel', naam: this.t('Origineel') }]
		},

		aiKeuzes() {
			const fouten = this.aiFouten ? [{ id: 'fouten', naam: this.t('Fouten tonen (zonder te vervangen)') }] : []
			if (!this.aiTekst) {
				return fouten
			}
			return [
				{ id: 'corrigeren', naam: this.t('Spelling en grammatica corrigeren') },
				{ id: 'formeler', naam: this.t('Herschrijven: formeler') },
				{ id: 'vriendelijker', naam: this.t('Herschrijven: vriendelijker') },
				{ id: 'korter', naam: this.t('Herschrijven: korter') },
				{ id: 'duidelijker', naam: this.t('Herschrijven: duidelijker') },
				{ id: 'engels', naam: this.t('Vertalen naar het Engels') },
				{ id: 'nederlands', naam: this.t('Vertalen naar het Nederlands') },
				...fouten,
			]
		},
	},

	mounted() {
		document.addEventListener('selectionchange', this.volgSelectie)
		document.addEventListener('mousedown', this.klik, true)
		document.addEventListener('keydown', this.toets, true)
		aiBeschikbaar().then((b) => {
			this.aiAan = b.tekst || b.fouten
			this.aiTekst = b.tekst
			this.aiFouten = b.fouten
		})
	},

	beforeUnmount() {
		document.removeEventListener('selectionchange', this.volgSelectie)
		document.removeEventListener('mousedown', this.klik, true)
		document.removeEventListener('keydown', this.toets, true)
		this.ai?.stop?.abort()
		this.kiesAf()
	},

	methods: {
		el() {
			return this.editor()
		},

		/** Onthoud de laatste selectie in de editor: knoppen, keuzelijsten en vensters nemen de focus over. */
		volgSelectie() {
			const ed = this.el()
			const sel = window.getSelection()
			if (!ed || !sel?.rangeCount || !ed.contains(sel.anchorNode)) {
				return
			}
			this.bereik = sel.getRangeAt(0).cloneRange()
			this.selectie = !this.bereik.collapsed && Boolean(sel.toString().trim())
			const uit = {}
			for (const cmd of ['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList']) {
				try {
					uit[cmd] = document.queryCommandState(cmd)
				} catch {
					uit[cmd] = false
				}
			}
			this.actief = uit
		},

		/**
		 * Zet de focus en de onthouden selectie terug in de editor.
		 *
		 * @param {Range|null} [bereik] opgeslagen selectie in de editor
		 */
		herstel(bereik = this.bereik) {
			const ed = this.el()
			ed.focus()
			if (bereik && ed.contains(bereik.commonAncestorContainer)) {
				const sel = window.getSelection()
				sel.removeAllRanges()
				sel.addRange(bereik)
			}
		},

		doe(cmd, waarde = null, css = false) {
			if (cmd === 'fontName' || cmd === 'fontSize') {
				if (!waarde) {
					return
				}
			}
			this.herstel()
			document.execCommand('styleWithCSS', false, css)
			if (cmd === 'formatBlock') {
				const inCitaat = window.getSelection().anchorNode?.parentElement?.closest('blockquote')
				document.execCommand('formatBlock', false, inCitaat ? 'p' : 'blockquote')
			} else {
				document.execCommand(cmd, false, waarde)
			}
			document.execCommand('styleWithCSS', false, false)
			this.volgSelectie()
			this.$emit('gewijzigd')
		},

		async link() {
			const sel = window.getSelection()
			const ed = this.el()
			const bereik = sel.rangeCount && ed.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : this.bereik
			const tekst = bereik ? bereik.toString() : ''
			const adres = await vraagTekst({ titel: this.t('Link invoegen'), label: this.t('Webadres'), waarde: 'https://', knop: this.t('Invoegen') })
			if (!adres || !/^(https?:\/\/|mailto:)\S+$/i.test(adres.trim())) {
				if (adres) {
					this.$emit('fout', this.t('Dat is geen geldig webadres (begin met https://).'))
				}
				return
			}
			this.herstel(bereik)
			const veilig = escapeHtml(adres.trim())
			document.execCommand('insertHTML', false, `<a href="${veilig}">${escapeHtml(tekst || adres.trim())}</a>`)
			this.$emit('gewijzigd')
		},

		tabel() {
			this.herstel()
			const cel = 'padding:0 16px 0 0;vertical-align:top'
			document.execCommand('insertHTML', false, `<table style="border-collapse:collapse"><tbody><tr><td style="${cel}">${escapeHtml(this.t('Logo'))}</td><td style="vertical-align:top">${escapeHtml(this.t('Naam'))}<br>${escapeHtml(this.t('Functie'))}</td></tr></tbody></table><p><br></p>`)
			this.$emit('gewijzigd')
		},

		// ---------- Afbeeldingen ----------

		kiesBeeld() {
			// Een los invoerveld (niet in de pagina): zo blijft er één bestandsveld voor bijlagen in de opsteller
			const invoer = document.createElement('input')
			invoer.type = 'file'
			invoer.accept = TOEGESTAAN.join(',')
			invoer.multiple = true
			invoer.addEventListener('change', () => this.voegBeeldenIn([...invoer.files]))
			invoer.click()
		},

		/**
		 * Voeg afbeeldingen in op de plek van de cursor (of op een punt, bij slepen).
		 *
		 * @param {File[]} bestanden afbeeldingen
		 * @param {{x: number, y: number}} [punt] plek in het venster (slepen)
		 * @return {Promise<number>} aantal ingevoegd
		 */
		async voegBeeldenIn(bestanden, punt = null) {
			const g = GRENZEN[this.soort === 'handtekening' ? 'handtekening' : 'bericht']
			let aantal = 0
			for (const bestand of bestanden) {
				try {
					const b = await maakBeeld(bestand, this.soort === 'handtekening' ? 'handtekening' : 'bericht')
					if (beeldBytes(this.el()) + b.bytes > g.totaal) {
						this.$emit('fout', this.soort === 'handtekening'
							? this.t('De afbeeldingen in een handtekening mogen samen niet groter zijn dan {max}.', { max: grootte(g.totaal) })
							: this.t('De afbeeldingen in de tekst mogen samen niet groter zijn dan {max}. Voeg "{naam}" toe als bijlage.', { max: grootte(g.totaal), naam: bestand.name }))
						continue
					}
					if (punt && document.caretRangeFromPoint) {
						const r = document.caretRangeFromPoint(punt.x, punt.y)
						if (r && this.el().contains(r.startContainer)) {
							this.bereik = r
						}
					}
					this.herstel()
					if (!this.bereik || !this.el().contains(window.getSelection().anchorNode)) {
						this.zetVoorHandtekening()
					}
					const breed = this.soort === 'handtekening' ? Math.min(b.breed, 300) : b.breed
					document.execCommand('insertHTML', false, `<img src="${b.src}" alt="${escapeHtml(bestand.name || '')}" width="${breed}" style="max-width:100%;height:auto">`)
					aantal++
				} catch (e) {
					this.$emit('fout', this.beeldFout(e, bestand))
				}
			}
			if (aantal) {
				this.$emit('gewijzigd')
			}
			return aantal
		},

		/** Zonder cursor in de tekst: een nieuwe regel vóór de handtekening of het citaat. */
		zetVoorHandtekening() {
			const ed = this.el()
			let merk = ed.querySelector('[data-handtekening], [data-citaat], blockquote')
			while (merk && merk.parentNode !== ed) {
				merk = merk.parentNode
			}
			const p = document.createElement('p')
			p.append(document.createElement('br'))
			ed.insertBefore(p, merk || null)
			const r = document.createRange()
			r.setStart(p, 0)
			r.collapse(true)
			this.bereik = r
			this.herstel(r)
		},

		beeldFout(e, bestand) {
			const naam = bestand?.name || this.t('afbeelding')
			if (!(e instanceof BeeldFout)) {
				return this.t('"{naam}" kon niet ingevoegd worden.', { naam })
			}
			if (e.reden === 'soort') {
				return this.t('"{naam}" is geen afbeelding die in de tekst kan (alleen PNG, JPEG, GIF of WebP).', { naam })
			}
			if (e.reden === 'kapot') {
				return this.t('"{naam}" kon niet gelezen worden als afbeelding.', { naam })
			}
			if (e.reden === 'te-groot-bestand') {
				return this.t('"{naam}" is te groot ({grootte}; maximaal {max}).', { naam, grootte: grootte(e.bytes), max: grootte(MAX_BESTAND) })
			}
			const g = GRENZEN[this.soort === 'handtekening' ? 'handtekening' : 'bericht']
			return this.t('"{naam}" is ook na verkleinen te groot (maximaal {max} per afbeelding).', { naam, max: grootte(g.perStuk) })
		},

		klik(e) {
			const ed = this.el()
			if (!ed) {
				return
			}
			if (ed.contains(e.target) && e.target.tagName === 'IMG') {
				this.kiesAf()
				this.beeld = e.target
				this.beeld.setAttribute('data-mp-gekozen', '1')
				this.beeldMaat = maatVan(this.beeld)
				// Bij een klik op een afbeelding kan Chromium de focus in de
				// editor zetten, maar de selectie in het onderwerp laten staan.
				// Laat de eigen cursorplaatsing van de browser eerst afronden.
				requestAnimationFrame(() => this.herstelBeeldCursor())
				return
			}
			// Een klik op de eigen knoppen houdt de afbeelding gekozen
			if (this.beeld && !this.$el.contains(e.target)) {
				this.kiesAf()
			}
		},

		herstelBeeldCursor() {
			if (!this.beeld) {
				return
			}
			const ed = this.el()
			if (!ed || document.activeElement !== ed || !ed.contains(this.beeld) || ed.contains(window.getSelection()?.anchorNode)) {
				return
			}
			const r = document.createRange()
			const blok = this.beeld.closest('[data-handtekening], [data-citaat], blockquote')
			if (blok) {
				r.setStartBefore(blok)
			} else {
				r.setStartAfter(this.beeld)
			}
			r.collapse(true)
			this.herstel(r)
		},

		toets(e) {
			if (!this.beeld || !this.el()?.contains(e.target)) {
				return
			}
			if (e.key === 'Delete' || e.key === 'Backspace') {
				e.preventDefault()
				this.beeldWeg()
			} else {
				this.herstelBeeldCursor()
				this.kiesAf()
			}
		},

		kiesAf() {
			this.beeld?.removeAttribute('data-mp-gekozen')
			this.beeld = null
		},

		maat(m) {
			if (!this.beeld) {
				return
			}
			zetMaat(this.beeld, m)
			this.beeldMaat = maatVan(this.beeld)
			this.$emit('gewijzigd')
		},

		beeldWeg() {
			if (!this.beeld) {
				return
			}
			const b = this.beeld
			this.kiesAf()
			// Via de editor, zodat Ctrl+Z het terugzet
			const r = document.createRange()
			r.selectNode(b)
			this.herstel(r)
			document.execCommand('delete')
			if (b.isConnected) {
				b.remove()
			}
			this.$emit('gewijzigd')
		},

		// ---------- AI ----------

		async startAi(soort) {
			const bereik = this.bereik?.cloneRange()
			const tekst = bereik?.toString() || ''
			if (!bereik || bereik.collapsed || !tekst.trim()) {
				this.$emit('fout', this.t('Selecteer eerst de tekst die je wilt laten bewerken.'))
				return
			}
			if (tekst.length > MAX_TEKENS) {
				this.$emit('fout', this.t('Selecteer minder tekst (maximaal {max} tekens).', { max: MAX_TEKENS }))
				return
			}
			const stop = new AbortController()
			const nr = (this.aiNr = (this.aiNr || 0) + 1)
			const ai = { nr, soort, stap: 'bezig', bereik, stop, tekst: '', fout: '' }
			this.ai = ai
			const nogDezelfde = () => this.ai?.nr === nr
			try {
				const uit = await bewerkTekst(soort, tekst, { signal: stop.signal })
				if (nogDezelfde()) {
					this.ai = { ...ai, stap: 'voorstel', tekst: uit }
				}
			} catch (e) {
				if (!nogDezelfde() || (e instanceof AiFout && e.soort === 'afgebroken')) {
					return
				}
				this.ai = { ...ai, stap: 'fout', fout: this.aiFout(e) }
			}
		},

		aiFout(e) {
			const soort = e instanceof AiFout ? e.soort : 'mislukt'
			if (soort === 'geen') {
				this.aiAan = false
				return this.t('AI is in Nextcloud niet (meer) ingesteld. Vraag de beheerder om een AI-dienst voor tekst in te stellen.')
			}
			if (soort === 'tijd') {
				return this.t('De AI gaf binnen {minuten} minuten geen antwoord. Probeer het later opnieuw.', { minuten: Math.round(TIJDSLIMIET_MS / 60000) })
			}
			if (soort === 'leeg') {
				return this.t('De AI gaf een leeg antwoord. Probeer het opnieuw of kies een andere opdracht.')
			}
			return this.t('De AI kon deze tekst niet bewerken. Probeer het later opnieuw.')
		},

		stopAi() {
			this.ai?.stop?.abort()
			this.ai = null
		},

		vervangAi() {
			const ai = this.ai
			this.ai = null
			if (!ai?.tekst || ai.soort === 'fouten') {
				return
			}
			const ed = this.el()
			if (!ed.contains(ai.bereik.startContainer) || !ed.contains(ai.bereik.endContainer)) {
				this.$emit('fout', this.t('De geselecteerde tekst is intussen veranderd. Selecteer hem opnieuw.'))
				return
			}
			this.$nextTick(() => {
				this.herstel(ai.bereik)
				// Platte tekst: niets van de AI komt als HTML in de editor; de browser houdt Ctrl+Z bij
				document.execCommand('insertText', false, ai.tekst)
				this.$emit('gewijzigd')
				meld(this.t('Tekst vervangen door het voorstel van de AI'), {
					soort: 'goed',
					duur: 10000,
					actie: {
						tekst: this.t('Ongedaan maken'),
						doe: () => {
							this.el()?.focus()
							document.execCommand('undo')
							this.$emit('gewijzigd')
						},
					},
				})
			})
		},
	},
}
</script>

<style scoped>
.ob {
	display: contents;
}

.ob__streep {
	width: 1px;
	height: 22px;
	margin: 0 6px;
	background: var(--color-border-dark);
}

.ob__keuze {
	height: 32px;
	min-height: 0;
	max-width: 130px;
	margin: 0 2px;
	padding: 0 6px;
	font-size: 13px;
}

.ob__keuze--smal {
	max-width: 100px;
}

.ob__kleur {
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.ob__kleur input {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	min-height: 0;
	margin: 0;
	padding: 0;
	opacity: 0;
	cursor: pointer;
}

.ob__beeld {
	display: inline-flex;
	align-items: center;
	gap: 2px;
}

.ob__label {
	font-size: 13px;
	color: var(--color-text-maxcontrast);
	margin-inline-end: 4px;
}

.mp-tekstknop--aan {
	background: var(--color-primary-element-light);
}

.ob__ai-bezig {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 0;
}

.ob__spinner {
	width: 22px;
	height: 22px;
	border: 3px solid var(--color-border-dark);
	border-top-color: var(--color-primary-element);
	border-radius: 50%;
	animation: ob-draai 0.9s linear infinite;
}

@keyframes ob-draai {
	to { transform: rotate(360deg); }
}

.ob__ai-kop {
	margin: 0 0 6px;
	font-weight: 600;
}

.ob__ai-tekst {
	max-height: 40vh;
	overflow: auto;
	padding: 10px 12px;
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius, 6px);
	white-space: pre-wrap;
}

.ob__ai-uitleg {
	margin: 8px 0 0;
	font-size: 13px;
	color: var(--color-text-maxcontrast);
}

.ob__ai-fout {
	margin: 0;
}
</style>
