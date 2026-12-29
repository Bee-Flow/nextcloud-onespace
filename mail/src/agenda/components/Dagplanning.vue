<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<section v-if="zelfdeDag(concept.start, concept.eind)" class="plan" :aria-label="t('Jouw dagplanning')">
		<div class="plan__kop">
			<strong>{{ t('Jouw dagplanning') }}</strong>
			<span>{{ dagKort(concept.start) }}</span>
		</div>
		<ol ref="rijen" class="plan__lijst">
			<li
				v-for="rij in regels"
				:key="rij.id"
				class="plan__rij"
				:class="{ 'plan__rij--gekozen': rij.gekozen }"
				:style="{ '--kleur': rij.kleur }"
				:data-planning="rij.gekozen ? 'concept' : 'afspraak'">
				<span class="plan__tijd">{{ rij.tijd }}</span>
				<span class="plan__titel">{{ rij.titel }}</span>
			</li>
		</ol>
		<template v-if="opties.length">
			<p>{{ t('Vrije tijden voor {aantal} min', { aantal: duur }) }}</p>
			<div class="plan__opties">
				<button
					v-for="d in opties"
					:key="+d"
					type="button"
					class="mp-knop"
					:data-starttijd="isoTijd(d)"
					:aria-label="t('Verplaats naar {tijd}', { tijd: isoTijd(d) })"
					@click="$emit('kies', isoTijd(d))">
					{{ isoTijd(d) }}
				</button>
			</div>
		</template>
		<span class="plan__bron">{{ t('Volgens je zichtbare agenda’s') }}</span>
	</section>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { t } from '../../services/l10n.js'
import { dagAlternatieven } from '../services/dagplan.js'
import { dagKort, isoTijd, MINUUT_MS, zelfdeDag } from '../services/datum.js'

const props = defineProps({
	concept: { type: Object, required: true },
	afspraken: { type: Array, required: true },
	nu: { type: Date, required: true },
	sleutel: { type: String, default: '' },
})
defineEmits(['kies'])
const rijen = ref(null)
const duur = computed(() => Math.round((props.concept.eind - props.concept.start) / MINUUT_MS))
const opties = computed(() => dagAlternatieven(props.concept, props.afspraken, props.sleutel, props.nu))
const regels = computed(() => {
	const c = props.concept
	const items = props.afspraken
		.filter((v) => v.sleutel !== props.sleutel && v.status !== 'CANCELLED' && v.mijnStatus !== 'DECLINED')
		.map((v) => ({
			id: v.sleutel,
			start: v.wandStart,
			kleur: v.kleurHex,
			titel: v.titel || t('(geen titel)'),
			tijd: v.heleDag ? t('Hele dag') : zelfdeDag(v.wandStart, c.start) ? isoTijd(v.wandStart) : t('Eerder'),
		}))
	items.push({
		id: 'concept',
		gekozen: true,
		start: c.start,
		kleur: 'var(--mp-accent)',
		titel: c.titel.trim() || t('Nieuwe afspraak'),
		tijd: isoTijd(c.start) + ' – ' + isoTijd(c.eind),
	})
	return items.sort((a, b) => a.start - b.start)
})

/** Alleen de planning zelf verschuift. De cursor blijft in het actieve veld. */
function toonConcept() {
	const lijst = rijen.value
	const element = lijst?.querySelector('[data-planning="concept"]')
	if (element) {
		lijst.scrollTop = element.offsetTop - (lijst.clientHeight - element.offsetHeight) / 2
	}
}
onMounted(toonConcept)
watch([() => +props.concept.start, () => props.afspraken], () => nextTick(toonConcept))
</script>

<style scoped lang="scss">
.plan {
	margin-block-start: 24px;
	padding: 14px;
	background: var(--mp-zij);
	border: 1px solid var(--mp-lijn);
	border-radius: 12px;
	font-size: 13px;
	color: var(--mp-inkt);

	&__kop {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 10px;
		margin: 0 0 10px;

		strong { font-size: 15px; }
		span { color: var(--mp-neven); }
	}

	&__lijst {
		position: relative;
		max-height: 225px;
		overflow-y: auto;
		scrollbar-width: thin;
		list-style: none;
		padding: 0;
		margin: 0;
	}

	&__rij {
		display: grid;
		align-items: baseline;
		grid-template-columns: 90px minmax(0, 1fr);
		gap: 2px 6px;
		padding: 8px;
		margin-block: 4px;
		border-inline-start: 3px solid var(--kleur);
		border-radius: 4px;
		font-variant-numeric: tabular-nums;
		background: var(--mp-papier);
	}

	&__rij--gekozen {
		background: var(--mp-keuze);
		font-weight: 700;
		color: var(--mp-accent);
	}

	&__titel { overflow-wrap: anywhere; }
	&__tijd { font-size: 12px; }
	p { margin: 14px 0 6px; font-size: 13px; font-weight: 600; }
	&__opties { display: flex; gap: 6px; }
	&__opties button.mp-knop {
		flex: 1;
		min-width: 0;
		padding-inline: 5px;
		color: var(--mp-accent);
		background: var(--mp-papier);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		&:hover { background: var(--mp-keuze); }
	}
	&__bron { display: block; margin-top: 8px; font-size: 12px; color: var(--mp-neven); }
}
</style>
