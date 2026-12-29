<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Het leesvenster: het geopende bericht of gesprek. -->
<template>
	<section class="lees" :aria-label="t('Leesvenster')">
		<div v-if="!o.envelop || staat.selectie.size > 1" class="lees__leeg">
			<template v-if="staat.selectie.size > 1">
				<IconMultiple :size="56" />
				<p><strong>{{ n('%n bericht geselecteerd', '%n berichten geselecteerd', staat.selectie.size) }}</strong></p>
				<p>{{ t('Kies een actie in de werkbalk, of sleep de berichten naar een map.') }}</p>
			</template>
			<template v-else>
				<div class="lees__symbool">
					<IconEmailOpen :size="42" />
				</div>
				<h2>{{ t('Kies een bericht om het te lezen') }}</h2>
				<div class="lees__start">
					<button
						v-if="eerste"
						type="button"
						data-lees="eerste"
						@click="$emit('kies', eerste)">
						<IconEmailOpen :size="18" />
						<span>{{ eerste.flags.seen ? t('Eerste bericht openen') : t('Eerste ongelezen bericht') }}</span>
						<IconRechts :size="16" />
					</button>
					<button type="button" data-lees="zoek" @click="$emit('zoek')">
						<IconZoek :size="18" /><span>{{ t('Zoeken in mail') }}</span><kbd>F3</kbd>
					</button>
					<button type="button" data-lees="toetsen" @click="staat.dialoog = { soort: 'sneltoetsen' }">
						<IconToetsen :size="18" /><span>{{ t('Sneltoetsen') }}</span><kbd>?</kbd>
					</button>
				</div>
			</template>
		</div>
		<template v-else>
			<header class="lees__kop">
				<button
					v-if="staat.smal || staat.vk.leesvenster === 'uit'"
					type="button"
					class="mp-icoonknop"
					:aria-label="t('Terug naar de lijst')"
					:title="t('Terug naar de lijst')"
					data-knop="terug"
					@click="terug">
					<IconArrowLeft :size="22" />
				</button>
				<h2 class="lees__onderwerp">
					<ZoekTekst :tekst="o.envelop.subject || t('(geen onderwerp)')" :termen="termen" />
				</h2>
				<span
					v-for="l in labels"
					:key="l.imapLabel"
					class="lees__label"
					:style="{ background: l.color }">
					{{ l.displayName }}
					<button type="button" :aria-label="t('Categorie {naam} weghalen', { naam: l.displayName })" @click="zetCategorie(l, false, [o.envelop])">
						<IconClose :size="12" />
					</button>
				</span>
				<span v-if="opvolg" class="lees__opvolg" :class="{ 'lees__opvolg--telaat': opvolg.telaat }">
					<IconFlag :size="14" /> {{ t('Opvolgen: {wanneer}', { wanneer: opvolg.tekst }) }}
				</span>
			</header>
			<p v-if="inMap" class="lees__map" data-lees="map">
				<span>{{ t('In map: {map}', { map: inMap }) }}</span>
				<button
					type="button"
					class="mp-linkknop"
					data-knop="toon-in-map"
					@click="toonInMap(o.envelop)">
					{{ t('Toon in map') }}
				</button>
				<span v-if="positie !== -1 && staat.lijst.items.length > 1" class="lees__blader">
					<button
						type="button"
						class="mp-icoonknop"
						data-lees="vorige"
						:aria-label="t('Vorig zoekresultaat')"
						:title="t('Vorig zoekresultaat')"
						:disabled="positie === 0"
						@click="$emit('treffer', staat.lijst.items[positie - 1])">
						<IconOmhoog :size="18" />
					</button>
					<span aria-live="polite">{{ positie + 1 }} / {{ staat.lijst.items.length }}</span>
					<button
						type="button"
						class="mp-icoonknop"
						data-lees="volgende"
						:aria-label="t('Volgend zoekresultaat')"
						:title="t('Volgend zoekresultaat')"
						:disabled="positie + 1 >= staat.lijst.items.length"
						@click="$emit('treffer', staat.lijst.items[positie + 1])">
						<IconOmlaag :size="18" />
					</button>
				</span>
			</p>
			<div ref="rol" class="lees__rol">
				<p v-if="o.draad.length > 1" class="lees__draad">
					{{ n('Gesprek met %n bericht', 'Gesprek met %n berichten', o.draad.length) }}
					<button
						v-if="o.uitgeklapt.size < o.draad.length"
						type="button"
						class="mp-linkknop"
						data-knop="alles-uitklappen"
						@click="allesOpen">
						{{ t('Alles uitklappen') }}
					</button>
				</p>
				<!-- Nieuwste bericht bovenaan (Tom 10-12), met de snelknoppen er direct onder. -->
				<template v-for="(e, i) in nieuwsteEerst" :key="e.databaseId">
					<BerichtKaart
						:e="e"
						:termen="e.databaseId === o.id ? termen : []"
						:inhoud="o.inhoud[e.databaseId] || null"
						:open="o.uitgeklapt.has(e.databaseId)"
						:inklapbaar="o.draad.length > 1"
						@klap="klapUit(e.databaseId)"
						@afzender="afzender = $event"
						@afspraak="afspraak = $event" />
					<div v-if="i === 0 && !isConcept" class="lees__snel">
						<button
							type="button"
							class="mp-knop"
							data-knop="snel-antwoord"
							@click="beantwoord(laatste, false)">
							<IconReply :size="18" /> {{ t('Beantwoorden') }}
						</button>
						<button
							type="button"
							class="mp-knop"
							data-knop="snel-allen"
							@click="beantwoord(laatste, true)">
							<IconReplyAll :size="18" /> {{ t('Allen beantwoorden') }}
						</button>
						<button
							type="button"
							class="mp-knop"
							data-knop="snel-doorsturen"
							@click="stuurDoor(laatste)">
							<IconForward :size="18" /> {{ t('Doorsturen') }}
						</button>
					</div>
				</template>
				<div v-if="isConcept" class="lees__snel">
					<button
						type="button"
						class="mp-knop mp-knop--primair"
						data-knop="concept-bewerken"
						@click="openConcept(o.envelop)">
						<IconPencil :size="18" /> {{ t('Verder schrijven') }}
					</button>
				</div>
			</div>
		</template>
		<AfzenderKaart v-if="afzender" :persoon="afzender" @sluit="afzender = null" />
		<AfspraakMaken
			v-if="afspraak"
			:e="afspraak"
			:inhoud="o.inhoud[afspraak.databaseId]"
			@sluit="afspraak = null" />
	</section>
</template>

<script>
import IconArrowLeft from 'vue-material-design-icons/ArrowLeft.vue'
import IconOmlaag from 'vue-material-design-icons/ChevronDown.vue'
import IconRechts from 'vue-material-design-icons/ChevronRight.vue'
import IconOmhoog from 'vue-material-design-icons/ChevronUp.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import IconMultiple from 'vue-material-design-icons/EmailMultipleOutline.vue'
import IconEmailOpen from 'vue-material-design-icons/EmailOpenOutline.vue'
import IconFlag from 'vue-material-design-icons/Flag.vue'
import IconToetsen from 'vue-material-design-icons/KeyboardOutline.vue'
import IconZoek from 'vue-material-design-icons/Magnify.vue'
import IconPencil from 'vue-material-design-icons/PencilOutline.vue'
import IconReplyAll from 'vue-material-design-icons/ReplyAllOutline.vue'
import IconReply from 'vue-material-design-icons/ReplyOutline.vue'
import IconForward from 'vue-material-design-icons/ShareOutline.vue'
import AfspraakMaken from './AfspraakMaken.vue'
import AfzenderKaart from './AfzenderKaart.vue'
import BerichtKaart from './BerichtKaart.vue'
import ZoekTekst from './ZoekTekst.vue'
import { labelsVan, zetCategorie } from '../acties.js'
import { beantwoord, openConcept, stuurDoor } from '../opstellen.js'
import { opvolgTekst } from '../services/datum.js'
import { opvolgVan } from '../services/opvolg.js'
import { woorden } from '../services/zoek.js'
import { beperkt, klapUit, laadInhoud, mapPad, rolVan, sluitBericht, staat, toonInMap, zoektNu } from '../store.js'

export default {
	name: 'Leesvenster',
	components: {
		IconOmlaag,
		IconOmhoog,
		IconRechts,
		IconToetsen,
		IconZoek,
		ZoekTekst,
		AfspraakMaken,
		AfzenderKaart,
		BerichtKaart,
		IconArrowLeft,
		IconClose,
		IconEmailOpen,
		IconFlag,
		IconForward,
		IconMultiple,
		IconPencil,
		IconReply,
		IconReplyAll,
	},

	emits: ['zoek', 'kies', 'treffer'],

	data() {
		return { staat, o: staat.open, afzender: null, afspraak: null }
	},

	computed: {
		eerste() {
			if (staat.lijst.bezigMappen || staat.lijst.laden || staat.lijst.fout) {
				return null
			}
			return staat.lijst.items.find((e) => !e.flags.seen) || staat.lijst.items[0]
		},

		labels() {
			return labelsVan(this.o.envelop).filter((l) => l.imapLabel !== '$label1')
		},

		/** Tijdens het zoeken: in welke map het bericht staat (GE5). */
		inMap() {
			return zoektNu() ? mapPad(staat.mappen[this.o.envelop?.mailboxId]) : ''
		},

		positie() {
			return staat.lijst.items.findIndex((e) => e.databaseId === this.o.id)
		},

		termen() {
			return zoektNu() ? [...woorden(staat.zoek.tekst), staat.zoek.onderwerp].filter(Boolean) : []
		},

		/** Bij zoeken staat het gevonden bericht voorop, ook in een lange draad. */
		nieuwsteEerst() {
			const rest = [...this.o.draad].reverse()
			return zoektNu() ? [this.o.envelop, ...rest.filter((e) => e.databaseId !== this.o.id)] : rest
		},

		laatste() {
			return this.nieuwsteEerst[0] || this.o.envelop
		},

		isConcept() {
			return rolVan(staat.mappen[this.o.envelop.mailboxId] || {}) === 'drafts'
		},

		opvolg() {
			const v = opvolgVan(staat.vk, this.o.envelop)
			return v && this.o.envelop.flags.flagged ? opvolgTekst(v.dag, new Date(staat.nuTik)) : null
		},
	},

	watch: {
		'o.id': function() {
			// Nieuwste bericht staat bovenaan: altijd bovenaan beginnen.
			this.$nextTick(() => {
				if (this.$refs.rol) {
					this.$refs.rol.scrollTop = 0
				}
			})
		},
	},

	methods: {
		toonInMap,
		klapUit,
		zetCategorie,
		beantwoord,
		stuurDoor,
		openConcept,
		async allesOpen() {
			const id = this.o.id
			const dicht = this.o.draad.filter((e) => !this.o.uitgeklapt.has(e.databaseId))
			for (const e of dicht) {
				this.o.uitgeklapt.add(e.databaseId)
			}
			await beperkt(dicht, 4, (e) => this.o.id === id && this.o.uitgeklapt.has(e.databaseId) && laadInhoud(e.databaseId))
		},

		terug() {
			sluitBericht()
			staat.paneel = 'lijst'
		},
	},
}
</script>

<style scoped>
.lees {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-width: 0;
	min-height: 0;
	background: var(--color-main-background);
}

.lees__leeg {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: safe center;
	overflow-y: auto;
	gap: 12px;
	padding: 24px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}

.lees__symbool {
	display: grid;
	place-items: center;
	width: 80px;
	min-height: 80px;
	border-radius: 50%;
	color: var(--mp-accent);
	background: var(--mp-grond);
}

.lees__leeg h2 {
	font-size: 19px;
	letter-spacing: -.02em;
	font-weight: 600;
	line-height: 1.4;
	margin: 4px 0;
	color: var(--mp-inkt);
}

.lees__start {
	width: min(100%, 300px);
	display: grid;
}

.lees__start button {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 12px;
	border: 0;
	border-radius: var(--mp-hoek);
	background: transparent;
	color: var(--mp-neven);
	font-weight: 500;
	line-height: 1.4;
	text-align: start;
}

.lees__start button > span:nth-child(2) { flex: 1; }
.lees__start button:hover { background: var(--mp-zij); color: var(--mp-accent); }

.lees__start kbd {
	min-width: 24px;
	padding: 2px 6px;
	border: 1px solid var(--mp-lijn);
	border-radius: 5px;
	background: var(--mp-zij);
	font: inherit;
	font-size: 12px;
	text-align: center;
}

.lees__leeg p {
	margin: 0;
	max-width: 360px;
}

.lees__leeg strong {
	color: var(--color-main-text);
	font-size: 17px;
}

.lees__kop {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6px 10px;
	padding: 15px 20px 10px;
	min-height: 52px;
	max-height: 38%;
	overflow-y: auto;
	border-bottom: 1px solid var(--mp-lijn);
}

.lees__onderwerp {
	margin: 0;
	color: var(--mp-inkt);
	font-size: 20px;
	letter-spacing: -.022em;
	font-weight: 700;
	line-height: 1.3;
	overflow-wrap: anywhere;
}

.lees__label {
	display: inline-flex;
	align-items: center;
	gap: 2px;
	padding: 0 4px 0 10px;
	border-radius: 11px;
	line-height: 22px;
	font-size: 12px;
	font-weight: 600;
	color: #fff;
	text-shadow: 0 0 2px rgba(0, 0, 0, .7);
}

.lees__label button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 18px;
	height: 18px;
	min-height: 0;
	margin: 0;
	padding: 0;
	border: 0;
	border-radius: 50%;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.lees__opvolg {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	padding: 0 10px;
	border-radius: 11px;
	line-height: 22px;
	font-size: 12px;
	font-weight: 600;
	background: var(--color-background-dark);
}

.lees__opvolg--telaat {
	background: var(--mp-rood);
	color: #fff;
}

.lees__rol {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	padding: 4px 16px 24px;
	position: relative;
}

.lees__map {
	display: flex;
	flex-wrap: wrap;
	gap: 2px 12px;
	align-items: center;
	margin: 0;
	padding: 4px 16px;
	color: var(--mp-neven);
	background: var(--mp-zij);
	border-bottom: 1px solid var(--mp-lijn);
	font-size: 13px;
	overflow-wrap: anywhere;
}

.lees__blader {
	margin-inline-start: auto;
	display: inline-flex;
	align-items: center;
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.lees__blader .mp-icoonknop {
	width: 32px;
	height: 32px;
	min-height: 32px;
}

.lees__draad {
	display: flex;
	gap: 12px;
	align-items: center;
	margin: 10px 4px 8px;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.lees__snel {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	padding: 4px 2px 14px;
}

.lees__snel button {
	flex: 1;
	border-radius: var(--mp-hoek);
	font-size: 13px;
	padding-inline: 10px;
	border-width: 1px;
}

[data-knop="snel-antwoord"] {
	color: var(--mp-accent);
	background: var(--mp-grond);
	border-color: var(--mp-grond);
}

@media (max-width: 900px) {
	.lees__kop { padding: 8px 12px; }
	.lees__onderwerp { flex: 1; font-size: 18px; }
	.lees__rol { padding: 2px 10px 12px; }
}
</style>
