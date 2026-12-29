<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Kaartje dat naast een ankerpunt (bijv. een afspraak in het raster) zweeft. -->
<template>
	<!-- Naar <body> verplaatst: binnen de app-inhoud is "fixed" niet ten opzichte van het venster -->
	<Teleport to="body">
		<div
			ref="kaart"
			class="zweefkaart"
			role="dialog"
			:aria-label="label"
			:style="stijl"
			@keydown.esc.stop="$emit('sluit')">
			<slot />
		</div>
	</Teleport>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
	/** Rechthoek in schermcoördinaten: { left, top, right, bottom } */
	anker: { type: Object, required: true },
	breedte: { type: Number, default: 400 },
	label: { type: String, default: '' },
})
const emit = defineEmits(['sluit'])

const kaart = ref(null)
const stijl = ref({ left: '0px', top: '0px', width: props.breedte + 'px', opacity: 0 })

/**
 * Bepaal de plek: bij voorkeur rechts van het anker, anders links, anders eroverheen.
 */
function plaats() {
	const el = kaart.value
	if (!el) {
		return
	}
	const marge = 12
	const b = Math.min(props.breedte, window.innerWidth - 2 * marge)
	const h = el.offsetHeight
	const a = props.anker
	let links
	if (a.right + marge + b <= window.innerWidth - marge) {
		links = a.right + marge
	} else if (a.left - marge - b >= marge) {
		links = a.left - marge - b
	} else {
		links = Math.max(marge, Math.min(window.innerWidth - b - marge, a.left + 24))
	}
	const boven = Math.max(60, Math.min(window.innerHeight - h - marge, a.top - 8))
	stijl.value = { left: links + 'px', top: boven + 'px', width: b + 'px', opacity: 1 }
}

/**
 * @param {PointerEvent} e klik ergens op de pagina
 */
function buitenKlik(e) {
	if (kaart.value && !kaart.value.contains(e.target) && !e.target.closest?.('.modal-mask, .v-popper__popper')) {
		emit('sluit')
	}
}

let waarnemer = null
onMounted(() => {
	nextTick(plaats)
	// pas na deze klik luisteren, anders sluit de openende klik de kaart meteen
	setTimeout(() => document.addEventListener('pointerdown', buitenKlik, true), 0)
	window.addEventListener('resize', plaats)
	waarnemer = new ResizeObserver(plaats)
	waarnemer.observe(kaart.value)
})
onBeforeUnmount(() => {
	document.removeEventListener('pointerdown', buitenKlik, true)
	window.removeEventListener('resize', plaats)
	waarnemer?.disconnect()
})
watch(() => props.anker, () => nextTick(plaats))
</script>

<style scoped>
.zweefkaart {
	position: fixed;
	z-index: 2100;
	max-height: calc(100vh - 72px);
	overflow: auto;
	background: var(--color-main-background);
	color: var(--color-main-text);
	border-radius: var(--border-radius-container, 16px);
	box-shadow: 0 4px 24px var(--color-box-shadow), 0 0 0 1px var(--color-border);
}
</style>
