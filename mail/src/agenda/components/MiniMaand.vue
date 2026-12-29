<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Kleine maandkalender in de linkerkolom. -->
<template>
	<div class="mini">
		<div class="mini__kop">
			<span class="mini__titel">{{ maandJaar(getoond) }}</span>
			<button
				type="button"
				class="mini__knop"
				:aria-label="t('Vorige maand')"
				@click="getoond = plusMaanden(getoond, -1)">
				<IconLinks :size="18" />
			</button>
			<button
				type="button"
				class="mini__knop"
				:aria-label="t('Volgende maand')"
				@click="getoond = plusMaanden(getoond, 1)">
				<IconRechts :size="18" />
			</button>
		</div>
		<div class="mini__raster">
			<span v-for="(naam, i) in DAGLETTERS" :key="i" class="mini__dagnaam">{{ naam }}</span>
			<button
				v-for="dag in dagen"
				:key="dag.getTime()"
				type="button"
				class="mini__dag"
				:class="{
					'mini__dag--buiten': dag.getUTCMonth() !== getoond.getUTCMonth(),
					'mini__dag--vandaag': zelfdeDag(dag, nu),
					'mini__dag--gekozen': dag >= gekozenVan && dag < gekozenTot,
					'mini__dag--bezet': metAfspraken.has(+dag),
				}"
				:aria-label="dagLang(dag)"
				:aria-current="zelfdeDag(dag, nu) ? 'date' : null"
				:aria-pressed="zelfdeDag(dag, cursor)"
				@click="$emit('kies', dag)">
				{{ dag.getUTCDate() }}
			</button>
		</div>
	</div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import IconLinks from 'vue-material-design-icons/ChevronLeft.vue'
import IconRechts from 'vue-material-design-icons/ChevronRight.vue'
import { t } from '../../services/l10n.js'
import {
	beginVanDag,
	beginVanMaand,
	beginVanWeek,
	dagLang,
	maandJaar,
	plusDagen,
	plusMaanden,
	WEEKDAGEN_KORT,
	zelfdeDag,
} from '../services/datum.js'

const props = defineProps({
	cursor: { type: Date, required: true },
	nu: { type: Date, required: true },
	gekozenVan: { type: Date, required: true },
	gekozenTot: { type: Date, required: true },
	voorkomens: { type: Array, default: () => [] },
})
defineEmits(['kies'])

const DAGLETTERS = WEEKDAGEN_KORT.map((naam) => naam[0].toUpperCase())
const getoond = ref(beginVanMaand(props.cursor))
watch(() => props.cursor, (c) => {
	getoond.value = beginVanMaand(c)
})

const dagen = computed(() => {
	const eerste = beginVanWeek(getoond.value)
	return Array.from({ length: 42 }, (_, i) => plusDagen(eerste, i))
})

const metAfspraken = computed(() => {
	const bezet = new Set()
	const eerste = +dagen.value[0]
	const einde = +plusDagen(dagen.value.at(-1), 1)
	for (const v of props.voorkomens) {
		if (v.mijnStatus === 'DECLINED') {
			continue
		}
		const begin = Math.max(eerste, +beginVanDag(v.wandStart))
		const tot = Math.min(einde, Math.max(+v.wandStart + 1, +v.wandEind))
		for (let dag = new Date(begin); dag < tot; dag = plusDagen(dag, 1)) {
			bezet.add(+dag)
		}
	}
	return bezet
})

</script>

<style scoped lang="scss">
.mini {
	padding: 6px 10px 12px;
	background: var(--mp-papier);
	border: 1px solid var(--mp-lijn);
	border-radius: 12px;
	margin: 0 4px;

	&__kop {
		display: flex;
		align-items: center;
		margin-bottom: 8px;
	}

	&__titel {
		flex: 1;
		font-weight: 700;
		&::first-letter { text-transform: uppercase; }
		padding-inline-start: 6px;
	}

	&__knop {
		all: unset;
		cursor: pointer;
		width: 28px;
		height: 28px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;

		&:hover {
			background: var(--color-background-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__raster {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		justify-items: center;
	}

	&__dagnaam {
		font-size: 11px;
		font-weight: 600;
		color: var(--mp-neven);
		line-height: 24px;
	}

	&__dag {
		all: unset;
		position: relative;
		cursor: pointer;
		width: 29px;
		height: 29px;
		line-height: 29px;
		margin: 1px 0;
		text-align: center;
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		border-radius: 50%;
		color: var(--mp-inkt);

		&--bezet::after {
			content: '';
			position: absolute;
			inset-inline-start: calc(50% - 1.5px);
			bottom: 3px;
			width: 3px;
			height: 3px;
			border-radius: 50%;
			background: currentColor;
		}

		&:hover {
			background: var(--color-background-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}

		&--buiten {
			color: var(--color-text-maxcontrast);
		}

		&--gekozen {
			background: var(--mp-keuze);
			color: var(--mp-accent);
			font-weight: 700;
		}

		&--vandaag,
		&--vandaag:hover {
			background: var(--color-primary-element);
			color: var(--color-primary-element-text);
			font-weight: bold;
		}
	}
}
</style>
