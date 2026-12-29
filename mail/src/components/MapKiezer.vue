<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Kies een map (voor Verplaatsen en voor regels). Typen filtert, Enter kiest. -->
<template>
	<Dialoog :titel="titel" smal @sluit="$emit('sluit')">
		<input
			v-model="zoek"
			type="search"
			class="mk__zoek"
			data-autofocus
			:placeholder="t('Zoek een map…')"
			:aria-label="t('Zoek een map')"
			@keydown.down.prevent="stap(1)"
			@keydown.up.prevent="stap(-1)"
			@keydown.enter.prevent="kiesHuidige">
		<ul class="mk__lijst" role="listbox" :aria-label="t('Mappen')">
			<li
				v-for="(r, i) in rijen"
				:key="r.map.databaseId"
				role="option"
				:aria-selected="i === index"
				class="mk__rij"
				:class="{ 'mk__rij--gekozen': i === index }"
				:style="{ paddingInlineStart: (10 + r.diepte * 16) + 'px' }"
				:data-map="r.map.name"
				@click="$emit('kies', r.map)"
				@mousemove="index = i">
				<IconFolder :size="18" />
				<span>{{ mapNaam(r.map) }}</span>
			</li>
			<li v-if="!rijen.length" class="mk__leeg">
				{{ t('Geen map gevonden') }}
			</li>
		</ul>
		<button
			v-if="nieuweNaam"
			type="button"
			class="mp-linkknop mk__nieuw"
			data-mk="maak"
			:disabled="bezig"
			@click="maak(nieuweNaam)">
			<IconFolderPlus :size="18" /> {{ t('Map "{naam}" maken', { naam: nieuweNaam }) }}
		</button>
		<button
			type="button"
			class="mp-linkknop mk__nieuw"
			data-mk="nieuw"
			:disabled="bezig"
			@click="maak('')">
			<IconFolderPlus :size="18" /> {{ t('Nieuwe map…') }}
		</button>
	</Dialoog>
</template>

<script>
import IconFolder from 'vue-material-design-icons/FolderOutline.vue'
import IconFolderPlus from 'vue-material-design-icons/FolderPlusOutline.vue'
import Dialoog from './Dialoog.vue'
import { nieuweMap } from '../acties.js'
import { mapNaam, mappenBoom, staat } from '../store.js'

export default {
	name: 'MapKiezer',
	components: { Dialoog, IconFolder, IconFolderPlus },
	props: {
		titel: { type: String, required: true },
		accountId: { type: Number, required: true },
		nietId: { type: Number, default: null },
	},

	emits: ['sluit', 'kies'],
	data() {
		return { zoek: '', index: 0, bezig: false }
	},

	computed: {
		/** De getypte tekst, als er in dit account nog geen map precies zo heet (GE11) */
		nieuweNaam() {
			const z = this.zoek.trim()
			const bestaat = Object.values(staat.mappen).some((m) => m.accountId === this.accountId
				&& [mapNaam(m), m.name, m.kort].some((x) => String(x || '').toLowerCase() === z.toLowerCase()))
			return z && !bestaat ? z : ''
		},

		rijen() {
			const uit = []
			const loop = (knopen, diepte) => {
				for (const k of knopen) {
					if (k.map.databaseId !== this.nietId && !(k.map.attributes || []).includes('\\noselect')) {
						uit.push({ map: k.map, diepte })
					}
					loop(k.kinderen, diepte + 1)
				}
			}
			loop(mappenBoom(this.accountId), 0)
			const z = this.zoek.trim().toLowerCase()
			return z ? uit.filter((r) => mapNaam(r.map).toLowerCase().includes(z) || r.map.name.toLowerCase().includes(z)).map((r) => ({ ...r, diepte: 0 })) : uit
		},
	},

	watch: {
		zoek() {
			this.index = 0
		},
	},

	methods: {
		mapNaam,
		stap(d) {
			this.index = Math.max(0, Math.min(this.rijen.length - 1, this.index + d))
			this.$nextTick(() => this.$el.querySelector('.mk__rij--gekozen')?.scrollIntoView({ block: 'nearest' }))
		},

		kiesHuidige() {
			if (this.rijen[this.index]) {
				this.$emit('kies', this.rijen[this.index].map)
			} else if (this.nieuweNaam) {
				this.maak(this.nieuweNaam)
			}
		},

		/**
		 * Maak een map op het hoogste niveau van het account en kies hem meteen (GE11).
		 *
		 * @param {string} naam naam van de map; leeg = eerst ernaar vragen
		 */
		async maak(naam) {
			if (this.bezig) {
				return
			}
			this.bezig = true
			try {
				const map = await nieuweMap(this.accountId, null, naam)
				if (map) {
					this.$emit('kies', map)
				}
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.mk__zoek {
	width: 100%;
	margin: 0 0 8px;
}

.mk__lijst {
	height: min(320px, 50vh);
	overflow: auto;
	margin: 0;
	padding: 4px;
	list-style: none;
	border: 1px solid var(--color-border);
	border-radius: var(--border-radius, 6px);
}

.mk__rij {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 34px;
	padding: 2px 10px;
	border-radius: var(--border-radius, 6px);
	cursor: pointer;
}

.mk__rij--gekozen {
	background: var(--color-primary-element-light);
}

.mk__nieuw {
	display: flex;
	align-items: center;
	gap: 6px;
	margin-top: 6px;
}

.mk__leeg {
	padding: 20px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}
</style>
