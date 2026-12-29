<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- De opsteller: in het leesvenster of als los, zwevend venster. -->
<template>
	<section
		class="op"
		:class="['op--' + o.plek, { 'op--klein': o.klein, 'op--groot': groot, 'op--sleep': sleept }]"
		:aria-label="titel"
		:data-opsteller="o.id"
		@keydown="toets"
		@dragover.prevent="sleepOver"
		@dragleave="sleept = false"
		@drop.prevent="laatVallen">
		<header class="op__kop" @dblclick="o.plek === 'venster' && (o.klein = !o.klein)">
			<button
				v-if="staat.smal"
				type="button"
				class="mp-knop op__terug"
				:title="t('Terug (concept bewaren)')"
				data-knop="sluit"
				@click="sluit(false)">
				{{ t('Terug') }}
			</button>
			<h2 class="op__titel">
				{{ o.klein && o.onderwerp ? o.onderwerp : titel }}
			</h2>
			<span class="op__status" aria-live="polite">{{ o.klein ? '' : o.status }}</span>
			<button
				v-if="o.plek === 'venster' && !staat.smal"
				type="button"
				class="mp-icoonknop"
				:title="o.klein ? t('Venster tonen') : t('Minimaliseren')"
				:aria-label="o.klein ? t('Venster tonen') : t('Minimaliseren')"
				data-knop="klein"
				@click="o.klein = !o.klein">
				<IconMaximize v-if="o.klein" :size="18" />
				<IconMinimize v-else :size="18" />
			</button>
			<button
				v-if="o.plek === 'venster' && !o.klein && !staat.smal"
				type="button"
				class="mp-icoonknop"
				:title="groot ? t('Kleiner venster') : t('Groter venster')"
				:aria-label="groot ? t('Kleiner venster') : t('Groter venster')"
				@click="groot = !groot">
				<IconArrowCollapse v-if="groot" :size="18" />
				<IconArrowExpand v-else :size="18" />
			</button>
			<button
				v-if="o.plek === 'inline'"
				type="button"
				class="mp-icoonknop"
				:title="t('Openen in los venster')"
				:aria-label="t('Openen in los venster')"
				data-knop="losmaken"
				@click="losmaken">
				<IconOpenInNew :size="18" />
			</button>
			<button
				v-if="!staat.smal"
				type="button"
				class="mp-icoonknop"
				:title="t('Sluiten (concept bewaren)')"
				:aria-label="t('Sluiten (concept bewaren)')"
				data-knop="sluit"
				@click="sluit(false)">
				<IconClose :size="18" />
			</button>
		</header>

		<div v-show="!o.klein" class="op__lijf">
			<div class="op__velden">
				<div v-if="staat.accounts.length > 1" class="op__veld">
					<label :for="'op-van-' + o.id">{{ t('Van') }}</label>
					<select
						:id="'op-van-' + o.id"
						v-model="o.accountId"
						class="op__van"
						:disabled="wisselt"
						@change="wisselAccount">
						<option v-for="a in staat.accounts" :key="a.id" :value="a.id">
							{{ a.name }} &lt;{{ a.emailAddress }}&gt;
						</option>
					</select>
				</div>
				<div class="op__veld">
					<label :for="'op-aan-' + o.id">{{ t('Aan') }}</label>
					<AdresVeld
						:id="'op-aan-' + o.id"
						ref="aan"
						v-model="o.to"
						:label="t('Aan')"
						@update:modelValue="gewijzigd" />
					<button
						v-if="!toonCc"
						type="button"
						class="mp-linkknop"
						data-knop="cc"
						@click="toonVeld('Cc')">
						{{ t('CC') }}
					</button>
					<button
						v-if="!toonBcc"
						type="button"
						class="mp-linkknop"
						data-knop="bcc"
						@click="toonVeld('Bcc')">
						{{ t('BCC') }}
					</button>
				</div>
				<div v-if="toonCc" class="op__veld">
					<label :for="'op-cc-' + o.id">{{ t('CC') }}</label>
					<AdresVeld
						:id="'op-cc-' + o.id"
						ref="cc"
						v-model="o.cc"
						:label="t('CC')"
						@update:modelValue="gewijzigd" />
				</div>
				<div v-if="toonBcc" class="op__veld">
					<label :for="'op-bcc-' + o.id">{{ t('BCC') }}</label>
					<AdresVeld
						:id="'op-bcc-' + o.id"
						ref="bcc"
						v-model="o.bcc"
						:label="t('BCC')"
						@update:modelValue="gewijzigd" />
				</div>
				<div v-if="handLijst.length" class="op__veld">
					<label :for="'op-hand-' + o.id">{{ t('Handtekening') }}</label>
					<select
						:id="'op-hand-' + o.id"
						class="op__hand"
						data-op="handtekening"
						:value="handKeuze"
						@change="kiesHandtekening($event.target.value)">
						<option value="">
							{{ t('Geen') }}
						</option>
						<option v-if="handKeuze === 'eigen'" value="eigen">
							{{ t('(zoals in het concept)') }}
						</option>
						<option v-for="h in handLijst" :key="h.id" :value="h.id">
							{{ h.id === handStandaard ? t('{naam} (standaard)', { naam: h.naam }) : h.naam }}
						</option>
					</select>
				</div>
				<div class="op__veld">
					<label :for="'op-onderwerp-' + o.id">{{ t('Onderwerp') }}</label>
					<input
						:id="'op-onderwerp-' + o.id"
						v-model="o.onderwerp"
						type="text"
						class="op__onderwerp"
						@input="gewijzigd">
				</div>
			</div>

			<div class="op__balk" role="toolbar" :aria-label="t('Opmaak')">
				<Opmaakbalk
					ref="balk"
					:editor="() => $refs.editor"
					soort="bericht"
					@gewijzigd="gewijzigd"
					@fout="fout = $event">
					<span class="op__streep" />
					<Uitklap :label="t('Bijlage toevoegen')">
						<template #knop>
							<button
								type="button"
								class="mp-tekstknop"
								data-knop="bijlage"
								aria-haspopup="menu">
								<IconPaperclip :size="20" />
								<span>{{ t('Bijlage') }}</span>
							</button>
						</template>
						<button
							type="button"
							class="keuze"
							data-keuze="computer"
							@click="$refs.bestand.click()">
							<IconLaptop :size="18" />
							<span class="keuze__tekst">{{ t('Van deze computer') }}</span>
						</button>
						<button
							type="button"
							class="keuze"
							data-keuze="bestanden"
							@click="kiezer = 'bijlage'">
							<IconFolder :size="18" />
							<span class="keuze__tekst">{{ t('Uit Nextcloud Bestanden') }}</span>
						</button>
						<button
							type="button"
							class="keuze"
							data-keuze="deellink"
							@click="kiezer = 'link'">
							<IconShare :size="18" />
							<span class="keuze__tekst">{{ t('Deellink naar een bestand invoegen') }}</span>
						</button>
					</Uitklap>
					<button
						type="button"
						class="mp-tekstknop"
						data-knop="geheim"
						aria-haspopup="dialog"
						@click="veiligDelen">
						<IconSlot :size="19" />
						<span>{{ t('Veilig delen') }}</span>
					</button>
					<input
						ref="bestand"
						type="file"
						multiple
						class="mp-verborgen"
						tabindex="-1"
						:aria-label="t('Bestanden kiezen')"
						@change="kiesBestanden">
				</Opmaakbalk>
			</div>

			<div
				ref="editor"
				class="op__editor mp-berichttekst mp-bewerkbaar mp-papier"
				contenteditable="true"
				role="textbox"
				aria-multiline="true"
				:aria-label="t('Tekst van het bericht')"
				@input="gewijzigd"
				@paste="plak"
				@mousedown="klikInLeegte" />

			<ul v-if="o.bijlagen.length || o.uploads.length" class="op__bijlagen" :aria-label="t('Bijlagen')">
				<li v-for="(b, i) in o.bijlagen" :key="b.type + b.id + b.fileName + i" class="op__bijlage">
					<IconPaperclip :size="16" />
					<span class="op__bijlagenaam">{{ b.naam || b.fileName }}</span>
					<span v-if="b.grootte" class="op__bijlagegrootte">{{ grootte(b.grootte) }}</span>
					<button
						type="button"
						class="adres__weg"
						:aria-label="t('Bijlage {naam} verwijderen', { naam: b.naam || b.fileName })"
						@click="o.bijlagen.splice(i, 1); gewijzigd()">
						<IconClose :size="14" />
					</button>
				</li>
				<li v-for="u in o.uploads" :key="'u' + u.id" class="op__bijlage op__bijlage--bezig">
					<IconPaperclip :size="16" />
					<span class="op__bijlagenaam">{{ u.naam }}</span>
					<span class="op__bijlagegrootte">{{ Math.round(u.deel * 100) }}%</span>
				</li>
			</ul>

			<p v-if="fout || o.opslagFout" class="op__fout" role="alert">
				{{ fout || o.opslagFout }}
			</p>

			<p v-if="gepland" class="op__gepland" data-op="gepland">
				{{ t('Gepland voor {moment}', { moment: gepland }) }}
			</p>

			<footer class="op__voet">
				<div class="op__verzend">
					<button
						type="button"
						class="mp-knop mp-knop--primair op__verzendknop"
						data-knop="verzend"
						:disabled="o.bezig || o.uploads.length > 0"
						:title="gepland ? t('Inplannen') : t('Verzenden (Ctrl+Enter)')"
						@click="verzend(null)">
						<IconSend :size="18" />
						{{ o.bezig ? t('Bezig…') : gepland ? t('Inplannen') : t('Verzenden') }}
					</button>
					<Uitklap :label="t('Later verzenden')">
						<template #knop>
							<button
								type="button"
								class="mp-knop mp-knop--primair op__laterknop"
								data-knop="later"
								aria-haspopup="menu"
								:disabled="o.bezig || o.uploads.length > 0"
								:title="t('Later verzenden')"
								:aria-label="t('Later verzenden')">
								<IconChevronDown :size="18" />
							</button>
						</template>
						<div class="keuze__kop">
							{{ t('Later verzenden') }}
						</div>
						<button
							v-if="o.geplandOp"
							type="button"
							class="keuze"
							data-later="nu"
							@click="verzend(null, true)">
							<IconSend :size="18" />
							<span class="keuze__tekst">{{ t('Nu verzenden') }}</span>
						</button>
						<button
							v-for="k in laterKeuzes"
							:key="k.id"
							type="button"
							class="keuze"
							:data-later="k.id"
							@click="verzend(k.wanneer)">
							<IconClock :size="18" />
							<span class="keuze__tekst">{{ k.naam }}</span>
						</button>
						<button
							type="button"
							class="keuze"
							data-later="kies"
							@click="laterKiezen = true">
							<IconCalendar :size="18" />
							<span class="keuze__tekst">{{ t('Kies datum en tijd…') }}</span>
						</button>
					</Uitklap>
				</div>
				<button
					type="button"
					class="mp-tekstknop"
					data-knop="weggooien"
					:aria-label="t('Weggooien')"
					:title="t('Weggooien')"
					@click="sluit(true)">
					<IconDelete :size="18" />
					<span>{{ t('Weggooien') }}</span>
				</button>
			</footer>
		</div>

		<GeheimDelen v-if="geheim" @sluit="geheim = false" @invoegen="voegGeheimIn" />
		<BestandKiezer
			v-if="kiezer"
			:titel="kiezer === 'link' ? t('Bestand kiezen voor een deellink') : t('Bestanden als bijlage toevoegen')"
			:enkel="kiezer === 'link'"
			:knop="kiezer === 'link' ? t('Link invoegen') : ''"
			@sluit="kiezer = null"
			@kies="uitBestanden" />

		<Dialoog
			v-if="laterKiezen"
			:titel="t('Later verzenden')"
			smal
			@sluit="laterKiezen = false">
			<label class="mp-veld">
				<span>{{ t('Verzenden op') }}</span>
				<input
					v-model="laterWaarde"
					type="datetime-local"
					data-autofocus
					:min="nuLokaal"
					max="2036-12-31T23:59">
			</label>
			<template #knoppen>
				<button type="button" class="mp-knop" @click="laterKiezen = false">
					{{ t('Annuleren') }}
				</button>
				<button
					type="button"
					class="mp-knop mp-knop--primair"
					data-knop="later-ok"
					:disabled="!laterWaarde"
					@click="laterKiezen = false; verzend(new Date(laterWaarde))">
					{{ t('Inplannen') }}
				</button>
			</template>
		</Dialoog>
	</section>
</template>

<script>
import IconArrowCollapse from 'vue-material-design-icons/ArrowCollapse.vue'
import IconArrowExpand from 'vue-material-design-icons/ArrowExpand.vue'
import IconCalendar from 'vue-material-design-icons/CalendarOutline.vue'
import IconChevronDown from 'vue-material-design-icons/ChevronDown.vue'
import IconClock from 'vue-material-design-icons/ClockOutline.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import IconFolder from 'vue-material-design-icons/FolderOutline.vue'
import IconLaptop from 'vue-material-design-icons/Laptop.vue'
import IconOpenInNew from 'vue-material-design-icons/OpenInNew.vue'
import IconPaperclip from 'vue-material-design-icons/Paperclip.vue'
import IconSend from 'vue-material-design-icons/Send.vue'
import IconShare from 'vue-material-design-icons/ShareVariantOutline.vue'
import IconSlot from 'vue-material-design-icons/ShieldLockOutline.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import IconMaximize from 'vue-material-design-icons/WindowMaximize.vue'
import IconMinimize from 'vue-material-design-icons/WindowMinimize.vue'
import AdresVeld from './AdresVeld.vue'
import BestandKiezer from './BestandKiezer.vue'
import Dialoog from './Dialoog.vue'
import GeheimDelen from './GeheimDelen.vue'
import Opmaakbalk from './Opmaakbalk.vue'
import Uitklap from './Uitklap.vue'
import { blokHtml, hand, lijstVan, vanAccount } from '../handtekeningen.js'
import { bewaarConcept, handtekeningHtml, IN_DE_WACHT, momentTekst, sluitOpsteller, verstuur, zetBijlagenVast } from '../opstellen.js'
import * as api from '../services/api.js'
import { beeldBytes, GRENZEN, TOEGESTAAN } from '../services/beeld.js'
import { keuzeDatum } from '../services/datum.js'
import { deelLink } from '../services/dav.js'
import { vraag } from '../services/dialoog.js'
import { geldigFragment, metBestand } from '../services/geheim.js'
import { grootte, noemtBijlage, plakHtml, schoonOpstelHtml } from '../services/tekst.js'
import { staat } from '../store.js'

let uploadTeller = 0

/**
 * Een afbeelding die in de tekst kan (de inhoud wordt bij het invoegen nog gecontroleerd).
 *
 * @param {File} f bestand uit de bestandskiezer
 */
const isBeeld = (f) => TOEGESTAAN.includes(String(f.type).toLowerCase())

/** Mail zet een concept na 5 minuten zonder opslag in de map Concepten; ruim daarvoor opnieuw opslaan (OP1). */
const VERS_MS = 3.5 * 60 * 1000
/** Zo vaak kijken of dat nodig is (een tab op de achtergrond doet dit hooguit eens per minuut). */
const KIJK_MS = 30 * 1000

export default {
	name: 'Opstellen',
	components: {
		AdresVeld,
		BestandKiezer,
		Dialoog,
		GeheimDelen,
		IconSlot,
		IconArrowCollapse,
		IconArrowExpand,
		IconCalendar,
		IconChevronDown,
		IconClock,
		IconClose,
		IconDelete,
		IconFolder,
		IconLaptop,
		IconMaximize,
		IconMinimize,
		IconOpenInNew,
		IconPaperclip,
		IconSend,
		IconShare,
		Opmaakbalk,
		Uitklap,
	},

	props: {
		opstellerId: { type: Number, required: true },
	},

	data() {
		// Dezelfde opsteller verhuist mee tussen leesvenster en los venster.
		// Houd de verwijzing ook vast tijdens het afronden van de laatste opslag.
		const o = staat.opstellers.find((item) => item.id === this.opstellerId)
		return {
			staat,
			o,
			toonCc: o.cc.length > 0,
			toonBcc: o.bcc.length > 0,
			groot: false,
			sleept: false,
			fout: '',
			kiezer: null,
			geheim: false,
			laterKiezen: false,
			laterWaarde: '',
			wisselt: false,
			wissel: null,
			handKeuze: '',
			vorigAccount: null,
		}
	},

	computed: {
		titel() {
			return {
				nieuw: this.t('Nieuw bericht'),
				antwoord: this.t('Beantwoorden'),
				allen: this.t('Allen beantwoorden'),
				doorsturen: this.t('Doorsturen'),
				concept: this.t('Concept'),
				uitgaand: this.t('Bericht bewerken'),
			}[this.o.soort] || this.t('Nieuw bericht')
		},

		handLijst() {
			return hand.data && this.o.accountId !== null ? lijstVan(this.o.accountId) : []
		},

		handStandaard() {
			return vanAccount(this.o.accountId)?.standaard || null
		},

		laterKeuzes() {
			const nu = new Date()
			const uit = []
			const tekst = (d) => d.toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })
			if (nu.getHours() < 17) {
				const d = keuzeDatum('vanavond', nu)
				uit.push({ id: 'vanavond', naam: this.t('Vanavond ({tijd})', { tijd: tekst(d) }), wanneer: d })
			}
			const morgen = keuzeDatum('morgen', nu)
			uit.push({ id: 'morgen', naam: this.t('Morgenochtend ({tijd})', { tijd: tekst(morgen) }), wanneer: morgen })
			const week = keuzeDatum('volgendeweek', nu)
			uit.push({ id: 'volgendeweek', naam: this.t('Volgende week ({tijd})', { tijd: tekst(week) }), wanneer: week })
			return uit
		},

		/** Het geplande tijdstip van een bericht uit het Postvak UIT, zolang dat nog komt (OP6). */
		gepland() {
			return this.o.geplandOp && this.o.geplandOp * 1000 > staat.nuTik ? momentTekst(new Date(this.o.geplandOp * 1000)) : ''
		},

		nuLokaal() {
			const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
			return d.toISOString().slice(0, 16)
		},
	},

	mounted() {
		this.vorigAccount = this.o.accountId
		// o.html is opgebouwd uit opgeschoonde delen (zie opstellen.js); hier nogmaals door de zeef
		this.$refs.editor.innerHTML = schoonOpstelHtml(this.o.html) || '<p><br></p>'
		this.handKeuze = this.leesHandKeuze()
		this.$nextTick(() => {
			if (!this.o.to.length) {
				this.$refs.aan.focus()
			} else {
				this.focusEditor()
			}
		})
		this.versTimer = setInterval(this.houdVers, KIJK_MS)
		document.addEventListener('visibilitychange', this.houdVers)
	},

	beforeUnmount() {
		clearTimeout(this.bewaarTimer)
		clearInterval(this.versTimer)
		document.removeEventListener('visibilitychange', this.houdVers)
		// De opsteller kan ook verdwijnen of verhuizen zonder gesloten te zijn (Postvak UIT, smal venster,
		// leesvenster uit): dan mag de getypte tekst niet weg zijn (OP2)
		if (!staat.opstellers.includes(this.o) || this.o.dicht) {
			this.weg = true
			return
		}
		this.weg = true
		this.legVelden()
		if (this.$refs.editor) {
			this.o.html = this.$refs.editor.innerHTML
		}
		if (this.o.gewijzigd && !this.o.bezig) {
			bewaarConcept(this.o, this.o.html)
		}
	},

	methods: {
		grootte,
		html() {
			return this.$refs.editor ? this.$refs.editor.innerHTML : this.o.html
		},

		focusEditor() {
			const ed = this.$refs.editor
			ed.focus()
			const bereik = document.createRange()
			bereik.setStart(ed.firstChild || ed, 0)
			bereik.collapse(true)
			const sel = window.getSelection()
			sel.removeAllRanges()
			sel.addRange(bereik)
		},

		gewijzigd() {
			this.o.gewijzigd = true
			this.o.versie++
			this.fout = ''
			clearTimeout(this.bewaarTimer)
			if (this.weg) {
				// Een upload die klaar is nadat de opsteller verhuisd is: het nieuwe venster slaat op (houdVers)
				return
			}
			this.bewaarTimer = setTimeout(() => {
				this.bewaarTimer = null
				if (staat.opstellers.includes(this.o) && !this.o.bezig) {
					bewaarConcept(this.o, this.html())
				}
			}, 2500)
		},

		/**
		 * Sla opnieuw op voordat Mail het lokale concept naar de map Concepten verplaatst (OP1). Ook meteen
		 * als het tabblad weer zichtbaar wordt, en als een eerdere opslag mislukt is.
		 */
		houdVers() {
			const o = this.o
			if (o.bezig || o.dicht || this.wisselt || this.bewaarTimer || !staat.opstellers.includes(o)) {
				return
			}
			// Een mislukte eerste opslag met bijlagen van elders niet vanzelf herhalen: Mail kan het concept
			// dan toch al gemaakt hebben, en elke poging gaf er nog een
			const kanOpnieuw = o.conceptId || o.uitgaandId || o.bijlagen.every((b) => b.type === 'local')
			if ((o.gewijzigd && kanOpnieuw) || (o.conceptId && Date.now() - o.laatstBewaard > VERS_MS)) {
				bewaarConcept(o, this.html())
			}
		},

		toonVeld(soort) {
			this['toon' + soort] = true
			this.$nextTick(() => this.$refs[soort.toLowerCase()]?.focus())
		},

		/**
		 * Maak van getypte, nog niet bevestigde adressen ontvangers (in Aan, CC en BCC).
		 *
		 * @return {object|null} het eerste veld waar iets staat dat geen adres is
		 */
		legVelden() {
			const velden = ['aan', 'cc', 'bcc'].map((r) => this.$refs[r]).filter(Boolean)
			return velden.filter((v) => !v.leg() || v.fout)[0] || null
		},

		/**
		 * Een klik in de lege ruimte onder de tekst zet de cursor aan het eind van het eigen antwoord, niet
		 * in het citaat eronder (GE3).
		 *
		 * @param {MouseEvent} e de klik
		 */
		klikInLeegte(e) {
			const ed = this.$refs.editor
			const onder = ed.lastElementChild?.getBoundingClientRect().bottom
			if (e.button !== 0 || e.target !== ed || onder === undefined || e.clientY <= onder) {
				return
			}
			const merk = [...ed.children].find((k) => k.matches('[data-handtekening], [data-citaat], blockquote'))
			e.preventDefault()
			ed.focus()
			let doel = merk ? merk.previousSibling : ed.lastChild
			while (doel?.nodeType === 3 && !doel.nodeValue.trim() && doel.previousSibling) {
				doel = doel.previousSibling
			}
			while (doel?.lastElementChild && /^(UL|OL|LI|DIV)$/.test(doel.tagName) && doel.lastElementChild === doel.lastChild && doel.lastChild.tagName !== 'BR') {
				doel = doel.lastElementChild
			}
			const el = doel?.nodeType === 3 ? doel.parentElement : doel
			if (!doel || el.closest('blockquote, [data-citaat], [data-handtekening]')) {
				doel = document.createElement('p')
				doel.append(document.createElement('br'))
				ed.insertBefore(doel, merk || null)
			}
			const bereik = document.createRange()
			if (doel.tagName === 'BR') {
				bereik.setStartBefore(doel)
			} else if (doel.lastChild?.tagName === 'BR') {
				bereik.setStartBefore(doel.lastChild)
			} else {
				bereik.selectNodeContents(doel)
				bereik.collapse(false)
			}
			bereik.collapse(doel.tagName === 'BR' || doel.lastChild?.tagName === 'BR')
			const sel = window.getSelection()
			sel.removeAllRanges()
			sel.addRange(bereik)
		},

		plak(e) {
			const cb = e.clipboardData
			if (!cb) {
				return
			}
			e.preventDefault()
			const bestanden = [...(cb.files || [])]
			const plak = plakHtml(cb.getData('text/html'))
			const tekst = cb.getData('text/plain')
			// Excel en Word zetten er een plaatje bij: de tekst gaat voor. Bij een gekopieerd bestand staat
			// er soms alleen de naam of het pad als tekst bij (OP7).
			const alleenNaam = tekst.split(/\r?\n/).every((r) => !r.trim() || /^file:\/\//i.test(r) || bestanden.some((b) => b.name === r.trim() || r.trim().endsWith('/' + b.name)))
			if (plak.bruikbaar) {
				document.execCommand('insertHTML', false, plak.html)
			} else if (bestanden.length && alleenNaam) {
				// Afbeeldingen (png/jpeg/gif/webp) komen in de tekst, andere bestanden worden een bijlage (1.5.0)
				const beelden = bestanden.filter(isBeeld)
				const rest = bestanden.filter((f) => !isBeeld(f))
				if (beelden.length) {
					this.$refs.balk.voegBeeldenIn(beelden)
				}
				if (rest.length) {
					this.plakBestanden(rest)
				}
				return
			} else if (tekst) {
				document.execCommand('insertText', false, tekst)
			} else if (plak.html) {
				// Alleen een afbeelding van een webadres
				document.execCommand('insertHTML', false, plak.html)
			} else {
				return
			}
			this.gewijzigd()
		},

		async plakBestanden(bestanden) {
			const p = (n) => String(n).padStart(2, '0')
			const d = new Date()
			const nu = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}.${p(d.getSeconds())}`
			const schermafbeelding = (f) => f.type.startsWith('image/') && /^image\.\w+$/i.test(f.name)
			const hernoemd = bestanden.map((f) => (schermafbeelding(f) ? new File([f], this.t('Schermafbeelding {moment}', { moment: nu }) + f.name.slice(f.name.lastIndexOf('.')), { type: f.type }) : f))
			if (await this.upload(hernoemd) && hernoemd.some((f) => f.type.startsWith('image/'))) {
				this.o.status = this.t('Afbeelding als bijlage toegevoegd')
			}
		},

		async wisselAccount() {
			const vorig = this.vorigAccount
			const nieuwId = this.o.accountId
			if (vorig !== nieuwId && this.o.bijlagen.some((b) => ['message-attachment', 'message'].includes(b.type))) {
				// Bijlagen uit het oorspronkelijke bericht eerst met het oude account vastleggen (zie zetBijlagenVast)
				this.stopBewaarTimer()
				this.o.accountId = vorig
				this.wisselt = true
				let gelukt
				try {
					this.wissel = zetBijlagenVast(this.o, this.html())
					gelukt = await this.wissel
				} finally {
					this.wisselt = false
					this.wissel = null
				}
				if (!gelukt) {
					this.fout = this.t('Bijlagen van het oorspronkelijke bericht kunnen niet vanaf een ander account worden verstuurd. Haal ze weg om van account te wisselen.')
					return
				}
				this.o.accountId = nieuwId
			}
			this.vorigAccount = nieuwId
			const account = staat.accounts.find((a) => a.id === this.o.accountId)
			this.zetHandtekening(handtekeningHtml(account))
			this.handKeuze = this.leesHandKeuze()
			this.gewijzigd()
		},

		// ---------- Handtekening (1.5.0) ----------

		/**
		 * Welke handtekening staat er nu in de tekst? Het id uit het merkteken; een blok zonder bekend id
		 * (een heropend concept) heet "eigen" en blijft staan tot er een andere gekozen wordt.
		 *
		 * @return {string}
		 */
		leesHandKeuze() {
			const blok = this.$refs.editor?.querySelector('[data-handtekening]')
			if (!blok) {
				return ''
			}
			const id = blok.getAttribute('data-handtekening')
			return this.handLijst.some((h) => h.id === id) ? id : 'eigen'
		},

		kiesHandtekening(id) {
			if (id === 'eigen') {
				return
			}
			const h = this.handLijst.find((x) => x.id === id)
			this.zetHandtekening(h ? blokHtml(h) : '')
			this.handKeuze = this.leesHandKeuze()
			this.gewijzigd()
		},

		/**
		 * Vervang het handtekeningblok (nooit twee): op dezelfde plek, of zonder blok vóór het eerste citaat.
		 * Tekst buiten het blok blijft staan.
		 *
		 * @param {string} nieuw HTML van het nieuwe blok (leeg = geen handtekening)
		 */
		zetHandtekening(nieuw) {
			const ed = this.$refs.editor
			const blokken = [...ed.querySelectorAll('[data-handtekening]')]
			const oud = blokken.shift()
			blokken.forEach((b) => b.remove())
			const tijdelijk = document.createElement('div')
			tijdelijk.innerHTML = schoonOpstelHtml(nieuw)
			const blok = tijdelijk.firstElementChild
			if (oud) {
				if (blok) {
					oud.replaceWith(blok)
				} else {
					oud.remove()
				}
			} else if (blok) {
				// Zonder merktekens (een heropend concept) vóór het eerste citaat, niet erachter (OP9)
				let citaat = ed.querySelector('[data-citaat], blockquote')
				while (citaat && citaat.parentNode !== ed) {
					citaat = citaat.parentNode
				}
				ed.insertBefore(blok, citaat)
			}
		},

		// ---------- Bijlagen ----------

		kiesBestanden(e) {
			this.upload([...e.target.files])
			e.target.value = ''
		},

		async upload(bestanden) {
			let gelukt = true
			for (const bestand of bestanden) {
				const u = { id: ++uploadTeller, naam: bestand.name, deel: 0 }
				this.o.uploads.push(u)
				const rij = this.o.uploads[this.o.uploads.length - 1]
				try {
					const b = await api.uploadBijlage(bestand, (deel) => {
						rij.deel = deel
					})
					this.o.bijlagen.push({ type: 'local', id: b.id, fileName: b.fileName, naam: b.fileName, grootte: bestand.size })
					this.gewijzigd()
				} catch (err) {
					gelukt = false
					this.fout = this.t('"{naam}" toevoegen is mislukt: {fout}', { naam: bestand.name, fout: api.foutTekst(err) })
				} finally {
					this.o.uploads = this.o.uploads.filter((x) => x.id !== u.id)
				}
			}
			return gelukt
		},

		veiligDelen() {
			if (!window.isSecureContext || !crypto.subtle) {
				this.fout = this.t('Veilig delen vereist een beveiligde verbinding en een moderne browser.')
				return
			}
			this.geheim = true
		},

		voegGeheimIn({ url, apart, kenmerk, vervalt }) {
			const ed = this.$refs.editor
			const p = document.createElement('p')
			const a = document.createElement('a')
			a.href = url
			a.textContent = metBestand(a.hash) ? this.t('Eenmalig bestand ophalen') : this.t('Eenmalig bericht openen')
			const tijd = new Date(vervalt * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
			p.append(a, document.createElement('br'), this.t('Geldig tot {tijd} · Kenmerk {kenmerk}', { tijd, kenmerk }))
			if (apart) {
				p.append(document.createElement('br'), this.t('Je ontvangt de code via een apart kanaal.'))
			}
			ed.insertBefore(p, ed.querySelector(':scope > [data-handtekening], :scope > [data-citaat]'))
			this.geheim = false
			this.gewijzigd()
		},

		async uitBestanden(keuze) {
			const soort = this.kiezer
			this.kiezer = null
			if (soort === 'bijlage') {
				for (const b of keuze) {
					this.o.bijlagen.push({ type: 'cloud', fileName: b.pad, naam: b.naam, grootte: b.grootte })
				}
				this.gewijzigd()
				return
			}
			try {
				const b = keuze[0]
				const url = await deelLink(b.pad)
				this.$refs.editor.focus()
				const p = document.createElement('p')
				const a = document.createElement('a')
				a.href = url
				a.textContent = b.naam
				p.append(a)
				const handtekening = this.$refs.editor.querySelector('[data-handtekening], [data-citaat]')
				this.$refs.editor.insertBefore(p, handtekening)
				this.gewijzigd()
			} catch (err) {
				this.fout = this.t('De deellink maken is mislukt: {fout}', { fout: api.foutTekst(err) })
			}
		},

		sleepOver(e) {
			if ([...(e.dataTransfer?.types || [])].includes('Files')) {
				this.sleept = true
			}
		},

		laatVallen(e) {
			this.sleept = false
			const bestanden = [...(e.dataTransfer?.files || [])]
			if (!bestanden.length) {
				return
			}
			// In de tekst losgelaten: afbeeldingen komen op die plek in de tekst; de rest wordt een bijlage
			const inTekst = this.$refs.editor?.contains(e.target)
			const beelden = inTekst ? bestanden.filter(isBeeld) : []
			if (beelden.length) {
				this.$refs.balk.voegBeeldenIn(beelden, { x: e.clientX, y: e.clientY })
			}
			const rest = bestanden.filter((f) => !beelden.includes(f))
			if (rest.length) {
				this.upload(rest)
			}
		},

		// ---------- Verzenden en sluiten ----------

		async verzend(later, nu = false) {
			if (this.geheim) {
				return
			}
			if (this.wissel) {
				// Eerst het wisselen van account afmaken (de bijlagen worden dan vastgelegd)
				await this.wissel.catch(() => {})
				await this.$nextTick()
			}
			if (this.o.bezig || this.wisselt) {
				return
			}
			if (this.o.uploads.length) {
				// Ook via Ctrl+Enter: nooit verzenden terwijl een bijlage nog onderweg is
				this.fout = this.t('Even wachten: de bijlage wordt nog toegevoegd. Verzend daarna opnieuw.')
				return
			}
			const veldMetFout = this.legVelden()
			if (veldMetFout) {
				// Nooit verzenden terwijl er in Aan, CC of BCC nog iets staat dat geen adres is (OP5)
				veldMetFout.focus()
				return
			}
			if (!this.o.to.length && !this.o.cc.length && !this.o.bcc.length) {
				this.fout = this.t('Vul eerst minstens één ontvanger in.')
				this.$refs.aan.focus()
				return
			}
			if (!later && !nu && this.o.geplandOp && this.o.geplandOp * 1000 <= Date.now()) {
				// Het geplande tijdstip is verstreken tijdens het bewerken: niet ongemerkt meteen verzenden
				this.o.geplandOp = null
				this.fout = this.t('Het geplande tijdstip is voorbij. Verzend het bericht nu of kies een nieuw tijdstip.')
				return
			}
			if (later && !(later.getTime() >= Date.now() + 30000 && later.getTime() < (IN_DE_WACHT - 86400) * 1000)) {
				this.fout = this.t('Kies een tijdstip in de toekomst.')
				return
			}
			const links = [...this.$refs.editor.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin && a.pathname.endsWith('/apps/onespace/mail/geheim') && geldigFragment(a.hash) && !a.closest('blockquote, [data-citaat]'))
			const moment = later?.getTime() ?? (nu ? Date.now() : (this.o.geplandOp ? this.o.geplandOp * 1000 : Date.now()))
			if (links.some((a) => Number(new URL(a.href).searchParams.get('tot')) * 1000 <= moment)) {
				this.fout = this.t('Een eenmalige link verloopt vóór verzending. Vervang de link of kies een eerder tijdstip.')
				return
			}
			if (links.length && this.o.to.length + this.o.cc.length + this.o.bcc.length > 1
				&& !await vraag({ titel: this.t('Meerdere ontvangers'), tekst: this.t('Alleen de eerste ontvanger kan het bericht openen. Toch verzenden?'), knop: this.t('Toch verzenden'), nee: this.t('Terug naar bericht'), standaard: 'nee' })) {
				return
			}
			const html = this.html()
			if (beeldBytes(this.$refs.editor) > GRENZEN.bericht.totaal) {
				this.fout = this.t('De afbeeldingen in de tekst zijn samen groter dan {max}. Haal er een weg of voeg ze toe als bijlage.', { max: grootte(GRENZEN.bericht.totaal) })
				return
			}
			if (!this.o.onderwerp.trim()) {
				if (!await vraag({ titel: this.t('Geen onderwerp'), tekst: this.t('Dit bericht heeft geen onderwerp. Toch verzenden?'), knop: this.t('Toch verzenden'), nee: this.t('Terug naar bericht'), standaard: 'nee' })) {
					return
				}
			}
			if (!this.o.bijlagen.length && noemtBijlage(html, this.o.onderwerp)) {
				const antwoord = await vraag({ titel: this.t('Bijlage vergeten?'), tekst: this.t('Je noemt een bijlage in je bericht, maar er zit geen bijlage bij. Toch verzenden?'), knop: this.t('Toch verzenden'), nee: this.t('Terug naar bericht'), standaard: 'nee', extraKnop: { label: this.t('Bijlage toevoegen'), waarde: 'bijlage' } })
				if (antwoord === 'bijlage') {
					this.$refs.bestand?.click()
					return
				}
				if (!antwoord) {
					return
				}
			}
			this.stopBewaarTimer()
			await verstuur(this.o, html, later, nu)
		},

		stopBewaarTimer() {
			clearTimeout(this.bewaarTimer)
			this.bewaarTimer = null
		},

		async sluit(weggooien) {
			if (!weggooien) {
				this.legVelden()
			}
			this.stopBewaarTimer()
			if (weggooien && (this.o.gewijzigd || this.o.conceptId || this.o.bronConcept || this.o.uitgaandId)) {
				if (!await vraag({ titel: this.t('Bericht weggooien?'), tekst: this.t('Het bericht en het bewaarde concept worden verwijderd.'), knop: this.t('Weggooien'), gevaar: true })) {
					return
				}
			}
			await sluitOpsteller(this.o, this.html(), weggooien)
		},

		losmaken() {
			this.legVelden()
			this.o.html = this.html()
			this.o.plek = 'venster'
		},

		toets(e) {
			if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
				e.preventDefault()
				e.stopPropagation()
				this.verzend(null)
			}
		},
	},
}
</script>

<style scoped>
.op {
	display: flex;
	flex-direction: column;
	min-height: 0;
	background: var(--color-main-background);
	color: var(--color-main-text);
}

.op--inline {
	height: 100%;
}

.op--venster {
	position: fixed;
	z-index: 2000;
	inset-inline-end: 24px;
	bottom: 0;
	width: min(680px, calc(100vw - 32px));
	height: min(640px, calc(100vh - 80px));
	border: 1px solid var(--color-border-dark);
	border-bottom: 0;
	border-radius: 12px 12px 0 0;
	box-shadow: 0 8px 40px rgba(0, 0, 0, .35);
	overflow: hidden;
}

.op--venster.op--groot {
	width: min(1100px, calc(100vw - 48px));
	height: calc(100vh - 80px);
}

.op--venster.op--klein {
	width: 320px;
	height: auto;
}

.op--sleep {
	outline: 3px dashed var(--color-primary-element);
	outline-offset: -3px;
}

.op__kop {
	display: flex;
	align-items: center;
	gap: 4px;
	padding: 8px 12px 8px 18px;
	min-height: 52px;
	border-bottom: 1px solid var(--mp-lijn);
	flex: none;
}

.op--venster .op__kop {
	background: var(--mp-grond);
}

.op__titel {
	margin: 0;
	font-size: 17px;
	color: var(--mp-inkt);
	letter-spacing: -.015em;
	font-weight: 700;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.op__status {
	flex: 1;
	min-width: 0;
	padding: 0 8px;
	font-size: 12px;
	color: var(--color-text-maxcontrast);
	text-align: end;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.op__lijf {
	flex: 1;
	min-height: 0;
	display: flex;
	flex-direction: column;
}

.op__velden {
	flex: none;
	padding: 0 16px;
}

.op__veld {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 38px;
	border-bottom: 1px solid var(--color-border);
}

.op__veld > label {
	flex: none;
	width: 84px;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.op__onderwerp,
.op__onderwerp:hover,
.op__onderwerp:focus,
.op__van,
.op__van:hover,
.op__van:focus,
.op__hand,
.op__hand:hover,
.op__hand:focus {
	flex: 1;
	min-width: 0;
	height: 34px;
	min-height: 0;
	margin: 0;
	padding: 0 2px;
	border: 0 !important;
	outline: none !important;
	box-shadow: none !important;
	background-color: transparent;
	color: var(--color-main-text);
	font: inherit;
}

.op__onderwerp {
	font-weight: 600;
}

.op__veld:focus-within {
	border-bottom-color: var(--color-primary-element);
	box-shadow: 0 1px 0 var(--color-primary-element);
}

.op__balk {
	flex: none;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 2px;
	padding: 5px 12px;
	background: var(--mp-zij);
	border-block: 1px solid var(--mp-lijn);
}

.op__streep {
	width: 1px;
	height: 22px;
	margin: 0 6px;
	background: var(--color-border-dark);
}

/* Nextcloud geeft elk bewerkbaar vlak de vorm van een klein invoerveld (130 px breed, met rand);
   hier is het de hele schrijfruimte. */
.op .op__editor[contenteditable] {
	flex: 1;
	width: auto;
	max-width: none;
	min-height: 120px;
	margin: 0;
	overflow: auto;
	padding: 18px 20px;
	border: 0;
	border-radius: 0;
	outline: none;
	background: transparent;
	color: var(--color-main-text);
	cursor: text;
}

.op .op__editor[contenteditable]:focus-visible {
	box-shadow: inset 0 0 0 2px var(--color-primary-element-light);
}

.op__bijlagen {
	flex: none;
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	margin: 0;
	padding: 8px 16px 0;
	list-style: none;
	max-height: 96px;
	overflow: auto;
}

.op__bijlage {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	max-width: 260px;
	padding: 2px 4px 2px 8px;
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius, 6px);
	font-size: 13px;
}

.op__bijlage--bezig {
	opacity: .6;
}

.op__bijlagenaam {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.op__bijlagegrootte {
	color: var(--color-text-maxcontrast);
	font-size: 12px;
	white-space: nowrap;
}

.op__bijlage .adres__weg {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 22px;
	height: 22px;
	min-height: 0;
	margin: 0;
	padding: 0;
	border: 0;
	border-radius: 50%;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.op__fout {
	flex: none;
	margin: 8px 16px 0;
	padding: 6px 10px;
	border-radius: var(--border-radius, 6px);
	background: var(--mp-rood);
	color: #fff;
	font-size: 13px;
}

.op__gepland {
	flex: none;
	margin: 8px 16px 0;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.op__voet {
	container: verzendbalk / inline-size;
	flex: none;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 10px 16px 12px;
	background: var(--mp-zij);
	border-top: 1px solid var(--mp-lijn);
}

.op__verzend {
	display: flex;
	gap: 1px;
}

.op__verzendknop {
	border-start-end-radius: 0 !important;
	border-end-end-radius: 0 !important;
	padding-inline: 16px 14px !important;
}

.op__laterknop {
	border-start-start-radius: 0 !important;
	border-end-start-radius: 0 !important;
	padding-inline: 6px !important;
	min-width: 0 !important;
}

@container verzendbalk (width < 300px) {
	.op__voet [data-knop="weggooien"] > span:last-child {
		display: none;
	}

	.op__voet [data-knop="weggooien"] {
		flex: none;
		width: 40px;
		padding-inline: 5px;
	}

	.op__verzendknop {
		padding-inline: 10px !important;
	}
}

@container verzendbalk (width < 200px) {
	.op__verzendknop > :first-child { display: none; }
	.op__verzendknop { padding-inline: 6px !important; }
}

@media (min-width: 901px) and (max-width: 1110px) {
	.op--inline .op__veld > label { width: 68px; }
	.op--inline .op__velden { padding: 0 10px; }
}

@media (max-width: 720px) {
	.op--venster,
	.op--venster.op--groot {
		inset: var(--header-height, 50px) 0 0 0;
		width: 100vw;
		height: calc(100% - var(--header-height, 50px));
		height: calc(100dvh - var(--header-height, 50px));
		border: 0;
		border-radius: 0;
		z-index: 2500;
	}

	.op__veld > label {
		width: 70px;
	}
}
</style>
