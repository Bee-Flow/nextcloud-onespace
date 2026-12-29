<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Een week in Mail. Bij het kiezen van een dag is geen nieuw CalDAV-verzoek nodig. -->
<template>
	<aside class="ag" :aria-label="t('Agenda')">
		<header class="ag__kop">
			<div class="ag__datumblok">
				<h2>
					<button
						type="button"
						class="ag__naar"
						data-knop="vandaag-agenda"
						:title="t('Dag in de agenda openen')"
						@click="openDag()">
						{{ isVandaag ? t('Vandaag') : dagNaam }}
					</button>
				</h2>
				<span class="ag__datum">{{ datum }}</span>
			</div>
			<button
				v-if="schrijfbaar"
				type="button"
				class="mp-icoonknop"
				data-knop="agenda-nieuw"
				:aria-label="t('Nieuwe afspraak')"
				:title="t('Nieuwe afspraak')"
				@click="nieuw()">
				<IconPlus :size="20" />
			</button>
			<button
				type="button"
				class="mp-icoonknop"
				:title="t('Agendapaneel sluiten')"
				:aria-label="t('Agendapaneel sluiten')"
				data-knop="agenda-sluit"
				@click="$emit('sluit')">
				<IconClose :size="18" />
			</button>
		</header>

		<div class="ag__blader">
			<button
				type="button"
				class="mp-icoonknop"
				data-week="vorige"
				:aria-label="t('Vorige week')"
				@click="kies(plusDagen(gekozen, -7))">
				<IconLinks :size="18" />
			</button>
			<span>{{ t('Week {nr}', { nr: weekNummer(gekozen) }) }}</span>
			<button
				v-if="!isVandaag"
				type="button"
				class="mp-linkknop"
				data-week="vandaag"
				@click="kies(vandaag)">
				{{ t('Vandaag') }}
			</button>
			<button
				type="button"
				class="mp-icoonknop"
				data-week="volgende"
				:aria-label="t('Volgende week')"
				@click="kies(plusDagen(gekozen, 7))">
				<IconRechts :size="18" />
			</button>
		</div>
		<div
			ref="strook"
			class="ag__week"
			role="group"
			:aria-label="t('Dag kiezen')"
			@keydown="toets">
			<button
				v-for="d in week"
				:key="d.iso"
				type="button"
				class="ag__dag"
				:data-weekdag="d.iso"
				:aria-description="dagLabel(d)"
				:aria-pressed="d.iso === dag.iso"
				:aria-current="zelfdeDag(d.datum, vandaag) ? 'date' : null"
				:tabindex="d.iso === dag.iso ? 0 : -1"
				@click="kies(d.datum)">
				<span>{{ korteDag.format(d.datum).replace('.', '') }}</span>
				<strong>{{ d.datum.getUTCDate() }}</strong>
				<span class="ag__stip" :class="{ 'ag__stip--aan': d.afspraken.length }" />
			</button>
		</div>

		<div ref="lijf" class="ag__lijf" :aria-busy="laden">
			<p v-if="laden && !dag.afspraken.length" class="ag__leeg" role="status">
				{{ t('Agenda laden…') }}
			</p>
			<div v-else-if="fout" class="ag__fout" role="alert">
				<span>{{ fout }}</span>
				<button
					type="button"
					class="mp-linkknop"
					:disabled="laden"
					@click="laad">
					{{ t('Opnieuw proberen') }}
				</button>
			</div>
			<div v-if="!laden && !fout && !dag.afspraken.length" class="ag__leeg">
				<IconCalendarCheck :size="30" />
				<p>{{ isVandaag ? t('Geen afspraken vandaag') : t('Geen afspraken op deze dag') }}</p>
			</div>
			<ul v-if="dag.afspraken.length" class="ag__lijst">
				<li v-for="(a, i) of dag.afspraken" :key="a.uid + i">
					<div v-if="a === volgende" class="ag__volgende">
						{{ isNu(a) ? t('Nu bezig') : t('Eerstvolgende') }}
					</div>
					<button
						type="button"
						class="ag__afspraak"
						:class="{ 'ag__afspraak--voorbij': !a.heleDag && a.einde <= nu, 'ag__afspraak--nu': isNu(a) }"
						:style="{ '--kleur': a.kleur || 'var(--color-primary-element)' }"
						:data-afspraak="a.titel"
						:title="t('Openen in de agenda')"
						@click="openDag(a)">
						<span class="ag__tijd">{{ a.heleDag ? t('Hele dag') : tijdVan(a) }}</span>
						<strong class="ag__titel">{{ a.titel || t('(geen titel)') }}</strong>
						<span v-if="a.mijnStatus === 'TENTATIVE'" class="ag__antwoord" data-antwoord="voorlopig">{{ t('Voorlopig') }}</span>
						<span v-else-if="a.mijnStatus === 'NEEDS-ACTION'" class="ag__antwoord" data-antwoord="open">{{ t('Nog niet beantwoord') }}</span>
						<span v-if="a.plek" class="ag__plek"><IconPlek :size="14" />{{ a.plek }}</span>
						<span class="ag__agenda">{{ a.agenda }}</span>
					</button>
				</li>
			</ul>
			<section v-if="voorstellen.length" class="ag__vrij" :aria-label="t('Vrije momenten')">
				<h3>{{ t('Vrije momenten') }} <span>{{ t('30 min') }}</span></h3>
				<div class="ag__tijden">
					<button
						v-for="tijd in voorstellen"
						:key="+tijd"
						type="button"
						:data-vrij="isoTijd(tijd)"
						:aria-label="t('Afspraak plannen om {tijd}', { tijd: isoTijd(tijd) })"
						@click="nieuw(tijd)">
						{{ isoTijd(tijd) }}
					</button>
				</div>
				<p>{{ t('Volgens je zichtbare agenda’s') }}</p>
			</section>
		</div>
		<footer class="ag__voet">
			<button
				type="button"
				class="mp-tekstknop"
				data-knop="open-agenda"
				@click="openDag()">
				<IconAgenda :size="18" />{{ t('Agenda openen') }}<IconRechts :size="18" />
			</button>
		</footer>
	</aside>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import IconCalendarCheck from 'vue-material-design-icons/CalendarCheckOutline.vue'
import IconAgenda from 'vue-material-design-icons/CalendarMonthOutline.vue'
import IconLinks from 'vue-material-design-icons/ChevronLeft.vue'
import IconRechts from 'vue-material-design-icons/ChevronRight.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import IconPlek from 'vue-material-design-icons/MapMarkerOutline.vue'
import IconPlus from 'vue-material-design-icons/Plus.vue'
import { tijdzone, verborgenAgendas } from '../agenda/basis.js'
import { vrijeMomenten, weekBereik, weekIndeling } from '../agenda/services/dagplan.js'
import { beginVanDag, beginVanWeek, isoDatum, isoTijd, MINUUT_MS, plusDagen, weekNummer, zelfdeDag } from '../agenda/services/datum.js'
import { isGeldigeZone, utcNaarWand } from '../agenda/services/tz.js'
import { agendaVerversen } from '../services/agendaSein.js'
import { tijdTekst, zoneVerschil } from '../services/datum.js'
import { afspraken, agendas, eigenAdressen } from '../services/dav.js'
import { LOCALE, n, t } from '../services/l10n.js'
import { GEBRUIKER, mijnAdressen, staat } from '../store.js'
import { naarAgenda, schil } from '../weergave.js'

defineEmits(['sluit'])
const strook = ref(null)
const lijf = ref(null)
const evenementen = ref([])
const laden = ref(true)
const schrijfbaar = ref(false)
const fout = ref('')
const keuze = ref(null)
const nu = computed(() => staat.nuTik)
const tz = computed(() => isGeldigeZone(tijdzone) ? tijdzone : Intl.DateTimeFormat().resolvedOptions().timeZone)
const vandaag = computed(() => beginVanDag(utcNaarWand(nu.value, tz.value)))
const gekozen = computed(() => keuze.value || vandaag.value)
const isVandaag = computed(() => zelfdeDag(gekozen.value, vandaag.value))
const weekCode = computed(() => isoDatum(beginVanWeek(gekozen.value)))
const week = computed(() => weekIndeling(gekozen.value, evenementen.value, tz.value))
const dag = computed(() => week.value.find((d) => zelfdeDag(d.datum, gekozen.value)))
const opmaak = (opties) => new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...opties })
const korteDag = opmaak({ weekday: 'short' })
const langeDag = opmaak({ weekday: 'long' })
const volledigeDatum = opmaak({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const dagNaam = computed(() => langeDag.format(gekozen.value))
const datum = computed(() => opmaak({ weekday: isVandaag.value ? 'long' : undefined, month: 'long', day: 'numeric', year: isVandaag.value ? undefined : 'numeric' }).format(gekozen.value))
const volgende = computed(() => isVandaag.value && dag.value.afspraken.find((a) => !a.heleDag && +a.einde > nu.value))
const voorstellen = computed(() => schrijfbaar.value && !laden.value && !fout.value ? vrijeMomenten(dag.value, tz.value, nu.value) : [])
const isNu = (a) => !a.heleDag && +a.begin <= nu.value && +a.einde > nu.value
const dagLabel = (d) => volledigeDatum.format(d.datum) + ', ' + n('%n afspraak', '%n afspraken', d.afspraken.length)

/**
 * @param {object} a afspraak
 */
function tijdVan(a) {
	const zone = zoneVerschil(a.begin, tz.value)
	const begin = +a.begin < dag.value.begin ? '00:00' : tijdTekst(a.begin, tz.value)
	const einde = +a.einde >= dag.value.einde ? '24:00' : tijdTekst(a.einde, tz.value)
	return begin + ' – ' + einde + (zone ? ' ' + zone : '')
}

/**
 * @param {Date} datum dag in de agendatijdzone
 */
function kies(datum) {
	keuze.value = zelfdeDag(datum, vandaag.value) ? null : datum
	if (lijf.value) {
		lijf.value.scrollTop = 0
	}
}

/**
 * @param {KeyboardEvent} e navigatie in de weekstrook
 */
function toets(e) {
	const stap = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 7, ArrowUp: -7, Home: -week.value.indexOf(dag.value), End: 6 - week.value.indexOf(dag.value) }[e.key]
	if (stap !== undefined) {
		e.preventDefault()
		e.stopPropagation()
		kies(plusDagen(gekozen.value, stap))
		nextTick(() => strook.value?.querySelector('[aria-pressed="true"]')?.focus())
	}
}

/**
 * @param {object} [a] te openen afspraak
 */
function openDag(a) {
	const open = a ? { uid: a.uid, agendaUrl: a.agendaUrl, begin: a.begin.toISOString() } : null
	naarAgenda({ dag: dag.value.iso, weergave: 'dag', open })
}

/**
 * @param {Date} [tijd] vrije begintijd
 */
function nieuw(tijd) {
	const wand = utcNaarWand(Date.now(), tz.value)
	const minuten = isVandaag.value ? Math.min(1410, (Math.floor((wand.getUTCHours() * 60 + wand.getUTCMinutes()) / 30) + 1) * 30) : 540
	const start = tijd || voorstellen.value[0] || new Date(+gekozen.value + minuten * MINUUT_MS)
	naarAgenda({ dag: dag.value.iso, weergave: 'dag', plan: { tijd: isoTijd(start), duur: 30 } })
}

let versie = 0
let timer
let laatsteWeek
let afbreker
let uitgesteld = false

/** Laad de gekozen week en negeer antwoorden uit eerdere weken. */
async function laad() {
	if (document.hidden || schil.actief !== 'mail') {
		uitgesteld = true
		return
	}
	uitgesteld = false
	afbreker?.abort()
	afbreker = new AbortController()
	const { signal } = afbreker
	const nummer = ++versie
	const code = weekCode.value
	if (code !== laatsteWeek) {
		evenementen.value = []
	}
	laden.value = true
	fout.value = ''
	try {
		const { begin, einde } = weekBereik(gekozen.value, tz.value)
		const pad = (u) => u.replace(/\/?$/, '/')
		const verborgen = new Set(verborgenAgendas.value.map(pad))
		const [alle, server] = await Promise.all([agendas(GEBRUIKER.uid, signal), eigenAdressen(GEBRUIKER.uid)])
		if (nummer !== versie) {
			return
		}
		const lijst = alle.filter((a) => !verborgen.has(pad(a.url)))
		schrijfbaar.value = lijst.some((a) => a.schrijfbaar)
		const ik = [...new Set([...mijnAdressen(), ...(server || [])])]
		const uit = await afspraken(lijst, begin, einde, ik, signal)
		if (nummer === versie) {
			evenementen.value = uit.lijst
			laatsteWeek = code
			if (uit.mislukt.length) {
				fout.value = t('Niet geladen: {namen}', { namen: uit.mislukt.join(', ') })
			}
		}
	} catch {
		if (nummer === versie) {
			fout.value = t('De agenda kon niet geladen worden.')
		}
	} finally {
		if (nummer === versie) {
			laden.value = false
		}
	}
}

/** Werk het paneel één keer bij zodra de gebruiker het weer kan zien. */
function bijZichtbaarheid() {
	if (document.hidden || schil.actief !== 'mail') {
		if (laden.value) {
			versie++
			afbreker?.abort()
			uitgesteld = true
		}
	} else if (uitgesteld) {
		laad()
	}
}

watch([weekCode, tz, () => verborgenAgendas.value.join('\n'), () => agendaVerversen.teller], laad)
watch(() => schil.actief, bijZichtbaarheid)
onMounted(() => {
	document.addEventListener('visibilitychange', bijZichtbaarheid)
	laad()
	timer = setInterval(laad, 5 * 60000)
})
onBeforeUnmount(() => {
	versie++
	document.removeEventListener('visibilitychange', bijZichtbaarheid)
	afbreker?.abort()
	clearInterval(timer)
})
</script>

<style scoped>
.ag {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	background: var(--mp-zij);
	color: var(--mp-inkt);
}

.ag__kop, .ag__blader, .ag__tijden, .ag__vrij h3, .ag__plek {
	display: flex;
	align-items: center;
}

.ag__kop {
	padding: 14px 8px 8px 16px;
}

.ag__datumblok {
	flex: 1;
	min-width: 0;
}

.ag__kop h2, .ag__leeg p, .ag__lijst {
	margin: 0;
	padding: 0;
}

.ag .ag__naar {
	padding: 0;
	min-height: 0;
	border: 0;
	border-radius: 4px;
	background: transparent;
	color: var(--mp-inkt);
	font-size: 18px;
	line-height: 1.4;
	letter-spacing: -.025em;
	font-weight: 700;
	margin: 0;
}

.ag__naar::first-letter { text-transform: uppercase; }
.ag .ag__naar:hover { color: var(--mp-accent); }

.ag__datum, .ag__blader, .ag__agenda, .ag__plek, .ag__vrij p {
	color: var(--mp-neven);
	font-size: 12px;
	line-height: 1.5;
}

.ag__datum { font-size: 13px; }
.ag__blader { margin: 0 7px; justify-content: space-between; font-weight: 600; }
.ag__blader .mp-linkknop { font-size: 12px; }

.ag__week {
	display: grid;
	grid-template-columns: repeat(7, minmax(0, 1fr));
	margin: 2px 8px 0;
	gap: 1px;
}

.ag .ag__dag {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: space-between;
	padding: 5px 0;
	margin: 0;
	gap: 2px;
	border: 0;
	border-radius: var(--mp-hoek);
	line-height: 1.4;
	font-size: 11px;
	color: var(--mp-neven);
	font-weight: 500;
	background: transparent;
}

.ag__dag strong { font-size: 14px; color: var(--mp-inkt); }
.ag .ag__dag:hover, .ag .ag__dag[aria-current] { background: var(--mp-keuze); }
.ag__dag[aria-current] strong { color: var(--mp-accent); }
.ag .ag__dag[aria-pressed="true"] { background: var(--color-primary-element); }
.ag .ag__dag[aria-pressed="true"], .ag__dag[aria-pressed="true"] strong { color: var(--color-primary-element-text); }
.ag__stip { width: 4px; height: 4px; border-radius: 50%; }
.ag__stip--aan { background: currentColor; }

.ag__lijf {
	flex: 1;
	min-height: 0;
	margin-top: 12px;
	padding: 0 13px 10px;
	overflow-y: auto;
	scrollbar-width: thin;
	overflow-wrap: anywhere;
}

.ag__fout, .ag__leeg {
	display: grid;
	justify-items: center;
	gap: 8px;
	padding: 24px 12px;
	color: var(--mp-neven);
	text-align: center;
	font-size: 13px;
}

.ag__fout { padding: 8px; }
.ag__leeg > span { color: var(--mp-accent); }
.ag__lijst { list-style: none; }
.ag__lijst li + li { margin-top: 10px; }

.ag__volgende {
	font-size: 12px;
	color: var(--mp-neven);
	font-weight: 600;
	padding: 3px 1px 7px;
}

.ag .ag__afspraak {
	position: relative;
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 3px;
	width: 100%;
	text-align: start;
	border: 1px solid var(--mp-lijn);
	border-radius: 10px;
	padding: 11px 10px 11px 17px;
	margin: 0;
	font: inherit;
	line-height: 1.4;
	color: var(--mp-inkt);
	background: var(--mp-papier);
	white-space: normal;
	box-shadow: 0 1px 2px rgb(22 46 72 / 4%);
}

.ag__afspraak::before {
	content: '';
	position: absolute;
	inset-block: 12px;
	inset-inline-start: 6px;
	width: 3px;
	border-radius: 3px;
	background: var(--kleur);
}

.ag .ag__afspraak:hover { border-color: var(--color-primary-element); }
.ag .ag__afspraak--nu { background: var(--mp-keuze); border-color: var(--color-primary-element); }
.ag .ag__afspraak--voorbij { background: transparent; color: var(--mp-neven); box-shadow: none; }
.ag__titel { font-size: 14px; overflow-wrap: anywhere; }
.ag__tijd { font-size: 13px; font-weight: 600; color: var(--mp-accent); }
.ag__plek { gap: 4px; }
.ag__antwoord { color: var(--mp-accent); font-size: 12px; font-weight: 600; }

.ag__vrij {
	border-top: 1px solid var(--mp-lijn);
	padding-top: 16px;
	margin-top: 18px;
}

.ag__vrij h3 {
	justify-content: space-between;
	font-size: 14px;
	font-weight: 600;
	margin: 0 0 10px;
}

.ag__vrij h3 span { font-size: 12px; color: var(--mp-neven); font-weight: 500; }
.ag__tijden { gap: 6px; }
.ag__tijden button {
	flex: 1;
	min-height: 34px;
	margin: 0;
	padding: 4px;
	border: 1px solid var(--mp-lijn);
	border-radius: 8px;
	background: var(--mp-papier);
	color: var(--mp-accent);
	font-size: 13px;
	font-weight: 600;
}

.ag__tijden button:hover { border-color: var(--mp-accent); background: var(--mp-grond); }
.ag__vrij p { margin: 7px 0 0; }
.ag__voet { border-top: 1px solid var(--mp-lijn); padding: 7px 9px; }
.ag__voet button { width: 100%; color: var(--mp-accent); font-weight: 600; border-radius: var(--mp-hoek); }
.ag__voet button > span:last-child { margin-inline-start: auto; }

.ag button:focus-visible {
	outline: 2px solid var(--mp-accent);
	outline-offset: 1px;
}

@media (max-height: 560px) {
	.ag { overflow-y: auto; }
	.ag__lijf { flex: none; overflow-y: visible; }
}
</style>
