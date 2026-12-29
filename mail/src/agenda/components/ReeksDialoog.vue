<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Vraag bij een herhalende afspraak: alleen deze, deze en volgende, of alle. -->
<template>
	<NcDialog
		:name="titel"
		size="small"
		:open="true"
		:buttons="knoppen"
		@update:open="(open) => !open && klaar()">
		<div class="reeks">
			<NcCheckboxRadioSwitch
				v-for="o in opties"
				:key="o.id"
				v-model="keuze"
				type="radio"
				name="bfa-reeks"
				:value="o.id">
				{{ o.label }}
			</NcCheckboxRadioSwitch>
		</div>
	</NcDialog>
</template>

<script setup>
import { ref } from 'vue'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import { t } from '../../services/l10n.js'

const props = defineProps({
	titel: { type: String, required: true },
	opties: { type: Array, required: true },
})
const emit = defineEmits(['kies', 'sluit'])

const keuze = ref(props.opties[0].id)
let bevestigd = false

// De knoppen sluiten de dialoog via NcDialog zelf (met animatie); pas daarna
// komt `update:open` en geven we de keuze door.
const knoppen = [
	{ label: t('Annuleren'), callback: () => { bevestigd = false } },
	{ label: 'OK', variant: 'primary', callback: () => { bevestigd = true } },
]

/**
 * De dialoog is dicht: geef de keuze (of het annuleren) door.
 */
function klaar() {
	if (bevestigd) {
		emit('kies', keuze.value)
	} else {
		emit('sluit')
	}
}
</script>

<style scoped>
.reeks {
	padding: 4px 4px 12px;
}
</style>
