<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<div class="meldingen" aria-live="polite" role="status">
		<div
			v-for="m in meldingen"
			:key="m.id"
			class="melding"
			:class="'melding--' + m.soort"
			:role="m.soort === 'fout' ? 'alert' : null">
			<IconAlert v-if="m.soort === 'fout'" :size="20" />
			<IconCheck v-else-if="m.soort === 'goed'" :size="20" />
			<span class="melding__tekst">{{ m.tekst }}<template v-if="m.aftellen"> ({{ m.aftellen }})</template></span>
			<button
				v-if="m.actie"
				type="button"
				class="melding__actie"
				@click="kies(m)">
				{{ m.actie.tekst }}
			</button>
			<button
				type="button"
				class="mp-icoonknop melding__sluit"
				:aria-label="t('Melding sluiten')"
				@click="m.sluit()">
				<IconClose :size="18" />
			</button>
		</div>
	</div>
</template>

<script>
import IconAlert from 'vue-material-design-icons/AlertCircleOutline.vue'
import IconCheck from 'vue-material-design-icons/CheckCircleOutline.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import { teVroeg } from '../services/klikMarge.js'
import { meldingen } from '../services/meldingen.js'

export default {
	name: 'Meldingen',
	components: { IconAlert, IconCheck, IconClose },
	data() {
		return { meldingen }
	},

	created() {
		// Tijdstip waarop elke melding verscheen (niet reactief; alleen voor de klikmarge).
		this.sinds = new Map()
		this.$watch(() => meldingen.map((m) => m.id), (ids) => {
			const nu = Date.now()
			for (const id of ids) {
				if (!this.sinds.has(id)) {
					this.sinds.set(id, nu)
				}
			}
			for (const id of this.sinds.keys()) {
				if (!ids.includes(id)) {
					this.sinds.delete(id)
				}
			}
		}, { immediate: true, flush: 'sync' })
	},

	methods: {
		/**
		 * Actieknop (bijv. "Ongedaan maken"). Een klik vlak na het verschijnen is
		 * meestal de tweede helft van een dubbelklik op de knop eronder: die telt niet.
		 *
		 * @param {object} m de melding
		 */
		kies(m) {
			if (teVroeg(m.sinds ?? this.sinds.get(m.id))) {
				return
			}
			m.actie.doe()
			m.sluit()
		},
	},
}
</script>

<style scoped>
.meldingen {
	position: fixed;
	bottom: 20px;
	left: 50%;
	transform: translateX(-50%);
	z-index: 9800;
	display: flex;
	flex-direction: column;
	gap: 8px;
	align-items: center;
	pointer-events: none;
	width: min(560px, calc(100vw - 24px));
}

.melding {
	pointer-events: auto;
	display: flex;
	align-items: center;
	gap: 10px;
	max-width: 100%;
	padding: 8px 8px 8px 16px;
	border-radius: var(--border-radius-large, 10px);
	background: var(--color-main-text);
	color: var(--color-main-background);
	box-shadow: 0 4px 20px rgba(0, 0, 0, .3);
	font-size: 14px;
}

.melding--fout {
	background: var(--mp-rood);
	color: #fff;
}

.melding__tekst {
	flex: 1;
	min-width: 0;
}

.melding__actie {
	border: 0;
	background: transparent;
	color: inherit;
	font-weight: 700;
	text-decoration: underline;
	cursor: pointer;
	padding: 6px 8px;
	margin: 0;
	min-height: 0;
	white-space: nowrap;
}

.melding__sluit {
	color: inherit;
}

/* Eigen hover/focus: de kernstijl van Nextcloud geeft hier een lichte achtergrond met
   witte tekst (onleesbaar). Een tint van de tekstkleur werkt in licht, donker en bij fouten. */
.melding__actie:hover,
.melding__actie:focus-visible,
.melding__actie:active,
.melding__sluit:hover,
.melding__sluit:focus-visible,
.melding__sluit:active {
	background: color-mix(in srgb, currentColor 18%, transparent) !important;
	color: inherit !important;
	border-radius: var(--border-radius, 6px);
}

.melding__actie:focus-visible,
.melding__sluit:focus-visible {
	outline: 2px solid currentColor !important;
	outline-offset: 1px;
	box-shadow: none !important;
}

/* Brede schermen: linksonder (zoals Gmail), dus niet over Verzenden of de knoppen
   van de opsteller. Mobiel blijft gecentreerd en schermbreed. */
@media (min-width: 1024px) {
	.meldingen {
		left: 16px;
		transform: none;
		align-items: flex-start;
		width: min(480px, calc(100vw - 32px));
	}
}
</style>
