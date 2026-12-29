<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Uitklapmenu bij een knop. Pijltjes lopen door de keuzes, Esc sluit, klik erbuiten sluit. -->
<template>
	<span ref="wortel" class="uitklap">
		<span class="uitklap__knop" @click="wissel" @keydown.down.prevent="openEn">
			<slot name="knop" :open="open" />
		</span>
		<Teleport to="body">
			<div
				v-if="open"
				ref="menu"
				class="uitklap__menu"
				role="menu"
				:aria-label="label"
				:style="plek"
				@keydown="toets"
				@click="klik">
				<slot :sluit="sluit" />
			</div>
		</Teleport>
	</span>
</template>

<script>
export default {
	name: 'Uitklap',
	props: {
		label: { type: String, default: '' },
		rechts: { type: Boolean, default: false },
		blijfOpen: { type: Boolean, default: false },
	},

	emits: ['open', 'dicht'],
	data() {
		return { open: false, plek: {} }
	},

	beforeUnmount() {
		this.luister(false)
	},

	methods: {
		wissel() {
			this.open ? this.sluit() : this.openEn()
		},

		openEn() {
			this.open = true
			this.$emit('open')
			this.luister(true)
			this.$nextTick(() => {
				this.plaats()
				this.keuzes()[0]?.focus()
			})
		},

		sluit(focusTerug = true) {
			if (!this.open) {
				return
			}
			this.open = false
			this.luister(false)
			this.$emit('dicht')
			if (focusTerug) {
				this.$refs.wortel?.querySelector('button')?.focus()
			}
		},

		plaats() {
			const knop = this.$refs.wortel.getBoundingClientRect()
			const menu = this.$refs.menu
			if (!menu) {
				return
			}
			const b = menu.offsetWidth
			const h = menu.offsetHeight
			let links = this.rechts ? knop.right - b : knop.left
			links = Math.max(8, Math.min(links, window.innerWidth - b - 8))
			let boven = knop.bottom + 4
			if (boven + h > window.innerHeight - 8) {
				boven = Math.max(8, knop.top - h - 4)
			}
			this.plek = { left: links + 'px', top: boven + 'px', maxHeight: (window.innerHeight - 16) + 'px' }
		},

		keuzes() {
			return [...(this.$refs.menu?.querySelectorAll('button:not([disabled]), input, a[href]') || [])]
		},

		toets(e) {
			const lijst = this.keuzes()
			const i = lijst.indexOf(document.activeElement)
			if (e.key === 'ArrowDown') {
				e.preventDefault()
				lijst[(i + 1) % lijst.length]?.focus()
			} else if (e.key === 'ArrowUp') {
				e.preventDefault()
				lijst[(i - 1 + lijst.length) % lijst.length]?.focus()
			} else if (e.key === 'Escape' || e.key === 'Tab') {
				e.preventDefault()
				e.stopPropagation()
				this.sluit()
			}
		},

		klik(e) {
			if (!this.blijfOpen && e.target.closest('button:not([data-blijf])')) {
				this.sluit()
			}
		},

		buiten(e) {
			if (!this.$refs.menu?.contains(e.target) && !this.$refs.wortel?.contains(e.target)) {
				this.sluit(false)
			}
		},

		luister(aan) {
			const f = aan ? 'addEventListener' : 'removeEventListener'
			this._buiten ||= (e) => this.buiten(e)
			this._plaats ||= () => this.plaats()
			document[f]('mousedown', this._buiten, true)
			window[f]('resize', this._plaats)
		},
	},
}
</script>

<style>
.uitklap {
	display: inline-flex;
}

.uitklap__knop {
	display: inline-flex;
}

.uitklap__menu {
	position: fixed;
	z-index: 9500;
	min-width: 200px;
	max-width: min(340px, calc(100vw - 16px));
	overflow: auto;
	background: var(--color-main-background);
	color: var(--color-main-text);
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
	box-shadow: 0 4px 24px rgba(0, 0, 0, .25);
	padding: 6px;
	display: flex;
	flex-direction: column;
}

.uitklap__menu :is(button, a).keuze {
	display: flex;
	align-items: center;
	gap: 10px;
	width: 100%;
	min-height: 36px;
	padding: 4px 10px;
	margin: 0;
	border: 0;
	border-radius: var(--border-radius, 6px);
	background: transparent;
	color: inherit;
	font: inherit;
	font-weight: normal;
	text-align: start;
	cursor: pointer;
}

.uitklap__menu :is(button, a).keuze:hover,
.uitklap__menu :is(button, a).keuze:focus-visible {
	background: var(--color-background-hover);
}

.uitklap__menu :is(button, a).keuze:focus-visible {
	outline: 2px solid var(--color-primary-element);
	outline-offset: -2px;
}

.uitklap__menu :is(button, a).keuze[disabled] {
	opacity: .5;
	cursor: default;
}

.uitklap__menu :is(button, a).keuze .keuze__tekst {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.uitklap__menu :is(button, a).keuze .keuze__sneltoets {
	color: var(--color-text-maxcontrast);
	font-size: 12px;
}

.uitklap__menu .keuze__kop {
	padding: 8px 10px 4px;
	font-size: 12px;
	font-weight: 600;
	color: var(--color-text-maxcontrast);
	text-transform: uppercase;
	letter-spacing: .04em;
}

.uitklap__menu hr {
	margin: 6px 4px;
	border: 0;
	border-top: 1px solid var(--color-border);
}
</style>
