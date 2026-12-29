<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Venster over de pagina heen, met focusval, Esc om te sluiten en een titel voor schermlezers. -->
<template>
	<div class="dlg-achter" @mousedown.self="$emit('sluit')">
		<div
			ref="venster"
			class="dlg"
			:class="{ 'dlg--breed': breed, 'dlg--smal': smal }"
			role="dialog"
			aria-modal="true"
			:aria-labelledby="kopId"
			@keydown="toets">
			<header class="dlg__kop">
				<h2 :id="kopId">
					{{ titel }}
				</h2>
				<button
					type="button"
					class="mp-icoonknop"
					:aria-label="t('Sluiten')"
					:title="t('Sluiten')"
					@click="$emit('sluit')">
					<IconClose :size="20" />
				</button>
			</header>
			<div class="dlg__inhoud">
				<slot />
			</div>
			<footer v-if="$slots.knoppen" class="dlg__knoppen">
				<slot name="knoppen" />
			</footer>
		</div>
	</div>
</template>

<script>
import IconClose from 'vue-material-design-icons/Close.vue'

let teller = 0
const FOCUSBAAR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

export default {
	name: 'Dialoog',
	components: { IconClose },
	props: {
		titel: { type: String, required: true },
		breed: { type: Boolean, default: false },
		smal: { type: Boolean, default: false },
	},

	emits: ['sluit'],
	data() {
		return { kopId: `dlg-kop-${++teller}`, vorige: null }
	},

	mounted() {
		this.vorige = document.activeElement
		this.$nextTick(() => {
			const doel = this.$refs.venster.querySelector('[data-autofocus]') || this.$refs.venster.querySelector('.dlg__inhoud ' + FOCUSBAAR.split(', ').join(', .dlg__inhoud ')) || this.$refs.venster.querySelector(FOCUSBAAR)
			doel?.focus()
		})
	},

	beforeUnmount() {
		if (this.vorige && document.contains(this.vorige)) {
			this.vorige.focus()
		}
	},

	methods: {
		toets(e) {
			if (e.key === 'Escape') {
				e.stopPropagation()
				this.$emit('sluit')
				return
			}
			if (e.key !== 'Tab') {
				return
			}
			const lijst = [...this.$refs.venster.querySelectorAll(FOCUSBAAR)].filter((el) => el.offsetParent !== null)
			if (!lijst.length) {
				return
			}
			const eerste = lijst[0]
			const laatste = lijst[lijst.length - 1]
			if (e.shiftKey && document.activeElement === eerste) {
				e.preventDefault()
				laatste.focus()
			} else if (!e.shiftKey && document.activeElement === laatste) {
				e.preventDefault()
				eerste.focus()
			}
		},
	},
}
</script>

<style scoped>
.dlg-achter {
	position: fixed;
	inset: 0;
	z-index: 9000;
	background: rgba(0, 0, 0, .45);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
}

.dlg {
	background: var(--color-main-background);
	color: var(--color-main-text);
	border-radius: var(--border-radius-large, 12px);
	box-shadow: 0 8px 40px rgba(0, 0, 0, .35);
	width: min(560px, 100%);
	max-height: min(90vh, 100%);
	display: flex;
	flex-direction: column;
}

.dlg--breed {
	width: min(860px, 100%);
}

.dlg--smal {
	width: min(420px, 100%);
}

.dlg__kop {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 12px 12px 8px 20px;
}

.dlg__kop h2 {
	font-size: 18px;
	font-weight: 600;
	margin: 0;
}

.dlg__inhoud {
	padding: 4px 20px 16px;
	overflow: auto;
}

.dlg__knoppen {
	display: flex;
	justify-content: flex-end;
	gap: 8px;
	padding: 12px 20px 16px;
	border-top: 1px solid var(--color-border);
}
</style>
