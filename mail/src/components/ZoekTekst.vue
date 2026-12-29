<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<template v-for="(deel, i) of delen" :key="i">
		<mark v-if="deel.raak" class="zoek-markering">{{ deel.tekst }}</mark>
		<template v-else>
			{{ deel.tekst }}
		</template>
	</template>
</template>

<script setup>
import { computed } from 'vue'
import { markeerTekst } from '../services/zoek.js'

const props = defineProps({
	tekst: { type: String, default: '' },
	termen: { type: Array, required: true },
})
const delen = computed(() => markeerTekst(props.tekst, props.termen))
</script>

<style scoped>
.zoek-markering {
	background: color-mix(in srgb, #f8bf44 38%, var(--mp-papier));
	color: var(--color-main-text);
	font-weight: 700;
	border-radius: 2px;
	padding: 0;
}
</style>
