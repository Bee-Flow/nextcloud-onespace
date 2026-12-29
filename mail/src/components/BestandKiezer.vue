<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Kies bestanden (of een map) uit Nextcloud Bestanden. -->
<template>
	<Dialoog :titel="titel" @sluit="$emit('sluit')">
		<nav class="bk__pad" :aria-label="t('Huidige map')">
			<button type="button" class="mp-linkknop" @click="ga('/')">
				{{ t('Bestanden') }}
			</button>
			<template v-for="(deel, i) in delen" :key="i">
				<span aria-hidden="true">/</span>
				<button type="button" class="mp-linkknop" @click="ga('/' + delen.slice(0, i + 1).join('/'))">
					{{ deel }}
				</button>
			</template>
		</nav>
		<div
			class="bk__lijst"
			role="listbox"
			:aria-label="t('Inhoud van de map')"
			:aria-busy="laden">
			<p v-if="laden" class="bk__leeg">
				{{ t('Laden…') }}
			</p>
			<p v-else-if="fout" class="bk__leeg" role="alert">
				{{ fout }}
			</p>
			<p v-else-if="!zichtbaar.length" class="bk__leeg">
				{{ kiesMap ? t('Deze map heeft geen submappen.') : t('Deze map is leeg.') }}
			</p>
			<button
				v-for="b in zichtbaar"
				:key="b.pad"
				type="button"
				class="bk__rij"
				role="option"
				:aria-selected="gekozen.includes(b.pad)"
				:class="{ 'bk__rij--gekozen': gekozen.includes(b.pad) }"
				:data-naam="b.naam"
				@click="b.map ? ga(b.pad) : wissel(b)">
				<IconFolder v-if="b.map" :size="22" />
				<IconFile v-else :size="22" />
				<span class="bk__naam">{{ b.naam }}</span>
				<span v-if="!b.map" class="bk__grootte">{{ grootte(b.grootte) }}</span>
				<IconCheck v-if="gekozen.includes(b.pad)" :size="18" />
			</button>
		</div>
		<template #knoppen>
			<button type="button" class="mp-knop" @click="$emit('sluit')">
				{{ t('Annuleren') }}
			</button>
			<button
				v-if="kiesMap"
				type="button"
				class="mp-knop mp-knop--primair"
				data-knop="kies"
				:disabled="laden || Boolean(fout)"
				@click="$emit('kies', pad)">
				{{ t('Hier opslaan') }}
			</button>
			<button
				v-else
				type="button"
				class="mp-knop mp-knop--primair"
				data-knop="kies"
				:disabled="laden || !gekozen.length"
				@click="$emit('kies', bestandenGekozen)">
				{{ knop || t('Toevoegen') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import IconCheck from 'vue-material-design-icons/Check.vue'
import IconFile from 'vue-material-design-icons/FileOutline.vue'
import IconFolder from 'vue-material-design-icons/Folder.vue'
import Dialoog from './Dialoog.vue'
import * as api from '../services/api.js'
import { bestanden } from '../services/dav.js'
import { grootte } from '../services/tekst.js'
import { GEBRUIKER } from '../store.js'

export default {
	name: 'BestandKiezer',
	components: { Dialoog, IconCheck, IconFile, IconFolder },
	props: {
		titel: { type: String, required: true },
		kiesMap: { type: Boolean, default: false },
		enkel: { type: Boolean, default: false },
		knop: { type: String, default: '' },
	},

	emits: ['sluit', 'kies'],
	data() {
		return { pad: '/', inhoud: [], gekozen: [], laden: true, fout: '' }
	},

	computed: {
		delen() {
			return this.pad.split('/').filter(Boolean)
		},

		zichtbaar() {
			return this.kiesMap ? this.inhoud.filter((b) => b.map) : this.inhoud
		},

		bestandenGekozen() {
			return this.inhoud.filter((b) => this.gekozen.includes(b.pad))
		},
	},

	mounted() {
		this.ga('/')
	},

	methods: {
		grootte,
		async ga(pad) {
			this.laden = true
			this.fout = ''
			this.gekozen = []
			try {
				this.inhoud = await bestanden(GEBRUIKER.uid, pad)
				this.pad = pad
			} catch (e) {
				this.fout = this.t('De map kon niet geladen worden: {fout}', { fout: api.foutTekst(e) })
			} finally {
				this.laden = false
			}
		},

		wissel(b) {
			if (this.enkel) {
				this.gekozen = [b.pad]
				return
			}
			const i = this.gekozen.indexOf(b.pad)
			if (i >= 0) {
				this.gekozen.splice(i, 1)
			} else {
				this.gekozen.push(b.pad)
			}
		},
	},
}
</script>

<style scoped>
.bk__pad {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px;
	padding: 4px 0 8px;
	color: var(--color-text-maxcontrast);
}

.bk__lijst {
	height: min(360px, 50vh);
	overflow: auto;
	border: 1px solid var(--color-border);
	border-radius: var(--border-radius, 6px);
	padding: 4px;
}

.bk__leeg {
	padding: 24px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}

.bk__rij {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
	min-height: 38px;
	margin: 0;
	padding: 4px 8px;
	border: 0;
	border-radius: var(--border-radius, 6px);
	background: transparent;
	color: var(--color-main-text);
	font: inherit;
	font-weight: normal;
	text-align: start;
	cursor: pointer;
}

.bk__rij:hover,
.bk__rij:focus-visible {
	background: var(--color-background-hover);
}

.bk__rij--gekozen {
	background: var(--color-primary-element-light);
}

.bk__naam {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.bk__grootte {
	color: var(--color-text-maxcontrast);
	font-size: 12px;
}
</style>
