<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Kleurcategorieën beheren: dit zijn de labels (tags) van Nextcloud Mail. -->
<template>
	<Dialoog :titel="t('Categorieën beheren')" @sluit="$emit('sluit')">
		<p class="cat__uitleg">
			{{ t('Categorieën zijn de labels van Nextcloud Mail. Ze staan op de mailserver en zijn dus ook in de Mail-app zichtbaar.') }}
		</p>
		<ul class="cat__lijst">
			<li
				v-for="l in labels"
				:key="l.id"
				class="cat__rij"
				:data-cat="l.displayName">
				<input
					type="color"
					:value="l.color"
					:aria-label="t('Kleur van {naam}', { naam: l.displayName })"
					@change="wijzig(l, l.displayName, $event.target.value)">
				<input
					type="text"
					:value="l.displayName"
					:aria-label="t('Naam van de categorie')"
					@change="wijzig(l, $event.target.value, l.color)">
				<button
					type="button"
					class="mp-icoonknop"
					:title="t('Categorie verwijderen')"
					:aria-label="t('Categorie {naam} verwijderen', { naam: l.displayName })"
					@click="verwijder(l)">
					<IconDelete :size="18" />
				</button>
			</li>
		</ul>
		<form class="cat__nieuw" @submit.prevent="maak">
			<input v-model="kleur" type="color" :aria-label="t('Kleur van de nieuwe categorie')">
			<input
				v-model="naam"
				type="text"
				:placeholder="t('Nieuwe categorie…')"
				:aria-label="t('Naam van de nieuwe categorie')"
				data-cat="naam">
			<button
				type="submit"
				class="mp-knop mp-knop--primair"
				data-cat="maak"
				:disabled="!naam.trim() || bezig">
				{{ t('Toevoegen') }}
			</button>
		</form>
		<template #knoppen>
			<button type="button" class="mp-knop mp-knop--primair" @click="$emit('sluit')">
				{{ t('Klaar') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Dialoog from './Dialoog.vue'
import * as api from '../services/api.js'
import { vraag } from '../services/dialoog.js'
import { meldFout, staat } from '../store.js'

const KLEUREN = ['#2d7b41', '#0082c9', '#c98a1b', '#b0527a', '#7d5fa6', '#d1492e', '#3a6ea5', '#5b7553']

export default {
	name: 'Categorieen',
	components: { Dialoog, IconDelete },
	emits: ['sluit'],
	data() {
		return { naam: '', kleur: KLEUREN[staat.labels.length % KLEUREN.length], bezig: false }
	},

	computed: {
		labels() {
			return staat.labels.filter((l) => l.imapLabel !== '$label1')
		},
	},

	methods: {
		async maak() {
			if (!this.naam.trim()) {
				return
			}
			this.bezig = true
			try {
				const naam = this.naam.trim()
				if (staat.labels.some((l) => l.displayName.toLowerCase() === naam.toLowerCase())) {
					meldFout(this.t('Er is al een categorie met de naam "{naam}".', { naam }))
					return
				}
				const nieuw = await api.maakLabel(naam, this.kleur)
				// Mail geeft een bestaand label terug als de naam op hetzelfde label uitkomt
				if (!staat.labels.some((l) => l.id === nieuw.id)) {
					staat.labels.push(nieuw)
				}
				this.naam = ''
				this.kleur = KLEUREN[staat.labels.length % KLEUREN.length]
			} catch (e) {
				meldFout(this.t('De categorie maken is mislukt: {fout}', { fout: api.foutTekst(e) }))
			} finally {
				this.bezig = false
			}
		},

		async wijzig(l, naam, kleur) {
			if (!naam.trim()) {
				return
			}
			try {
				const nieuw = await api.wijzigLabel(l.id, naam.trim(), kleur)
				Object.assign(l, { displayName: nieuw.displayName ?? naam.trim(), color: nieuw.color ?? kleur })
			} catch (e) {
				meldFout(this.t('De categorie wijzigen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
		},

		async verwijder(l) {
			if (!await vraag({ titel: this.t('Categorie "{naam}" verwijderen?', { naam: l.displayName }), tekst: this.t('De categorie wordt van alle berichten gehaald. De berichten zelf blijven staan.'), knop: this.t('Verwijderen'), gevaar: true })) {
				return
			}
			try {
				await api.verwijderLabel(l.id, staat.accounts[0].id)
				staat.labels.splice(staat.labels.indexOf(l), 1)
			} catch (e) {
				meldFout(this.t('De categorie verwijderen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
		},
	},
}
</script>

<style scoped>
.cat__uitleg {
	margin: 0 0 10px;
	color: var(--color-text-maxcontrast);
}

.cat__lijst {
	display: flex;
	flex-direction: column;
	gap: 6px;
	margin: 0 0 12px;
	padding: 0;
	list-style: none;
}

.cat__rij,
.cat__nieuw {
	display: flex;
	gap: 8px;
	align-items: center;
}

.cat__rij input[type="text"],
.cat__nieuw input[type="text"] {
	flex: 1;
	margin: 0;
}

input[type="color"] {
	width: 38px;
	height: 34px;
	min-height: 0;
	padding: 2px;
	margin: 0;
	border-radius: var(--border-radius, 6px);
	cursor: pointer;
}
</style>
