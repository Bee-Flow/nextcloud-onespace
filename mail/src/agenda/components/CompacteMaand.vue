<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<div ref="vlak" class="cm">
		<div class="cm__raster" role="group" :aria-label="t('Een dag kiezen')">
			<span v-for="naam in WEEKDAGEN_KORT" :key="naam" class="cm__naam">{{ naam }}</span>
			<button
				v-for="d in dagen"
				:key="+d.datum"
				class="cm__dag"
				:class="{ 'cm__dag--buiten': d.buiten }"
				type="button"
				:data-maanddag="isoDatum(d.datum)"
				:aria-label="d.label"
				:aria-pressed="d.gekozen"
				:aria-current="zelfdeDag(d.datum, nu) ? 'date' : null"
				:tabindex="d.gekozen ? 0 : -1"
				@keydown="stap($event, d.datum)"
				@click="d.gekozen ? $emit('dag', d.datum) : $emit('kies', d.datum)">
				<span class="cm__getal">{{ d.datum.getUTCDate() }}</span>
				<span class="cm__stippen" aria-hidden="true">
					<span v-for="v in d.stippen" :key="v.sleutel" :style="{ background: v.kleurHex }" />
				</span>
			</button>
		</div>
		<button
			type="button"
			class="cm__dagkop"
			data-agenda="open-dag"
			@click="$emit('dag', cursor)">
			<span aria-live="polite">{{ dagLang(cursor) }}</span>
			<span class="cm__open">{{ t('Dag bekijken') }} <IconRechts :size="17" /></span>
		</button>
		<Lijst
			:key="+cursor"
			onderMaand
			:nu="nu"
			:van="cursor"
			:tot="plusDagen(cursor, 1)"
			:voorkomens="perDag.get(+cursor) || []"
			:leegTekst="laadTekst || t('Geen afspraken op deze dag')"
			@open="(v, vak) => $emit('open', v, vak)"
			@bewerk="(v, vak) => $emit('bewerk', v, vak)" />
	</div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import IconRechts from 'vue-material-design-icons/ChevronRight.vue'
import Lijst from './Lijst.vue'
import { n, t } from '../../services/l10n.js'
import { dagGroepen } from '../services/dagplan.js'
import { dagLang, isoDatum, plusDagen, WEEKDAGEN_KORT, zelfdeDag } from '../services/datum.js'

const props = defineProps({
	eerste: { type: Date, required: true },
	aantalWeken: { type: Number, required: true },
	cursor: { type: Date, required: true },
	nu: { type: Date, required: true },
	voorkomens: { type: Array, required: true },
	laadTekst: { type: String, default: '' },
})
const emit = defineEmits(['kies', 'dag', 'open', 'bewerk'])
const vlak = ref(null)
const perDag = computed(() => dagGroepen(props.voorkomens, props.eerste, plusDagen(props.eerste, props.aantalWeken * 7)))
const dagen = computed(() => Array.from({ length: props.aantalWeken * 7 }, (_, i) => {
	const datum = plusDagen(props.eerste, i)
	const items = perDag.value.get(+datum) || []
	return {
		datum,
		buiten: datum.getUTCMonth() !== props.cursor.getUTCMonth(),
		gekozen: zelfdeDag(datum, props.cursor),
		stippen: items.slice(0, 3),
		label: dagLang(datum) + (items.length ? ', ' + n('%n afspraak', '%n afspraken', items.length) : ''),
	}
}))
watch(() => +props.eerste, () => {
	if (vlak.value) {
		vlak.value.scrollTop = 0
	}
})

/**
 * Pijlen gaan naar een buurdag of een andere week, ook over een maandgrens.
 *
 * @param {KeyboardEvent} event toets
 * @param {Date} dag huidige keuze
 */
function stap(event, dag) {
	const verschil = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 7, ArrowUp: -7 }[event.key]
	if (!verschil || event.altKey || event.ctrlKey || event.metaKey) {
		return
	}
	event.preventDefault()
	event.stopPropagation()
	emit('kies', plusDagen(dag, verschil))
	nextTick(() => vlak.value?.querySelector('[aria-pressed="true"]')?.focus())
}
</script>

<style scoped lang="scss">
.cm {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	overscroll-behavior: contain;
	color: var(--mp-inkt);
	background: var(--mp-papier);
	font-variant-numeric: tabular-nums;

	&__raster {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		padding: 6px 6px 12px;
	}

	&__naam {
		text-align: center;
		text-transform: uppercase;
		font-size: 11px;
		font-weight: 700;
		color: var(--mp-neven);
		letter-spacing: .06em;
		line-height: 26px;
	}

	button.cm__dag {
		display: grid;
		place-items: center;
		grid-template-rows: 1fr 9px;
		height: clamp(42px, 6.2dvh, 58px);
		padding: 1px 0 3px;
		border-radius: var(--mp-hoek);
		font-weight: 600;
		font-size: 14px;
	}

	&__getal {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
	}

	&__dag--buiten .cm__getal { color: var(--mp-neven); font-weight: 400; }
	&__dag[aria-current] .cm__getal { box-shadow: inset 0 0 0 1.5px var(--mp-accent); }
	&__dag[aria-pressed=true] .cm__getal {
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
		font-weight: 700;
	}

	&__stippen {
		display: flex;
		justify-content: center;
		gap: 3px;
		span {
			width: 5px;
			height: 5px;
			border-radius: 50%;
		}
	}

	button.cm__dagkop,
	button.cm__dag {
		margin: 0;
		border: 0;
		min-width: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
		&:hover { background: var(--mp-zij); }
		&:focus-visible { outline: 2px solid var(--mp-accent); outline-offset: -2px; }
	}

	button.cm__dagkop {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 4px;
		padding: 8px 14px;
		width: 100%;
		min-height: 46px;
		border-block: 1px solid var(--mp-lijn);
		border-radius: 0;
		background: var(--mp-zij);
		font-size: 15px;
		font-weight: 700;
		text-align: start;
		> span:first-child::first-letter { text-transform: uppercase; }
	}

	&__open {
		flex: none;
		display: inline-flex;
		align-items: center;
		font-size: 12px;
		color: var(--mp-accent);
	}
}
</style>
