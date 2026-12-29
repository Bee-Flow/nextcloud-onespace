<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Adresveld met "pillen" en automatisch aanvullen uit Contacten (via de Mail-API). -->
<template>
	<div class="adres" :class="{ 'adres--fout': fout }" @click="$refs.invoer.focus()">
		<span
			v-for="(a, i) in modelValue"
			:key="a.email + i"
			class="adres__pil"
			:title="a.email">
			<span class="adres__piltekst">{{ a.label && a.label !== a.email ? a.label : a.email }}</span>
			<button
				type="button"
				class="adres__weg"
				:aria-label="t('{naam} verwijderen', { naam: a.label || a.email })"
				@click.stop="verwijder(i)">
				<IconClose :size="14" />
			</button>
		</span>
		<input
			:id="id"
			ref="invoer"
			v-model="tekst"
			class="adres__invoer"
			type="text"
			autocomplete="off"
			spellcheck="false"
			role="combobox"
			aria-autocomplete="list"
			:aria-expanded="suggesties.length > 0"
			:aria-controls="id + '-lijst'"
			:aria-activedescendant="suggesties.length ? id + '-s' + gekozen : null"
			:aria-invalid="fout ? 'true' : null"
			:aria-label="label"
			:placeholder="modelValue.length ? '' : plaatshouder"
			@input="zoek"
			@keydown="toets"
			@paste="plak"
			@blur="bijVerlaten">
		<ul
			v-if="suggesties.length"
			:id="id + '-lijst'"
			class="adres__lijst"
			role="listbox">
			<li
				v-for="(s, i) in suggesties"
				:id="id + '-s' + i"
				:key="s.email + i"
				role="option"
				:aria-selected="i === gekozen"
				class="adres__suggestie"
				:class="{ 'adres__suggestie--gekozen': i === gekozen }"
				@mousedown.prevent="kies(s)">
				<span class="adres__avatar" :style="{ background: kleurVan(s.email) }">{{ initialen(s.label || s.email) }}</span>
				<span class="adres__wie">
					<strong>{{ s.label }}</strong>
					<span>{{ s.email }}</span>
				</span>
			</li>
		</ul>
		<p v-if="fout" class="adres__fouttekst" role="alert">
			{{ fout }}
		</p>
	</div>
</template>

<script>
import IconClose from 'vue-material-design-icons/Close.vue'
import * as api from '../services/api.js'
import { initialen, kleurVan, ontleedAdressen } from '../services/tekst.js'

export default {
	name: 'AdresVeld',
	components: { IconClose },
	props: {
		modelValue: { type: Array, required: true },
		id: { type: String, required: true },
		label: { type: String, required: true },
		plaatshouder: { type: String, default: '' },
	},

	emits: ['update:modelValue'],
	data() {
		return { tekst: '', suggesties: [], gekozen: 0, fout: '' }
	},

	methods: {
		initialen,
		kleurVan,
		focus() {
			this.$refs.invoer.focus()
		},

		zet(lijst) {
			this.$emit('update:modelValue', lijst)
		},

		voegToe(adressen) {
			const al = new Set(this.modelValue.map((a) => a.email.toLowerCase()))
			const nieuw = adressen.filter((a) => !al.has(a.email.toLowerCase()) && al.add(a.email.toLowerCase()))
			if (nieuw.length) {
				this.zet([...this.modelValue, ...nieuw])
			}
		},

		verwijder(i) {
			this.zet(this.modelValue.filter((_, j) => j !== i))
		},

		zoek() {
			this.fout = ''
			clearTimeout(this.timer)
			const term = this.tekst.trim()
			if (term.length < 2) {
				this.suggesties = []
				return
			}
			this.timer = setTimeout(async () => {
				try {
					const gevonden = await api.vulAan(term)
					if (this.tekst.trim() !== term) {
						return
					}
					const al = new Set(this.modelValue.map((a) => a.email.toLowerCase()))
					this.suggesties = gevonden.filter((s) => s.email && !al.has(s.email.toLowerCase())).slice(0, 8)
					this.gekozen = 0
				} catch {
					this.suggesties = []
				}
			}, 180)
		},

		kies(s) {
			this.voegToe([{ label: s.label || s.email, email: s.email }])
			this.tekst = ''
			this.suggesties = []
			this.$refs.invoer.focus()
		},

		/**
		 * Maak van de getypte tekst ontvangers. Wat geen adres is, blijft in het veld staan met een melding:
		 * niemand valt stil weg (OP5).
		 *
		 * @return {boolean} of het veld nu leeg en geldig is
		 */
		leg() {
			return this.neemOver(this.tekst)
		},

		neemOver(invoer) {
			const { adressen, ongeldig } = ontleedAdressen(invoer)
			if (adressen.length) {
				this.voegToe(adressen)
			}
			this.tekst = ongeldig.join(', ')
			if (!ongeldig.length || adressen.length) {
				this.suggesties = []
			}
			this.fout = ongeldig.length ? this.t('"{tekst}" is geen geldig e-mailadres', { tekst: this.tekst }) : ''
			return !ongeldig.length
		},

		toets(e) {
			if (this.suggesties.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
				e.preventDefault()
				const n = this.suggesties.length
				this.gekozen = (this.gekozen + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
			} else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
				if (this.suggesties.length) {
					e.preventDefault()
					this.kies(this.suggesties[this.gekozen])
				} else if (this.tekst.trim()) {
					e.preventDefault()
					this.leg()
				}
			} else if (e.key === 'Tab' && this.suggesties.length && this.tekst.trim()) {
				e.preventDefault()
				this.kies(this.suggesties[this.gekozen])
			} else if ([',', ';'].includes(e.key)) {
				e.preventDefault()
				this.leg()
			} else if (e.key === 'Backspace' && !this.tekst && this.modelValue.length) {
				this.verwijder(this.modelValue.length - 1)
			} else if (e.key === 'Escape' && this.suggesties.length) {
				e.stopPropagation()
				this.suggesties = []
			}
		},

		plak(e) {
			const geplakt = e.clipboardData?.getData('text') || ''
			if (/[,;\n<]/.test(geplakt) && ontleedAdressen(geplakt).adressen.length) {
				e.preventDefault()
				// Wat al getypt was, blijft meedoen
				this.neemOver([this.tekst, geplakt].filter((x) => x.trim()).join(', '))
			}
		},

		bijVerlaten() {
			setTimeout(() => {
				this.suggesties = []
			}, 120)
			this.leg()
		},
	},
}
</script>

<style scoped>
.adres {
	position: relative;
	flex: 1;
	min-width: 0;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px;
	min-height: 34px;
	padding: 2px 0;
	cursor: text;
}

.adres__pil {
	display: inline-flex;
	align-items: center;
	gap: 2px;
	max-width: 100%;
	padding: 0 2px 0 10px;
	height: 26px;
	border-radius: 13px;
	background: var(--color-primary-element-light);
	color: var(--color-primary-element-light-text, var(--color-main-text));
	font-size: 13px;
}

.adres__piltekst {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.adres__weg {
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

.adres__weg:hover {
	background: var(--color-background-hover);
}

.adres__invoer,
.adres__invoer:focus,
.adres__invoer:hover {
	flex: 1;
	min-width: min(140px, 100%);
	height: 30px;
	min-height: 0;
	margin: 0;
	padding: 0 2px;
	border: 0 !important;
	outline: none !important;
	box-shadow: none !important;
	background: transparent;
	color: var(--color-main-text);
	font: inherit;
}

.adres__lijst {
	position: absolute;
	top: 100%;
	inset-inline-start: 0;
	z-index: 50;
	width: min(420px, 100%);
	margin: 2px 0 0;
	padding: 4px;
	list-style: none;
	background: var(--color-main-background);
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
	box-shadow: 0 4px 20px rgba(0, 0, 0, .25);
}

.adres__suggestie {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 6px 8px;
	border-radius: var(--border-radius, 6px);
	cursor: pointer;
}

.adres__suggestie--gekozen,
.adres__suggestie:hover {
	background: var(--color-background-hover);
}

.adres__avatar {
	flex: none;
	width: 30px;
	height: 30px;
	border-radius: 50%;
	color: #fff;
	font-size: 12px;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
}

.adres__wie {
	display: flex;
	flex-direction: column;
	min-width: 0;
	line-height: 1.25;
}

.adres__wie span {
	color: var(--color-text-maxcontrast);
	font-size: 13px;
	overflow: hidden;
	text-overflow: ellipsis;
}

.adres__fouttekst {
	flex-basis: 100%;
	margin: 0;
	color: var(--mp-rood);
	font-size: 13px;
}
</style>
