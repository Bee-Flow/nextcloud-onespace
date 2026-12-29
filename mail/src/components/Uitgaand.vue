<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Postvak UIT: berichten die klaarstaan (later verzenden), in de wacht staan of mislukt zijn. -->
<template>
	<section class="uit" :aria-label="t('Postvak UIT')">
		<header class="uit__kop">
			<h2>{{ t('Postvak UIT') }}</h2>
			<p>{{ t('Hier staan berichten die nog verzonden moeten worden.') }}</p>
		</header>
		<div v-if="!staat.uitgaand.length" class="uit__leeg">
			<IconCheck :size="48" />
			<p><strong>{{ t('Er staat niets klaar') }}</strong></p>
			<p>{{ t('Alles is verzonden.') }}</p>
		</div>
		<ul v-else class="uit__lijst">
			<li
				v-for="m in staat.uitgaand"
				:key="m.id"
				class="uit__rij"
				:data-uitgaand="m.subject">
				<div class="uit__tekst">
					<strong>{{ m.subject || t('(geen onderwerp)') }}</strong>
					<span>{{ t('Aan: {namen}', { namen: (m.to || []).map((r) => r.label || r.email).join(', ') || '–' }) }}</span>
					<span class="uit__status" :class="{ 'uit__status--fout': m.failed }" data-uit="status">{{ status(m) }}</span>
				</div>
				<div class="uit__knoppen">
					<button
						type="button"
						class="mp-knop"
						data-uit="nu"
						:disabled="bezig === m.id"
						@click="nu(m)">
						<IconSend :size="18" /> {{ t('Nu verzenden') }}
					</button>
					<button
						type="button"
						class="mp-knop"
						data-uit="bewerk"
						@click="bewerk(m)">
						<IconPencil :size="18" /> {{ t('Bewerken') }}
					</button>
					<button
						type="button"
						class="mp-icoonknop"
						:title="t('Verwijderen')"
						:aria-label="t('Bericht {onderwerp} verwijderen', { onderwerp: m.subject })"
						data-uit="verwijder"
						@click="weg(m)">
						<IconDelete :size="18" />
					</button>
				</div>
			</li>
		</ul>
	</section>
</template>

<script>
import IconCheck from 'vue-material-design-icons/CheckCircleOutline.vue'
import IconPencil from 'vue-material-design-icons/PencilOutline.vue'
import IconSend from 'vue-material-design-icons/Send.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import { bewerkUitgaand, IN_DE_WACHT, verstuurNu, wachtOpVerzenden } from '../opstellen.js'
import * as api from '../services/api.js'
import { vraag } from '../services/dialoog.js'
import { laadUitgaand, meldFout, staat } from '../store.js'

export default {
	name: 'Uitgaand',
	components: { IconCheck, IconDelete, IconPencil, IconSend },
	data() {
		return { staat, bezig: null }
	},

	mounted() {
		laadUitgaand()
	},

	methods: {
		status(m) {
			if (m.failed) {
				return this.t('Verzenden mislukt. Probeer het opnieuw of bewerk het bericht.')
			}
			if (wachtOpVerzenden(m.id)) {
				return this.t('Wordt zo verzonden…')
			}
			if (m.sendAt >= IN_DE_WACHT - 86400) {
				return this.t('In de wacht (verzenden ongedaan gemaakt)')
			}
			if (m.sendAt && m.sendAt * 1000 > Date.now()) {
				return this.t('Wordt verzonden op {moment}', { moment: new Date(m.sendAt * 1000).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) })
			}
			return this.t('Wacht op verzending')
		},

		async nu(m) {
			this.bezig = m.id
			await verstuurNu(m)
			this.bezig = null
		},

		bewerk(m) {
			// Tijdens de bedenktijd opent dit de oorspronkelijke opsteller weer, en gaat er niets weg (OP6)
			bewerkUitgaand(m)
		},

		async weg(m) {
			if (!await vraag({ titel: this.t('Bericht verwijderen?'), tekst: this.t('Het bericht wordt niet verzonden en verdwijnt uit het Postvak UIT.'), knop: this.t('Verwijderen'), gevaar: true })) {
				return
			}
			try {
				await api.verwijderUitgaand(m.id)
			} catch (e) {
				meldFout(this.t('Verwijderen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
			laadUitgaand()
		},
	},
}
</script>

<style scoped>
.uit {
	height: 100%;
	overflow: auto;
	padding: 16px 20px;
	background: var(--color-main-background);
}

.uit__kop h2 {
	margin: 0;
	font-size: 18px;
	font-weight: 700;
}

.uit__kop p {
	margin: 2px 0 14px;
	color: var(--color-text-maxcontrast);
}

.uit__leeg {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
	padding: 48px 16px;
	color: var(--color-text-maxcontrast);
	text-align: center;
}

.uit__leeg p {
	margin: 0;
}

.uit__leeg strong {
	color: var(--color-main-text);
	font-size: 16px;
}

.uit__lijst {
	display: flex;
	flex-direction: column;
	gap: 8px;
	margin: 0;
	padding: 0;
	list-style: none;
	max-width: 900px;
}

.uit__rij {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 10px;
	padding: 10px 12px;
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
}

.uit__tekst {
	flex: 1;
	min-width: 220px;
	display: flex;
	flex-direction: column;
}

.uit__tekst span {
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.uit__status--fout {
	color: var(--mp-rood) !important;
	font-weight: 600;
}

.uit__knoppen {
	display: flex;
	gap: 6px;
	align-items: center;
}
</style>
