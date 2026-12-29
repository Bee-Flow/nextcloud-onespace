<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Datumveld in Nederlandse notatie met een uitklapbare maandkalender (onafhankelijk van de browsertaal). -->
<template>
	<div ref="wortel" class="datumveld" @keydown.esc="open && ($event.stopPropagation(), sluit())">
		<button
			ref="knop"
			type="button"
			class="datumveld__knop"
			:aria-label="label + ': ' + datumTekst"
			:title="datum ? dagVoluit(datum) : t('geen datum gekozen')"
			:aria-expanded="open"
			@click="wissel">
			{{ datumTekst }}
		</button>
		<div
			v-if="open"
			ref="kalender"
			class="datumveld__kalender"
			:style="{ insetInlineStart: verschuiving + 'px' }">
			<MiniMaand
				:cursor="datum || vandaag"
				:nu="vandaag"
				:gekozenVan="datum || geen"
				:gekozenTot="datum ? plusDagen(datum, 1) : geen"
				@kies="kies" />
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import MiniMaand from './MiniMaand.vue'
import { t } from '../../services/l10n.js'
import { beginVanDag, dagKort, dagVoluit, isoDatum, leesIsoDatum, plusDagen } from '../services/datum.js'
import { nu } from '../store.js'

const props = defineProps({
	/** Datum als "JJJJ-MM-DD" (leeg = nog niet gekozen) */
	modelValue: { type: String, default: '' },
	label: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

const wortel = ref(null)
const knop = ref(null)
const kalender = ref(null)
const verschuiving = ref(0)
const open = ref(false)
const geen = new Date(0)
const vandaag = beginVanDag(nu())
const datum = computed(() => leesIsoDatum(props.modelValue))
const datumTekst = computed(() => datum.value ? dagKort(datum.value) + ' ' + datum.value.getUTCFullYear() : t('Kies datum'))

/**
 *
 */
function sluit() {
	open.value = false
	knop.value?.focus({ preventScroll: true })
}

/**
 *
 */
function positioneer() {
	if (!open.value || !kalender.value) {
		return
	}
	const vak = kalender.value.getBoundingClientRect()
	const grens = wortel.value.closest('.bewerk__tijd, .bewerk')?.getBoundingClientRect()
	const rechts = Math.min(window.innerWidth, grens?.right ?? window.innerWidth) - 8
	const links = Math.max(0, grens?.left ?? 0) + 8
	const richting = getComputedStyle(wortel.value).direction === 'rtl' ? -1 : 1
	const x = vak.left - richting * verschuiving.value
	verschuiving.value = richting * Math.max(links - x, Math.min(0, rechts - x - vak.width))
}

/**
 *
 */
function wissel() {
	open.value = !open.value
	verschuiving.value = 0
	nextTick(positioneer)
}

/**
 * @param {Date} dag gekozen dag
 */
function kies(dag) {
	sluit()
	const iso = isoDatum(dag)
	if (iso !== props.modelValue) {
		emit('update:modelValue', iso)
	}
}

/**
 * @param {PointerEvent} e klik ergens op de pagina
 */
function buitenKlik(e) {
	if (open.value && wortel.value && !wortel.value.contains(e.target)) {
		open.value = false
	}
}

onMounted(() => {
	document.addEventListener('pointerdown', buitenKlik, true)
	window.addEventListener('resize', positioneer)
})
onBeforeUnmount(() => {
	document.removeEventListener('pointerdown', buitenKlik, true)
	window.removeEventListener('resize', positioneer)
})
</script>

<style scoped lang="scss">
.datumveld {
	position: relative;
	display: inline-block;

	&__knop {
		all: unset;
		box-sizing: border-box;
		cursor: pointer;
		height: var(--default-clickable-area, 34px);
		min-height: 34px;
		line-height: 30px;
		padding: 0 12px;
		border: 2px solid var(--color-border-maxcontrast, var(--color-border-dark));
		border-radius: var(--border-radius-element, 8px);
		white-space: nowrap;

		&:hover {
			border-color: var(--color-main-text);
		}

		&:focus-visible {
			border-color: var(--color-primary-element);
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__kalender {
		position: absolute;
		z-index: 30;
		top: 100%;
		inset-inline-start: 0;
		width: 250px;
		margin-top: 2px;
		padding-top: 6px;
		background: var(--color-main-background);
		border-radius: var(--border-radius-large);
		box-shadow: 0 2px 12px var(--color-box-shadow), 0 0 0 1px var(--color-border);
	}
}
</style>
