<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Maandweergave: weken onder elkaar, afspraken als balken en regels. -->
<template>
	<div class="maand">
		<div v-if="!smal" class="maand__kop">
			<div class="maand__wk" />
			<div v-for="naam in WEEKDAGEN_KORT" :key="naam" class="maand__dagnaam">
				{{ naam }}
			</div>
		</div>
		<div ref="vlak" class="maand__weken">
			<CompacteMaand
				v-if="smal"
				:eerste="eerste"
				:aantalWeken="aantalWeken"
				:cursor="cursor"
				:nu="nu"
				:voorkomens="voorkomens"
				:laadTekst="laadTekst"
				@kies="$emit('kies', $event)"
				@dag="$emit('dag', $event)"
				@open="(v, vak) => $emit('open', v, vak)"
				@bewerk="(v, vak) => $emit('bewerk', v, vak)" />
			<div v-for="(week, w) in smal ? [] : weken" :key="week.dagen[0].getTime()" class="maand__week">
				<div class="maand__wk" :title="t('Week {week}', { week: week.nummer })">
					{{ week.nummer }}
				</div>
				<div class="maand__dagen" @pointerdown="startKies(w, $event)">
					<div
						v-for="(dag, d) in week.dagen"
						:key="d"
						class="maand__dag"
						:class="{
							'maand__dag--buiten': dag.getUTCMonth() !== maand,
							'maand__dag--vandaag': zelfdeDag(dag, nu),
							'maand__dag--weekend': d >= 5,
							'maand__dag--kies': keuze && w * 7 + d >= keuze.van && w * 7 + d < keuze.tot,
						}">
						<button
							type="button"
							class="maand__nummer"
							:aria-current="zelfdeDag(dag, nu) ? 'date' : null"
							:aria-description="dagLang(dag)"
							:title="t('Naar {dag}', { dag: dagLang(dag) })"
							@pointerdown.stop
							@click="$emit('dag', dag)">
							{{ dag.getUTCDate() }}<span v-if="dag.getUTCDate() === 1" class="maand__kort">{{ ' ' + maandKort(dag) }}</span>
						</button>
						<button
							v-if="week.meer[d]"
							type="button"
							class="maand__meer"
							:style="{ top: kop + (passen - 1) * stap + 'px' }"
							@pointerdown.stop
							@click="$emit('dag', dag)">
							+{{ week.meer[d] }} {{ t('meer') }}
						</button>
					</div>
					<div
						v-for="item in week.zichtbaar"
						:key="item.v.sleutel"
						class="item"
						:class="[item.balk ? 'item--balk' : 'item--regel', {
							'is-voorbij': item.v.wandEind.getTime() <= nu.getTime(),
							'is-afgewezen': item.v.mijnStatus === 'DECLINED',
							'is-open': item.v.mijnStatus === 'NEEDS-ACTION' || item.v.mijnStatus === 'TENTATIVE',
							'item--sleep': sleep && sleep.bewogen && sleep.v === item.v,
						}]"
						:style="{
							top: kop + item.rij * stap + 'px',
							height: stap - 3 + 'px',
							left: `calc(${item.van / 7 * 100}% + 3px)`,
							width: `calc(${(item.tot - item.van) / 7 * 100}% - 7px)`,
							'--kleur': item.v.kleurHex,
							'--tekst': item.v.tekstKleur,
						}"
						role="button"
						tabindex="0"
						:title="item.v.titel"
						:aria-description="dagLang(item.v.wandStart)"
						@pointerdown.stop="startItem(item.v, w, $event)"
						@dblclick.stop="$emit('bewerk', item.v, $event.currentTarget.getBoundingClientRect())"
						@keydown.enter.prevent="$emit('bewerk', item.v, $event.currentTarget.getBoundingClientRect())"
						@keydown.space.prevent="$emit('open', item.v, $event.currentTarget.getBoundingClientRect())">
						<span v-if="!item.balk" class="item__stip" />
						<span v-if="!item.v.heleDag" class="item__tijd">{{ tijd(item.v.wandStart) }}</span>
						<span class="item__titel">{{ item.v.titel || t('(Geen titel)') }}</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CompacteMaand from './CompacteMaand.vue'
import { t } from '../../services/l10n.js'
import {
	beginVanDag,
	DAG_MS,
	dagLang,
	maandKort,
	tijd,
	WEEKDAGEN_KORT,
	weekNummer,
	zelfdeDag,
} from '../services/datum.js'
import { verdeelRijen } from '../services/indeling.js'

const props = defineProps({
	/** Eerste dag van het raster (een maandag) */
	eerste: { type: Date, required: true },
	cursor: { type: Date, required: true },
	laadTekst: { type: String, default: '' },
	aantalWeken: { type: Number, required: true },
	/** Maandnummer (0-11) van de getoonde maand */
	maand: { type: Number, required: true },
	voorkomens: { type: Array, required: true },
	nu: { type: Date, required: true },
})
const emit = defineEmits(['maak', 'open', 'bewerk', 'verplaats', 'dag', 'kies'])

/** Een telefoon toont de afsprakenlijst direct onder de kalender. */
const SMAL = 600
const smal = ref(false)

const vlak = ref(null)
const hoogte = ref(600)
const sleep = ref(null)
const keuze = ref(null)

const compact = computed(() => hoogte.value / props.aantalWeken < 104)
const kop = computed(() => compact.value ? 27 : 36)
const stap = computed(() => compact.value ? 22 : 27)
const passen = computed(() => Math.max(1, Math.floor((hoogte.value / props.aantalWeken - kop.value - 2) / stap.value)))

const weken = computed(() => {
	const uit = []
	for (let w = 0; w < props.aantalWeken; w++) {
		const w0 = props.eerste.getTime() + w * 7 * DAG_MS
		const dagen = Array.from({ length: 7 }, (_, d) => new Date(w0 + d * DAG_MS))
		const items = props.voorkomens
			.filter((v) => v.wandStart.getTime() < w0 + 7 * DAG_MS && laatsteMs(v) >= w0)
			.map((v) => {
				const van = Math.max(0, Math.floor((v.wandStart.getTime() - w0) / DAG_MS))
				const tot = Math.min(7, Math.floor((laatsteMs(v) - w0) / DAG_MS) + 1)
				return { v, van, tot, balk: v.heleDag || tot - van > 1 || v.wandEind - v.wandStart >= DAG_MS }
			})
			// hele dag en meerdaags bovenaan, daarna op tijd
			.sort((a, b) => (b.balk - a.balk) || a.v.wandStart - b.v.wandStart)
		const ingedeeld = verdeelRijen(items).map(({ balk, rij }) => ({ ...balk, rij }))
		const max = passen.value
		const vol = dagen.map((_, d) => ingedeeld.some((i) => i.van <= d && i.tot > d && i.rij >= max))
		const zichtbaar = ingedeeld.filter((i) => i.rij < max - 1
			|| (i.rij === max - 1 && !vol.slice(i.van, i.tot).some(Boolean)))
		const meer = dagen.map((_, d) => ingedeeld.filter((i) => i.van <= d && i.tot > d && !zichtbaar.includes(i)).length)
		uit.push({ dagen, nummer: weekNummer(dagen[0]), zichtbaar, meer })
	}
	return uit
})

/**
 * @param {object} v voorkomen
 * @return {number} laatste moment (ms) dat nog bij de afspraak hoort
 */
function laatsteMs(v) {
	return Math.max(v.wandStart.getTime(), v.wandEind.getTime() - 1)
}

/**
 * @param {PointerEvent} e muisgebeurtenis
 * @return {{index: number, rect: DOMRect}} dagindex in het hele raster
 */
function dagPunt(e) {
	const rect = vlak.value.getBoundingClientRect()
	// de weeknummerkolom is 28px breed
	const links = rect.left + 28
	const kol = Math.max(0, Math.min(6, Math.floor((e.clientX - links) / ((rect.width - 28) / 7))))
	const rij = Math.max(0, Math.min(props.aantalWeken - 1, Math.floor((e.clientY - rect.top) / (rect.height / props.aantalWeken))))
	return { index: rij * 7 + kol, rect }
}

/**
 * @param {number} index dagindex in het raster
 * @return {object} rechthoek van die dagcel op het scherm
 */
function celRect(index) {
	const rect = vlak.value.getBoundingClientRect()
	const b = (rect.width - 28) / 7
	const h = rect.height / props.aantalWeken
	const left = rect.left + 28 + (index % 7) * b
	const top = rect.top + Math.floor(index / 7) * h
	return { left, right: left + b, top, bottom: top + h }
}

/**
 * @param {PointerEvent} e begin van het slepen
 * @param {object} gegevens beginwaarden
 * @param {(...args: unknown[]) => unknown} beweeg bij beweging
 * @param {(...args: unknown[]) => unknown} klaar bij loslaten
 */
function volg(e, gegevens, beweeg, klaar) {
	sleep.value = { x: e.clientX, y: e.clientY, bewogen: false, ...gegevens }
	const opBeweeg = (ev) => {
		const s = sleep.value
		if (!s || (!s.bewogen && Math.hypot(ev.clientX - s.x, ev.clientY - s.y) < 5)) {
			return
		}
		s.bewogen = true
		beweeg(ev)
	}
	const luisteraars = {}
	const stop = () => {
		window.removeEventListener('pointermove', opBeweeg)
		window.removeEventListener('pointerup', luisteraars.los)
		window.removeEventListener('pointercancel', stop)
		sleep.value = null
		keuze.value = null
	}
	const opLos = (ev) => {
		const s = sleep.value
		stop()
		if (s) {
			klaar(ev, s)
		}
	}
	luisteraars.los = opLos
	window.addEventListener('pointermove', opBeweeg)
	window.addEventListener('pointerup', opLos)
	window.addEventListener('pointercancel', stop)
}

/**
 * Klik of sleep over lege dagen: nieuwe hele-dag-afspraak.
 *
 * @param {number} w weekindex
 * @param {PointerEvent} e muisgebeurtenis
 */
function startKies(w, e) {
	if (e.button !== 0) {
		return
	}
	e.preventDefault()
	const p = dagPunt(e)
	keuze.value = { van: p.index, tot: p.index + 1 }
	volg(e, { v: null }, (ev) => {
		const q = dagPunt(ev)
		keuze.value = { van: Math.min(p.index, q.index), tot: Math.max(p.index, q.index) + 1 }
	}, (ev, s) => {
		const q = dagPunt(ev)
		const van = Math.min(p.index, q.index)
		const tot = Math.max(p.index, q.index) + 1
		// Smalle maand (telefoon): een tik op een dag opent die dag, in plaats van een nieuwe afspraak (GE7)
		if (!s.bewogen && q.rect.width <= SMAL) {
			emit('dag', new Date(props.eerste.getTime() + q.index * DAG_MS))
			return
		}
		emit('maak', {
			start: new Date(props.eerste.getTime() + van * DAG_MS),
			eind: new Date(props.eerste.getTime() + tot * DAG_MS),
			heleDag: true,
			anker: celRect(q.index),
		})
	})
}

/**
 * Klik of sleep op een afspraak: openen of naar een andere dag verplaatsen.
 *
 * @param {object} v voorkomen
 * @param {number} w weekindex
 * @param {PointerEvent} e muisgebeurtenis
 */
function startItem(v, w, e) {
	if (e.button !== 0) {
		return
	}
	const el = e.currentTarget
	const p = dagPunt(e)
	const lengte = Math.max(1, Math.round((beginVanDag(new Date(laatsteMs(v))).getTime() - beginVanDag(v.wandStart).getTime()) / DAG_MS) + 1)
	volg(e, { v, delta: 0 }, (ev) => {
		if (!v.bewerkbaar) {
			sleep.value.bewogen = false
			return
		}
		const q = dagPunt(ev)
		sleep.value.delta = q.index - p.index
		const van = Math.round((beginVanDag(v.wandStart).getTime() - props.eerste.getTime()) / DAG_MS) + sleep.value.delta
		keuze.value = { van, tot: van + lengte }
	}, (ev, s) => {
		if (!s.bewogen) {
			emit('open', v, el.getBoundingClientRect())
		} else if (s.delta) {
			emit('verplaats', v, new Date(v.wandStart.getTime() + s.delta * DAG_MS), new Date(v.wandEind.getTime() + s.delta * DAG_MS))
		}
	})
}

let waarnemer = null
onMounted(() => {
	waarnemer = new ResizeObserver(([e]) => {
		hoogte.value = e.contentRect.height
		if (e.contentRect.width > 0) {
			smal.value = e.contentRect.width <= SMAL
		}
	})
	waarnemer.observe(vlak.value)
})
onBeforeUnmount(() => waarnemer?.disconnect())
</script>

<style scoped lang="scss">
.maand {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	user-select: none;

	&__kop {
		display: flex;
		flex: none;
	}

	&__wk {
		flex: none;
		width: 28px;
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		background: var(--mp-zij);
		color: var(--color-text-maxcontrast);
		text-align: center;
		padding-top: 8px;
	}

	&__dagnaam {
		flex: 1 1 0;
		text-align: center;
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 600;
		color: var(--mp-neven);
		padding: 12px 0 8px;
		border-inline-start: 1px solid transparent;
	}

	&__weken {
		/* GE7: smalle maand (telefoon) toont per afspraak alleen een stip */
		container-type: inline-size;
		flex: 1 1 auto;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	&__week {
		flex: 1 1 0;
		min-height: 0;
		display: flex;
		border-top: 1px solid var(--mp-lijn);
	}

	&__dagen {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		overflow: hidden;
	}

	&__dag {
		flex: 1 1 0;
		min-width: 0;
		position: relative;
		border-inline-start: 1px solid var(--mp-lijn);
		text-align: start;
		cursor: cell;

		&--weekend { background: var(--mp-zij); }
		&--vandaag { background: var(--mp-grond); }
		&:hover { background: var(--mp-grond); }

		&--buiten {
			background: var(--color-background-hover);

			.maand__nummer {
				color: var(--color-text-maxcontrast);
			}
		}

		&--kies, &--kies:hover {
			background: var(--color-primary-element-light);
		}
	}

	&__nummer {
		all: unset;
		cursor: pointer;
		display: inline-block;
		min-width: 22px;
		height: 22px;
		line-height: 22px;
		margin: 4px 0 0 6px;
		padding: 0 4px;
		box-sizing: border-box;
		border-radius: 11px;
		font-size: 13px;
		font-weight: 600;
		color: var(--mp-inkt);
		text-align: center;

		&:hover {
			background: var(--color-background-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__dag--vandaag &__nummer {
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
		font-weight: bold;
	}

	&__meer {
		all: unset;
		position: absolute;
		inset-inline: 3px;
		height: 20px;
		line-height: 20px;
		box-sizing: border-box;
		padding: 0 6px;
		font-size: 12px;
		font-weight: 600;
		text-align: start;
		border-radius: 4px;
		cursor: pointer;
		color: var(--color-text-maxcontrast);

		&:hover {
			background: var(--color-background-dark);
		}
	}
}

.item {
	position: absolute;
	height: 20px;
	line-height: 20px;
	box-sizing: border-box;
	padding: 0 6px;
	border-radius: 4px;
	font-size: 12px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	cursor: pointer;
	display: flex;
	align-items: center;
	gap: 5px;

	&--balk {
		background: var(--kleur);
		color: var(--tekst);
		font-weight: 600;

		&.is-open {
			background: var(--color-main-background);
			color: var(--color-main-text);
			border: 1.5px dashed var(--kleur);
		}
	}

	&--regel {
		border-inline-start: 3px solid var(--kleur);
		background: color-mix(in srgb, var(--kleur) 14%, var(--mp-papier));
		color: var(--mp-inkt);
		.item__stip { display: none; }
		&.is-open { border-inline-start-style: dashed; }
		&:hover { background: color-mix(in srgb, var(--kleur) 25%, var(--mp-papier)); }
	}

	&--balk:hover {
		filter: brightness(0.94);
	}

	&:focus-visible {
		outline: 2px solid var(--color-main-text);
	}

	&__stip {
		flex: none;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--kleur);
	}

	&--regel.is-open &__stip {
		background: transparent;
		box-shadow: inset 0 0 0 1.5px var(--kleur);
	}

	&__tijd {
		flex: none;
		font-variant-numeric: tabular-nums;
		opacity: 0.85;
	}

	&__titel {
		overflow: hidden;
		text-overflow: ellipsis;
		font-weight: 600;
	}

	&.is-voorbij {
		opacity: .82;
	}

	&.is-afgewezen &__titel {
		text-decoration: line-through;
	}

	&--sleep {
		opacity: 0.35;
	}
}

/* GE7: in een smalle maand past geen tijd of titel; alleen een gekleurde stip per afspraak */
@container (max-width: 500px) {
	.maand__dag { text-align: center; }
	.maand__kort { display: none; }
	.maand__nummer { margin-inline-start: 0; font-size: 12px; }
	.item--regel {
		justify-content: center;
		padding: 0;
		background: transparent;
		border: 0;
		.item__stip { display: block; }

		.item__tijd,
		.item__titel {
			display: none;
		}
	}

	.item--balk .item__tijd {
		display: none;
	}
}
</style>
