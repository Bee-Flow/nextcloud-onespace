<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<div
		v-if="advies"
		class="advies"
		role="status"
		data-agenda="overlap">
		<span>{{ t('Overlapt met {afspraak}', { afspraak: advies.conflict.titel || t('(geen titel)') }) }}</span>
		<button
			v-if="advies.voorstel"
			type="button"
			class="mp-linkknop"
			data-agenda="verschuif"
			@click="$emit('kies', isoTijd(advies.voorstel))">
			{{ t('Verplaats naar {tijd}', { tijd: isoTijd(advies.voorstel) }) }}
		</button>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { t } from '../../services/l10n.js'
import { tijdAdvies } from '../services/dagplan.js'
import { beginVanDag, isoTijd, plusDagen } from '../services/datum.js'
import { nu, periodeBekend, voorkomens } from '../store.js'

const props = defineProps({
	concept: { type: Object, required: true },
	sleutel: { type: String, default: '' },
	afspraken: { type: Array, default: null },
})
defineEmits(['kies'])

const dag = computed(() => +beginVanDag(props.concept.start))
const lijst = computed(() => {
	if (props.afspraken) {
		return props.afspraken
	}
	const begin = new Date(dag.value)
	const eind = plusDagen(begin, 1)
	return periodeBekend(begin, eind) ? voorkomens(begin, eind) : []
})
const advies = computed(() => tijdAdvies(props.concept, lijst.value, props.sleutel, nu()))
</script>

<style scoped>
.advies {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 4px 14px;
	padding: 8px 12px;
	margin: 8px 0;
	background: color-mix(in srgb, var(--mp-oranje) 14%, var(--mp-papier));
	border-inline-start: 3px solid var(--mp-oranje);
	color: var(--mp-inkt);
	border-radius: 6px;
	font-size: 13px;
	overflow-wrap: anywhere;
}
</style>
