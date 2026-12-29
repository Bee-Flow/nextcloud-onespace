<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Tijdveld in 24-uursnotatie met keuzelijst per kwartier (onafhankelijk van de browsertaal). -->
<template>
	<div class="tijdveld">
		<input
			ref="veld"
			type="text"
			inputmode="numeric"
			autocomplete="off"
			maxlength="5"
			class="tijdveld__invoer"
			:class="{ 'tijdveld__invoer--fout': fout }"
			:aria-invalid="fout"
			:aria-label="label"
			:value="tekst"
			@focus="openLijst"
			@input="typ($event.target.value)"
			@change="bevestig"
			@keydown.enter.prevent.stop="bevestig(); open = false"
			@keydown.esc="open && ($event.stopPropagation(), open = false)"
			@keydown.down.prevent="stap(15)"
			@keydown.up.prevent="stap(-15)"
			@blur="open = false">
		<ul
			v-if="open"
			ref="lijst"
			class="tijdveld__lijst"
			role="listbox"
			:aria-label="label">
			<li
				v-for="t in OPTIES"
				:key="t"
				role="option"
				:aria-selected="t === modelValue">
				<button
					type="button"
					tabindex="-1"
					:class="{ 'is-gekozen': t === dichtstbij }"
					@pointerdown.prevent="kies(t)">
					{{ t }}
				</button>
			</li>
		</ul>
	</div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { leesTijd } from '../services/datum.js'

const props = defineProps({
	/** Tijd als "UU:MM" */
	modelValue: { type: String, required: true },
	label: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue', 'ongeldig'])

const OPTIES = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, '0')}:${String(i % 4 * 15).padStart(2, '0')}`)

const tekst = ref(props.modelValue)
const open = ref(false)
const fout = ref(false)
const lijst = ref(null)
const veld = ref(null)

watch(() => props.modelValue, (w) => {
	tekst.value = w
	zetFout(false)
})

/**
 * @param {boolean} ongeldig ongeldige invoer
 */
function zetFout(ongeldig) {
	fout.value = ongeldig
	emit('ongeldig', ongeldig)
}

/**
 * @param {string} waarde ingevoerde tijd
 */
function typ(waarde) {
	tekst.value = waarde
	if (fout.value && leesTijd(waarde)) {
		zetFout(false)
	}
}

const minuten = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const dichtstbij = computed(() => OPTIES[Math.min(95, Math.round(minuten(props.modelValue) / 15))])

/**
 * Toon de keuzelijst en schuif naar de huidige tijd.
 */
function openLijst() {
	open.value = true
	veld.value?.select()
	nextTick(() => lijst.value?.querySelector('.is-gekozen')?.scrollIntoView({ block: 'center' }))
}

/**
 * Neem de getypte tijd over als hij geldig is.
 */
function bevestig() {
	const tijd = leesTijd(tekst.value)
	if (!tijd) {
		zetFout(true)
		return
	}
	zetFout(false)
	tekst.value = tijd
	if (tijd !== props.modelValue) {
		emit('update:modelValue', tijd)
	}
}

/**
 * @param {string} t gekozen tijd uit de lijst
 */
function kies(t) {
	zetFout(false)
	tekst.value = t
	open.value = false
	if (t !== props.modelValue) {
		emit('update:modelValue', t)
	}
}

/**
 * Pijltjestoetsen: een kwartier vooruit of terug.
 *
 * @param {number} delta minuten
 */
function stap(delta) {
	const nu = minuten(leesTijd(tekst.value) || props.modelValue)
	const nieuw = Math.max(0, Math.min(23 * 60 + 45, Math.round((nu + delta) / 15) * 15))
	kies(`${String(Math.floor(nieuw / 60)).padStart(2, '0')}:${String(nieuw % 60).padStart(2, '0')}`)
	open.value = true
	nextTick(() => lijst.value?.querySelector('.is-gekozen')?.scrollIntoView({ block: 'nearest' }))
}
</script>

<style scoped lang="scss">
.tijdveld {
	position: relative;
	display: inline-block;

	&__invoer {
		width: 76px;
		margin: 0;
		text-align: center;
		font-variant-numeric: tabular-nums;

		&--fout {
			border-color: var(--color-element-error, #c00) !important;
		}
	}

	&__lijst {
		position: absolute;
		z-index: 30;
		top: 100%;
		inset-inline-start: 0;
		width: 96px;
		max-height: 220px;
		overflow-y: auto;
		margin: 2px 0 0;
		padding: 4px;
		list-style: none;
		background: var(--color-main-background);
		border-radius: var(--border-radius-large);
		box-shadow: 0 2px 12px var(--color-box-shadow), 0 0 0 1px var(--color-border);

		button {
			all: unset;
			box-sizing: border-box;
			cursor: pointer;
			width: 100%;
			padding: 4px 10px;
			border-radius: 6px;
			font-variant-numeric: tabular-nums;

			&:hover {
				background: var(--color-background-hover);
			}

			&.is-gekozen {
				background: var(--color-primary-element-light);
				color: var(--color-primary-element-light-text);
				font-weight: 600;
			}
		}
	}
}
</style>
