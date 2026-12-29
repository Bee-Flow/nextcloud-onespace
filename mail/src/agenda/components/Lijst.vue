<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Agenda-lijst: afspraken per dag onder elkaar. Ook gebruikt voor zoekresultaten. -->
<template>
	<div class="lijst" :class="{ 'lijst--onder-maand': onderMaand }">
		<div v-if="!groepen.length" class="lijst__leeg">
			{{ leegTekst }}
		</div>
		<section
			v-for="g in groepen"
			:key="g.dag.getTime()"
			class="lijst__dag"
			:class="{ 'lijst__dag--vandaag': zelfdeDag(g.dag, nu) }">
			<button
				v-if="!onderMaand"
				type="button"
				class="lijst__datum"
				:title="t('Naar {dag}', { dag: dagLang(g.dag) })"
				@click="$emit('dag', g.dag)">
				<span class="lijst__nummer">{{ g.dag.getUTCDate() }}</span>
				<span class="lijst__naam">{{ maandKort(g.dag) }}{{ metJaar ? ' ' + g.dag.getUTCFullYear() : '' }}, {{ WEEKDAGEN_KORT[weekdagIndex(g.dag)] }}</span>
			</button>
			<ul class="lijst__items">
				<li v-for="v in g.items" :key="v.sleutel">
					<button
						type="button"
						class="lijst__item"
						:class="{ 'is-afgewezen': v.mijnStatus === 'DECLINED', 'is-voorbij': v.wandEind.getTime() <= nu.getTime() }"
						@click="$emit('open', v, $event.currentTarget.getBoundingClientRect())"
						@dblclick="$emit('bewerk', v, $event.currentTarget.getBoundingClientRect())"
						@keydown.enter.prevent="$emit('bewerk', v, $event.currentTarget.getBoundingClientRect())">
						<span class="lijst__stip" :style="{ background: v.kleurHex }" :title="v.agenda.naam" />
						<span class="lijst__tijd">{{ tijdTekst(v, g.dag) }}</span>
						<span class="lijst__details">
							<span class="lijst__titel">
								<ZoekTekst :tekst="v.titel || t('(Geen titel)')" :termen="termen" />
							</span>
							<span v-if="v.locatie" class="lijst__plek">
								<ZoekTekst :tekst="v.locatie" :termen="termen" />
							</span>
						</span>
					</button>
				</li>
			</ul>
		</section>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import ZoekTekst from '../../components/ZoekTekst.vue'
import { t } from '../../services/l10n.js'
import { dagGroepen } from '../services/dagplan.js'
import {
	DAG_MS,
	dagLang,
	maandKort,
	tijd,
	WEEKDAGEN_KORT,
	weekdagIndex,
	zelfdeDag,
} from '../services/datum.js'

const props = defineProps({
	voorkomens: { type: Array, required: true },
	termen: { type: Array, default: () => [] },
	van: { type: Date, required: true },
	tot: { type: Date, required: true },
	nu: { type: Date, required: true },
	metJaar: { type: Boolean, default: false },
	onderMaand: { type: Boolean, default: false },
	leegTekst: { type: String, default: t('Geen afspraken in deze periode') },
})
defineEmits(['open', 'bewerk', 'dag'])

const groepen = computed(() => {
	const perDag = dagGroepen(props.voorkomens, props.van, props.tot)
	return [...perDag.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([d, items]) => ({
			dag: new Date(d),
			items,
		}))
})

/**
 * @param {object} v voorkomen
 * @param {Date} dag de dag waaronder hij getoond wordt
 * @return {string}
 */
function tijdTekst(v, dag) {
	if (v.heleDag) {
		return t('Hele dag')
	}
	const d0 = dag.getTime()
	const begintHier = v.wandStart.getTime() >= d0
	const eindigtHier = v.wandEind.getTime() <= d0 + DAG_MS
	if (begintHier && eindigtHier) {
		return `${tijd(v.wandStart)} – ${tijd(v.wandEind)}`
	}
	if (begintHier) {
		return t('vanaf {tijd}', { tijd: tijd(v.wandStart) })
	}
	return eindigtHier ? t('tot {tijd}', { tijd: tijd(v.wandEind) }) : t('Hele dag')
}
</script>

<style scoped lang="scss">
.lijst {
	height: 100%;
	overflow-y: auto;
	padding: 4px 16px 32px;
	color: var(--mp-inkt);
	background: var(--mp-papier);
	container: agendalijst / inline-size;

	&__leeg {
		padding: 48px 0;
		text-align: center;
		color: var(--color-text-maxcontrast);
	}

	&__dag {
		display: flex;
		gap: 12px;
		padding: 12px 0;
		border-bottom: 1px solid var(--mp-lijn);
	}

	&__datum {
		all: unset;
		cursor: pointer;
		flex: none;
		width: 150px;
		display: flex;
		align-items: center;
		gap: 10px;
		align-self: flex-start;
		border-radius: var(--border-radius-large);

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__nummer {
		width: 36px;
		height: 36px;
		line-height: 36px;
		text-align: center;
		border-radius: 50%;
		font-size: 18px;
		font-weight: 600;
	}

	&__datum:hover &__nummer {
		background: var(--color-background-hover);
	}

	&__dag--vandaag &__nummer {
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
	}

	&__naam {
		font-size: 12px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-maxcontrast);
	}

	&__items {
		flex: 1 1 0;
		min-width: 0;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	&__item {
		all: unset;
		box-sizing: border-box;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 52px;
		padding: 9px 10px;
		border-radius: var(--mp-hoek);

		&:hover {
			background: var(--mp-zij);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}

		&.is-voorbij {
			color: var(--mp-neven);
		}

		&.is-afgewezen .lijst__titel {
			text-decoration: line-through;
		}
	}

	&__stip {
		flex: none;
		width: 4px;
		align-self: stretch;
		border-radius: 4px;
	}

	&__tijd {
		flex: none;
		width: 110px;
		font-variant-numeric: tabular-nums;
		font-size: 13px;
	}

	&__details {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		line-height: 1.45;
	}

	&__titel {
		font-weight: 600;
	}

	&__plek {
		color: var(--mp-neven);
		font-size: 13px;
	}
}

@media (max-width: 700px) {
	.lijst { padding: 4px 12px 86px; }
}

.lijst--onder-maand {
	height: auto;
	overflow: visible;
	padding: 0 12px 78px;

	.lijst__dag { padding: 2px 0 0; border: 0; }
	.lijst__leeg { padding: 20px 0; }
	.lijst__item { border-bottom: 1px solid var(--mp-lijn); border-radius: 0; }
}

@container agendalijst (width < 620px) {
	.lijst__dag {
		flex-direction: column;
		gap: 4px;
	}
	.lijst__datum { width: auto; }
	.lijst__item { gap: 10px; align-items: flex-start; margin-block: 2px; padding-inline: 5px; }
	.lijst__tijd { width: 98px; }
}

@container agendalijst (width < 340px) {
	.lijst__item { display: grid; grid-template-columns: 4px minmax(0, 1fr); gap: 2px 10px; }
	.lijst__stip { grid-row: 1 / 3; }
	.lijst__tijd { width: auto; font-size: 12px; color: var(--mp-neven); }
}
</style>
