<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Dag- en weekweergave: tijdraster met hele-dag-balk, nu-lijn en sleepgedrag. -->
<template>
	<div class="raster" :style="{ '--dagen': dagen.length, '--schuifbalk': schuifbalk + 'px' }">
		<div class="raster__kop">
			<div class="raster__hoek" :title="t('Week {week}', { week: week })">
				{{ t('wk') }} {{ week }}
			</div>
			<div
				v-for="dag in dagen"
				:key="dag.getTime()"
				class="raster__dagkop"
				:class="{ 'raster__dagkop--vandaag': zelfdeDag(dag, nu), 'raster__dagkop--weekend': weekdagIndex(dag) >= 5 }">
				<button
					type="button"
					class="raster__dagknop"
					:title="t('Naar {dag}', { dag: dagLang(dag) })"
					@click="$emit('dag', dag)">
					<span class="raster__dagnaam">{{ WEEKDAGEN_KORT[weekdagIndex(dag)] }}</span>
					<span class="raster__dagnummer">{{ dag.getUTCDate() }}</span>
				</button>
			</div>
		</div>

		<div class="raster__heledag">
			<div class="raster__hoek raster__hoek--klein">
				{{ t('hele dag') }}
			</div>
			<div
				ref="heledagEl"
				class="raster__heledagvlak"
				:style="{ height: Math.max(1, balkRijen) * 24 + 6 + 'px' }"
				@pointerdown="startDagen">
				<div
					v-for="(dag, i) in dagen"
					:key="i"
					class="raster__heledagcel"
					:class="{ 'raster__heledagcel--kies': dagKeuze && i >= dagKeuze.van && i < dagKeuze.tot }" />
				<div
					v-for="b in balken"
					:key="b.v.sleutel"
					:data-sleutel="b.v.sleutel"
					class="balk"
					:class="klassen(b.v, b)"
					:style="balkStijl(b)"
					role="button"
					tabindex="0"
					:title="b.v.titel"
					@pointerdown.stop="startBalk(b.v, $event)"
					@dblclick.stop="$emit('bewerk', b.v, $event.currentTarget.getBoundingClientRect())"
					@keydown.enter.prevent="$emit('bewerk', b.v, $event.currentTarget.getBoundingClientRect())"
					@keydown.space.prevent="$emit('open', b.v, $event.currentTarget.getBoundingClientRect())">
					<span v-if="!b.v.heleDag" class="balk__tijd">{{ tijd(b.v.wandStart) }}</span>
					{{ b.v.titel || t('(Geen titel)') }}
				</div>
			</div>
		</div>

		<div ref="scrollEl" class="raster__scroll">
			<div class="raster__lichaam" :style="{ height: 24 * UUR + 'px' }">
				<div class="raster__uren" aria-hidden="true">
					<div
						v-for="u in 23"
						:key="u"
						class="raster__uur"
						:style="{ top: u * UUR + 'px' }">
						{{ String(u).padStart(2, '0') }}:00
					</div>
				</div>
				<div ref="kolommenEl" class="raster__kolommen">
					<div
						v-for="(dag, i) in dagen"
						:key="dag.getTime()"
						class="kolom"
						:class="{ 'kolom--vandaag': zelfdeDag(dag, nu), 'kolom--weekend': weekdagIndex(dag) >= 5 }"
						:data-dag="isoDatum(dag)"
						@pointerdown="startMaak(i, $event)">
						<div
							v-if="weekdagIndex(dag) < 5"
							class="kolom__werkuren"
							:style="{ top: 9 * UUR + 'px', height: 8 * UUR + 'px' }" />
						<div class="kolom__lijnen" />
						<div
							v-for="b in blokken[i]"
							:key="b.v.sleutel + b.van"
							:data-sleutel="b.v.sleutel"
							class="afspraak"
							:class="[klassen(b.v), { 'afspraak--kort': b.tot - b.van < 40, 'afspraak--sleep': sleep && sleep.bewogen && sleep.v === b.v }]"
							:style="blokStijl(b)"
							role="button"
							tabindex="0"
							:title="b.v.titel + ' · ' + tijd(b.v.wandStart) + ' – ' + tijd(b.v.wandEind)"
							@pointerdown.stop="startVerplaats(b.v, $event)"
							@dblclick.stop="$emit('bewerk', b.v, $event.currentTarget.getBoundingClientRect())"
							@keydown.enter.prevent="$emit('bewerk', b.v, $event.currentTarget.getBoundingClientRect())"
							@keydown.space.prevent="$emit('open', b.v, $event.currentTarget.getBoundingClientRect())">
							<div class="afspraak__titel">
								{{ (b.v.titel || t('(Geen titel)')) + (b.tot - b.van < 40 ? ', ' + tijd(b.v.wandStart) : '') }}
							</div>
							<div v-if="b.tot - b.van >= 40" class="afspraak__tijd">
								{{ tijd(b.v.wandStart) }} – {{ tijd(b.v.wandEind) }}
							</div>
							<div v-if="b.tot - b.van >= 75 && b.v.locatie" class="afspraak__plek">
								{{ b.v.locatie }}
							</div>
							<div
								v-if="b.v.bewerkbaar && b.laatste"
								class="afspraak__rek"
								@pointerdown.stop="startRek(b.v, $event)" />
						</div>
						<div
							v-for="(s, si) in spookBlokken[i]"
							:key="'s' + si"
							class="afspraak afspraak--spook"
							:style="{ top: s.van / 60 * UUR + 'px', height: Math.max(16, (s.tot - s.van) / 60 * UUR) + 'px', left: 0, width: 'calc(100% - 10px)' }">
							<div class="afspraak__titel">
								{{ s.titel }}
							</div>
							<div class="afspraak__tijd">
								{{ s.tekst }}
							</div>
						</div>
						<div
							v-if="zelfdeDag(dag, nu)"
							class="kolom__nu"
							:style="{ top: (nu.getUTCHours() * 60 + nu.getUTCMinutes()) / 60 * UUR + 'px' }" />
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { t } from '../../services/l10n.js'
import {
	DAG_MS,
	dagLang,
	isoDatum,
	MINUUT_MS,
	tijd,
	WEEKDAGEN_KORT,
	weekdagIndex,
	weekNummer,
	zelfdeDag,
} from '../services/datum.js'
import { verdeelKolommen, verdeelRijen } from '../services/indeling.js'

const props = defineProps({
	/** Opeenvolgende dagen (wand-datums, 00:00) */
	dagen: { type: Array, required: true },
	voorkomens: { type: Array, required: true },
	nu: { type: Date, required: true },
	/** Concept dat in het snel-aanmaken-kaartje open staat: { start, eind, heleDag, titel } */
	spook: { type: Object, default: null },
})

const emit = defineEmits(['maak', 'open', 'bewerk', 'verplaats', 'dag'])

const UUR = 48

const scrollEl = ref(null)
const kolommenEl = ref(null)
const heledagEl = ref(null)
const schuifbalk = ref(0)
const sleep = ref(null)
const dagKeuze = ref(null)

const begin = computed(() => props.dagen[0].getTime())
const einde = computed(() => begin.value + props.dagen.length * DAG_MS)
const week = computed(() => weekNummer(props.dagen[0]))

const isBalk = (v) => v.heleDag || v.wandEind - v.wandStart >= DAG_MS

/** Hele-dag-afspraken en afspraken van 24 uur of langer, als balken bovenaan. */
const balkIndeling = computed(() => {
	const n = props.dagen.length
	const lijst = props.voorkomens.filter(isBalk).map((v) => {
		const laatste = v.heleDag ? v.wandEind.getTime() - 1 : Math.max(v.wandStart.getTime(), v.wandEind.getTime() - 1)
		return {
			v,
			van: Math.max(0, Math.floor((v.wandStart.getTime() - begin.value) / DAG_MS)),
			tot: Math.min(n, Math.floor((laatste - begin.value) / DAG_MS) + 1),
			loopVoor: v.wandStart.getTime() < begin.value,
			loopNa: laatste >= einde.value,
		}
	}).filter((b) => b.tot > b.van)
	return verdeelRijen(lijst).map(({ balk, rij }) => ({ ...balk, rij }))
})
const balken = computed(() => balkIndeling.value)
const balkRijen = computed(() => balkIndeling.value.reduce((m, b) => Math.max(m, b.rij + 1), 0))

/** Afspraken met een tijd, per dag verdeeld over kolommen. */
const blokken = computed(() => props.dagen.map((dag) => {
	const d0 = dag.getTime()
	const delen = props.voorkomens
		.filter((v) => !isBalk(v) && v.wandStart.getTime() < d0 + DAG_MS
			&& (v.wandEind.getTime() > d0 || (v.wandEind.getTime() === v.wandStart.getTime() && v.wandStart.getTime() >= d0)))
		.map((v) => ({
			v,
			van: Math.max(0, (v.wandStart.getTime() - d0) / MINUUT_MS),
			tot: Math.min(1440, (v.wandEind.getTime() - d0) / MINUUT_MS),
			laatste: v.wandEind.getTime() <= d0 + DAG_MS,
		}))
		// korte afspraken krijgen voor de indeling minstens de hoogte van één regel
		.map((b) => ({ ...b, totIndeling: Math.max(b.tot, b.van + 22) }))
	return verdeelKolommen(delen.map((b) => ({ ...b, tot: b.totIndeling, echtTot: b.tot })))
		.map(({ blok, kolom, kolommen, breedte }) => ({ ...blok, tot: blok.echtTot, kolom, kolommen, breedte }))
}))

/**
 * @param {object} b blok met kolomindeling
 * @return {object} CSS
 */
function blokStijl(b) {
	return {
		top: b.van / 60 * UUR + 'px',
		height: Math.max(18, (b.tot - b.van) / 60 * UUR - 1) + 'px',
		left: `calc((100% - 10px) * ${b.kolom / b.kolommen})`,
		width: `calc((100% - 10px) * ${b.breedte / b.kolommen} - 2px)`,
		'--kleur': b.v.kleurHex,
		'--tekst': b.v.tekstKleur,
	}
}

/**
 * @param {object} b balk
 * @return {object} CSS
 */
function balkStijl(b) {
	const n = props.dagen.length
	return {
		top: b.rij * 24 + 2 + 'px',
		left: `calc(${b.van / n * 100}% + 2px)`,
		width: `calc(${(b.tot - b.van) / n * 100}% - 8px)`,
		'--kleur': b.v.kleurHex,
		'--tekst': b.v.tekstKleur,
	}
}

/**
 * @param {object} v voorkomen
 * @param {object} [b] balk
 * @return {object} klassen
 */
function klassen(v, b = null) {
	return {
		'is-voorbij': (v.heleDag ? v.wandEind.getTime() : v.wandEind.getTime()) <= props.nu.getTime(),
		'is-afgewezen': v.mijnStatus === 'DECLINED',
		'is-open': v.mijnStatus === 'NEEDS-ACTION' || v.mijnStatus === 'TENTATIVE',
		'is-vast': !v.bewerkbaar,
		'balk--voor': b?.loopVoor,
		'balk--na': b?.loopNa,
	}
}

/** Het spookblok: tijdens slepen het gesleepte, anders het openstaande concept. */
const spookBlokken = computed(() => {
	let start, eind, titel
	const s = sleep.value
	if (s && s.bewogen && ['maak', 'verplaats', 'rek'].includes(s.soort)) {
		start = s.start
		eind = s.eind
		titel = s.v ? s.v.titel : t('(Geen titel)')
	} else if (s && s.soort === 'maak') {
		return props.dagen.map(() => [])
	} else if (props.spook && !props.spook.heleDag) {
		start = props.spook.start.getTime()
		eind = props.spook.eind.getTime()
		titel = props.spook.titel || t('(Geen titel)')
	} else {
		return props.dagen.map(() => [])
	}
	const tekst = `${tijd(new Date(start))} – ${tijd(new Date(eind))}`
	return props.dagen.map((dag) => {
		const d0 = dag.getTime()
		if (start >= d0 + DAG_MS || eind <= d0) {
			return []
		}
		return [{ van: Math.max(0, (start - d0) / MINUUT_MS), tot: Math.min(1440, (eind - d0) / MINUUT_MS), titel, tekst }]
	})
})

/* ------------------------------ slepen ------------------------------ */

/**
 * @param {PointerEvent} e muisgebeurtenis
 * @return {{dag: number, min: number, abs: number, rect: DOMRect, breedte: number}} positie in het raster
 */
function punt(e) {
	const rect = kolommenEl.value.getBoundingClientRect()
	const n = props.dagen.length
	const breedte = rect.width / n
	const dag = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - rect.left) / breedte)))
	const min = Math.max(0, Math.min(1440, (e.clientY - rect.top) / UUR * 60))
	return { dag, min, abs: dag * 1440 + min, rect, breedte }
}

const afgerond = (min, stap = 15) => Math.round(min / stap) * stap
const naarMs = (abs) => begin.value + abs * MINUUT_MS

/**
 * @param {(...args: unknown[]) => unknown} beweeg bij elke muisbeweging
 * @param {(...args: unknown[]) => unknown} klaar bij loslaten
 */
function volg(beweeg, klaar) {
	const opBeweeg = (e) => {
		const s = sleep.value
		if (!s) {
			return
		}
		if (!s.bewogen && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 5) {
			return
		}
		s.bewogen = true
		beweeg(e)
		// laat het raster meeschuiven aan de randen
		const r = scrollEl.value.getBoundingClientRect()
		if (e.clientY > r.bottom - 30) {
			scrollEl.value.scrollTop += 12
		} else if (e.clientY < r.top + 30) {
			scrollEl.value.scrollTop -= 12
		}
	}
	const luisteraars = {}
	const ruimOp = () => {
		window.removeEventListener('pointermove', opBeweeg)
		window.removeEventListener('pointerup', luisteraars.los)
		window.removeEventListener('pointercancel', luisteraars.annuleer)
		window.removeEventListener('keydown', luisteraars.toets, true)
		sleep.value = null
		dagKeuze.value = null
		document.body.classList.remove('bfa-sleept')
	}
	const opLos = (e) => {
		const s = sleep.value
		ruimOp()
		if (s) {
			klaar(e, s)
		}
	}
	const opAnnuleer = () => ruimOp()
	const opToets = (e) => {
		if (e.key === 'Escape') {
			e.stopPropagation()
			ruimOp()
		}
	}
	luisteraars.los = opLos
	luisteraars.annuleer = opAnnuleer
	luisteraars.toets = opToets
	window.addEventListener('pointermove', opBeweeg)
	window.addEventListener('pointerup', opLos)
	window.addEventListener('pointercancel', opAnnuleer)
	window.addEventListener('keydown', opToets, true)
	document.body.classList.add('bfa-sleept')
}

/**
 * Klik of sleep in een lege dagkolom: nieuwe afspraak.
 *
 * @param {number} i dagindex
 * @param {PointerEvent} e muisgebeurtenis
 */
function startMaak(i, e) {
	if (e.button !== 0) {
		return
	}
	e.preventDefault()
	const p = punt(e)
	const anker = i * 1440 + Math.floor(p.min / 15) * 15
	sleep.value = { soort: 'maak', x: e.clientX, y: e.clientY, bewogen: false, start: 0, eind: 0, v: null }
	volg((ev) => {
		const q = punt(ev)
		const huidig = Math.max(i * 1440, Math.min((i + 1) * 1440, i * 1440 + afgerond(q.min)))
		sleep.value.start = naarMs(Math.min(anker, huidig))
		sleep.value.eind = naarMs(Math.max(anker + 15, huidig))
	}, (ev, s) => {
		if (!ev) {
			return
		}
		let start = s.start
		let eind = s.eind
		if (!s.bewogen) {
			// losse klik: een uur vanaf het aangeklikte halve uur
			const beginMin = Math.min(i * 1440 + 23 * 60, i * 1440 + Math.floor(p.min / 30) * 30)
			start = naarMs(beginMin)
			eind = start + 60 * MINUUT_MS
		}
		const links = p.rect.left + i * p.breedte
		const boven = p.rect.top + ((start - begin.value) / MINUUT_MS - i * 1440) / 60 * UUR
		emit('maak', {
			start: new Date(start),
			eind: new Date(eind),
			heleDag: false,
			anker: { left: links, right: links + p.breedte, top: boven, bottom: boven + (eind - start) / MINUUT_MS / 60 * UUR },
		})
	})
}

/**
 * Klik of sleep op een afspraak: openen of verplaatsen.
 *
 * @param {object} v voorkomen
 * @param {PointerEvent} e muisgebeurtenis
 */
function startVerplaats(v, e) {
	if (e.button !== 0) {
		return
	}
	const el = e.currentTarget
	const p = punt(e)
	const startAbs = (v.wandStart.getTime() - begin.value) / MINUUT_MS
	const duur = v.wandEind.getTime() - v.wandStart.getTime()
	const greep = p.abs - startAbs
	sleep.value = { soort: 'verplaats', x: e.clientX, y: e.clientY, bewogen: false, v, start: v.wandStart.getTime(), eind: v.wandEind.getTime() }
	volg((ev) => {
		if (!v.bewerkbaar) {
			sleep.value.bewogen = false
			return
		}
		const q = punt(ev)
		// dag en tijd volgen de muis, vanaf het punt waar de afspraak is vastgepakt
		const nieuw = naarMs(afgerond(q.abs - greep))
		sleep.value.start = nieuw
		sleep.value.eind = nieuw + duur
	}, (ev, s) => {
		if (!ev) {
			return
		}
		if (!s.bewogen) {
			emit('open', v, el.getBoundingClientRect())
		} else if (s.start !== v.wandStart.getTime()) {
			emit('verplaats', v, new Date(s.start), new Date(s.eind))
		}
	})
}

/**
 * Sleep de onderrand: afspraak korter of langer maken.
 *
 * @param {object} v voorkomen
 * @param {PointerEvent} e muisgebeurtenis
 */
function startRek(v, e) {
	if (e.button !== 0) {
		return
	}
	e.preventDefault()
	const start = v.wandStart.getTime()
	sleep.value = { soort: 'rek', x: e.clientX, y: e.clientY, bewogen: false, v, start, eind: v.wandEind.getTime() }
	volg((ev) => {
		const q = punt(ev)
		sleep.value.eind = Math.max(start + 15 * MINUUT_MS, naarMs(q.dag * 1440 + afgerond(q.min)))
	}, (ev, s) => {
		if (ev && s.bewogen && s.eind !== v.wandEind.getTime()) {
			emit('verplaats', v, new Date(s.start), new Date(s.eind))
		}
	})
}

/**
 * @param {PointerEvent} e muisgebeurtenis
 * @return {{dag: number, rect: DOMRect, breedte: number}} dagkolom in de hele-dag-balk
 */
function dagPunt(e) {
	const rect = heledagEl.value.getBoundingClientRect()
	const n = props.dagen.length
	const breedte = rect.width / n
	return { dag: Math.max(0, Math.min(n - 1, Math.floor((e.clientX - rect.left) / breedte))), rect, breedte }
}

/**
 * Klik of sleep in de hele-dag-balk: nieuwe hele-dag-afspraak.
 *
 * @param {PointerEvent} e muisgebeurtenis
 */
function startDagen(e) {
	if (e.button !== 0) {
		return
	}
	e.preventDefault()
	const p = dagPunt(e)
	sleep.value = { soort: 'maakdag', x: e.clientX, y: e.clientY, bewogen: false, v: null }
	dagKeuze.value = { van: p.dag, tot: p.dag + 1 }
	volg((ev) => {
		const q = dagPunt(ev)
		dagKeuze.value = { van: Math.min(p.dag, q.dag), tot: Math.max(p.dag, q.dag) + 1 }
	}, (ev) => {
		if (!ev) {
			return
		}
		const q = dagPunt(ev)
		const van = Math.min(p.dag, q.dag)
		const tot = Math.max(p.dag, q.dag) + 1
		emit('maak', {
			start: new Date(begin.value + van * DAG_MS),
			eind: new Date(begin.value + tot * DAG_MS),
			heleDag: true,
			anker: { left: p.rect.left + van * p.breedte, right: p.rect.left + tot * p.breedte, top: p.rect.top, bottom: p.rect.bottom },
		})
	})
}

/**
 * Klik of sleep op een balk bovenaan: openen of naar een andere dag verplaatsen.
 *
 * @param {object} v voorkomen
 * @param {PointerEvent} e muisgebeurtenis
 */
function startBalk(v, e) {
	if (e.button !== 0) {
		return
	}
	const el = e.currentTarget
	const p = dagPunt(e)
	sleep.value = { soort: 'verplaatsdag', x: e.clientX, y: e.clientY, bewogen: false, v, delta: 0 }
	volg((ev) => {
		if (!v.bewerkbaar) {
			sleep.value.bewogen = false
			return
		}
		const q = dagPunt(ev)
		sleep.value.delta = q.dag - p.dag
		const van = Math.floor((v.wandStart.getTime() - begin.value) / DAG_MS) + sleep.value.delta
		const lengte = Math.max(1, Math.ceil((v.wandEind.getTime() - v.wandStart.getTime()) / DAG_MS))
		dagKeuze.value = { van, tot: van + lengte }
	}, (ev, s) => {
		if (!ev) {
			return
		}
		if (!s.bewogen) {
			emit('open', v, el.getBoundingClientRect())
		} else if (s.delta) {
			emit('verplaats', v, new Date(v.wandStart.getTime() + s.delta * DAG_MS), new Date(v.wandEind.getTime() + s.delta * DAG_MS))
		}
	})
}

/* ------------------------------ schuiven ------------------------------ */

/**
 * Zet het raster op een zinnige beginpositie (iets vóór nu, of 07:00).
 */
function schuifNaarBegin() {
	const el = scrollEl.value
	if (!el) {
		return
	}
	schuifbalk.value = el.offsetWidth - el.clientWidth
	const uur = props.dagen.some((d) => zelfdeDag(d, props.nu)) ? Math.max(0, Math.min(7, props.nu.getUTCHours() - 1)) : 7
	el.scrollTop = uur * UUR
}

onMounted(() => nextTick(schuifNaarBegin))
watch(() => props.dagen.length, () => nextTick(schuifNaarBegin))
onBeforeUnmount(() => document.body.classList.remove('bfa-sleept'))
</script>

<style scoped lang="scss">
.raster {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	--goot: 56px;
	user-select: none;
	background: var(--mp-papier);
	color: var(--mp-inkt);
	container: tijd / inline-size;

	&__kop,
	&__heledag {
		display: flex;
		flex: none;
		padding-inline-end: var(--schuifbalk);
	}

	&__heledag {
		border-bottom: 1px solid var(--mp-lijn);
		box-shadow: 0 3px 6px var(--color-box-shadow);
		max-height: 30vh;
		overflow-y: auto;
	}

	&__hoek {
		flex: none;
		width: var(--goot);
		font-size: 11px;
		color: var(--color-text-maxcontrast);
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding-bottom: 6px;

		&--klein {
			align-items: center;
			padding: 0;
			font-size: 10px;
		}
	}

	&__dagkop {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		justify-content: center;
		padding: 8px 0;
		border-inline-start: 1px solid var(--mp-lijn);
		&--weekend { background: var(--mp-zij); }
		&--vandaag { background: var(--mp-keuze); }
	}

	&__dagknop {
		all: unset;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		border-radius: var(--border-radius-large);
		padding: 2px 4px;

		&:hover .raster__dagnummer {
			background: var(--color-background-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__dagnaam {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-maxcontrast);
	}

	&__dagnummer {
		font-size: 18px;
		font-weight: 600;
		line-height: 32px;
		width: 32px;
		height: 32px;
		text-align: center;
		border-radius: 50%;
	}

	&__dagkop--vandaag &__dagnaam {
		color: var(--mp-inkt);
		font-weight: bold;
	}

	&__dagkop--vandaag &__dagnummer,
	&__dagkop--vandaag &__dagknop:hover &__dagnummer {
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
	}

	&__heledagvlak {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		display: flex;
	}

	&__heledagcel {
		flex: 1 1 0;
		border-inline-start: 1px solid var(--color-border);

		&--kies {
			background: var(--color-primary-element-light);
		}
	}

	&__scroll {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: scroll;
		overflow-x: hidden;
	}

	&__lichaam {
		display: flex;
		position: relative;
	}

	&__uren {
		flex: none;
		width: var(--goot);
		position: relative;
	}

	&__uur {
		position: absolute;
		inset-inline-end: 8px;
		transform: translateY(-50%);
		font-size: 11px;
		color: var(--color-text-maxcontrast);
		font-variant-numeric: tabular-nums;
	}

	&__kolommen {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
	}
}

.kolom {
	flex: 1 1 0;
	min-width: 0;
	position: relative;
	border-inline-start: 1px solid var(--mp-lijn);
	background: var(--mp-zij);
	cursor: cell;

	&--weekend { background: var(--mp-grond); }

	&--vandaag {
		background: var(--mp-keuze);
		.kolom__werkuren { background: color-mix(in srgb, var(--color-primary-element) 4%, var(--mp-papier)); }
	}

	&__werkuren {
		position: absolute;
		inset-inline: 0;
		background: var(--color-main-background);
		pointer-events: none;
	}

	&__lijnen {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background-image: linear-gradient(to bottom, var(--mp-lijn) 1px, transparent 1px, transparent 24px, color-mix(in srgb, var(--mp-lijn) 42%, transparent) 24px 25px, transparent 25px);
		background-size: 100% 48px;
	}

	&__nu {
		position: absolute;
		inset-inline: 0;
		height: 2px;
		margin-top: -1px;
		background: var(--color-element-error, #db0606);
		pointer-events: none;
		z-index: 4;

		&::before {
			content: '';
			position: absolute;
			inset-inline-start: -6px;
			top: -5px;
			width: 12px;
			height: 12px;
			border-radius: 50%;
			background: var(--color-element-error, #db0606);
		}
	}
}

.afspraak,
.balk {
	position: absolute;
	box-sizing: border-box;
	overflow: hidden;
	background: color-mix(in srgb, var(--kleur) 16%, var(--mp-papier));
	color: var(--mp-inkt);
	border-inline-start: 3px solid var(--kleur);
	border-radius: 6px;
	font-size: 12px;
	line-height: 1.25;
	cursor: pointer;
	z-index: 2;
	outline: 1px solid var(--color-main-background);

	&:focus-visible {
		outline: 2px solid var(--color-main-text);
		z-index: 3;
	}

	&:hover {
		background: color-mix(in srgb, var(--kleur) 25%, var(--mp-papier));
		box-shadow: 0 2px 5px var(--color-box-shadow);
		z-index: 3;
	}

	&.is-voorbij {
		color: var(--mp-neven);
		background: color-mix(in srgb, var(--kleur) 7%, var(--mp-papier));
	}

	&.is-afgewezen {
		opacity: 0.55;

		.afspraak__titel {
			text-decoration: line-through;
		}
	}

	&.is-open {
		background: var(--color-main-background);
		color: var(--color-main-text);
		border: 1.5px dashed var(--kleur);
	}
}

.afspraak {
	padding: 3px 6px;

	&__titel {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	&--kort {
		padding: 1px 6px;

		.afspraak__titel {
			white-space: nowrap;
			display: block;
		}
	}

	&__tijd,
	&__plek {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		opacity: 0.9;
	}

	&__rek {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		height: 7px;
		cursor: ns-resize;
	}

	&--sleep {
		opacity: 0.35;
	}

	&--spook {
		border: none;
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
		box-shadow: 0 4px 14px var(--color-box-shadow);
		z-index: 5;
		pointer-events: none;
		opacity: 0.92;
	}
}

.balk {
	height: 22px;
	line-height: 22px;
	padding: 0 8px;
	white-space: nowrap;
	text-overflow: ellipsis;
	font-weight: 600;

	&.is-open {
		line-height: 19px;
	}

	&--voor {
		border-start-start-radius: 0;
		border-end-start-radius: 0;
	}

	&--na {
		border-start-end-radius: 0;
		border-end-end-radius: 0;
	}

	&__tijd {
		font-weight: normal;
		margin-inline-end: 4px;
	}
}

@container tijd (width < 650px) {
	.raster__dagknop { padding: 0; gap: 0; }
	.raster__dagnummer { width: 26px; height: 26px; line-height: 26px; font-size: 15px; }
	.afspraak { padding-inline: 3px; }
}

@media (max-width: 600px) {
	.raster { --goot: 46px; }
	.raster__scroll { padding-bottom: 80px; }
}
</style>

<style>
body.bfa-sleept,
body.bfa-sleept * {
	user-select: none !important;
}
</style>
