<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<NcContent appName="onespace">
		<NcAppNavigation :aria-label="t('Agenda\'s en maandkalender')">
			<div class="zij">
				<NcButton
					class="zij__nieuw"
					variant="primary"
					wide
					:disabled="!schrijfbareAgendas.length"
					:title="t('Nieuwe afspraak (c)')"
					@click="nieuw()">
					<template #icon>
						<IconPlus :size="20" />
					</template>
					{{ t('Nieuwe afspraak') }}
				</NcButton>
				<MiniMaand
					:cursor="staat.cursor"
					:nu="nu"
					:gekozenVan="staat.weergave === 'maand' ? staat.cursor : periode.van"
					:gekozenTot="staat.weergave === 'maand' ? plusDagen(staat.cursor, 1) : periode.tot"
					:voorkomens="inMaand"
					@kies="kiesDag" />
				<template v-for="groep in agendaGroepen" :key="groep.titel">
					<h3 v-if="groep.agendas.length" class="zij__kop">
						{{ groep.titel }}
					</h3>
					<ul class="zij__agendas">
						<li v-for="a in groep.agendas" :key="a.url">
							<label class="zij__agenda" :title="a.naam + (a.gedeeld ? ' ' + t('· gedeeld door {naam}', { naam: a.eigenaar }) : '') + (a.schrijfbaar ? '' : ' ' + t('· alleen-lezen'))">
								<input
									type="checkbox"
									class="zij__vink"
									:style="{ '--kleur': a.kleur }"
									:checked="!staat.verborgen.includes(a.url)"
									@change="schakelAgenda(a.url)">
								<span class="zij__tekst">
									<span class="zij__naam">{{ a.naam }}</span>
									<span v-if="a.gedeeld && a.eigenaar" class="zij__door">{{ t('Gedeeld door {naam}', { naam: a.eigenaar }) }}</span>
								</span>
								<IconSlot
									v-if="!a.schrijfbaar"
									:size="14"
									class="zij__slot"
									:title="t('Alleen-lezen')" />
							</label>
							<button
								v-if="!a.gedeeld && !a.verjaardag"
								type="button"
								class="zij__delen"
								data-delen-knop
								:class="{ 'zij__delen--aan': a.openbaar || a.gedeeldMet > 0 }"
								:data-delen-staat="a.openbaar ? 'openbaar' : (a.gedeeldMet > 0 ? 'gedeeld' : 'prive')"
								:title="a.openbaar ? t('Openbare link staat aan') : (a.gedeeldMet > 0 ? t('Gedeeld met {n} personen of groepen', { n: a.gedeeldMet }) : t('Delen'))"
								:aria-label="t('{naam} delen', { naam: a.naam })"
								@click="delen = a">
								<IconOpenbaar v-if="a.openbaar" :size="16" />
								<IconGedeeld v-else-if="a.gedeeldMet > 0" :size="16" />
								<IconDelen v-else :size="16" />
							</button>
						</li>
					</ul>
				</template>
			</div>
			<template #footer>
				<NcAppNavigationSettings :name="t('Instellingen')">
					<NcCheckboxRadioSwitch
						type="switch"
						:modelValue="staat.onlineStandaard"
						:disabled="!staat.talk"
						@update:modelValue="zetOnlineStandaard">
						{{ t('Online meeting standaard aan bij afspraken met deelnemers') }}
					</NcCheckboxRadioSwitch>
					<p class="zij__uitleg">
						{{ staat.talk
							? t('Voeg je in het bewerkscherm een deelnemer toe, dan gaat de schakelaar "Online meeting toevoegen" vanzelf aan. Je kunt hem per afspraak weer uitzetten.')
							: t('Talk is niet beschikbaar op deze Nextcloud; online meetings kunnen niet worden toegevoegd.') }}
					</p>
				</NcAppNavigationSettings>
			</template>
		</NcAppNavigation>

		<NcAppContent>
			<div class="hoofd">
				<Bovenbalk
					ref="bovenbalk"
					v-model:zoekterm="zoekterm"
					:titel="titel"
					:weergave="staat.weergave"
					:datum="isoDatum(staat.cursor)"
					:laden="staat.laden || staat.bezig"
					@datum="naarDag(leesIsoDatum($event))"
					@vandaag="vandaag"
					@vorige="blader(-1)"
					@volgende="blader(1)"
					@weergave="kiesWeergave"
					@hulp="hulpOpen = true" />
				<div v-if="staat.fout" class="hoofd__fout" role="alert">
					<span>{{ staat.fout }}</span>
					<button
						type="button"
						class="mp-tekstknop"
						:disabled="staat.laden"
						data-agenda="opnieuw"
						@click="opnieuw">
						{{ t('Opnieuw proberen') }}
					</button>
				</div>
				<div v-if="zoekActief" class="hoofd__zoekbereik" data-agenda="zoekbereik">
					<span role="status">{{ staat.laden ? t('Afspraken laden…') : zoekBereikTekst }}</span>
					<button
						type="button"
						class="mp-tekstknop"
						:aria-pressed="alleenKomend"
						data-agenda="komend"
						@click="alleenKomend = !alleenKomend">
						{{ t('Vanaf nu') }}
					</button>
					<button
						v-if="zoekTreffers.length > zoekResultaten.length"
						type="button"
						class="mp-tekstknop"
						data-agenda="meer"
						@click="zoekAantal += ZOEK_STAP">
						{{ t('Meer tonen') }}
					</button>
				</div>
				<div class="hoofd__vlak" :aria-busy="staat.laden">
					<Lijst
						v-if="zoekActief"
						:voorkomens="zoekResultaten"
						:van="zoekPeriode.van"
						:tot="zoekPeriode.tot"
						:nu="nu"
						metJaar
						:leegTekst="laadTekst || t('Geen afspraken gevonden voor “{zoekterm}”', { zoekterm: zoekterm.trim() })"
						:termen="zoekWoorden"
						@open="openKaart"
						@bewerk="openBewerk"
						@dag="naarDag" />
					<Tijdraster
						v-else-if="staat.weergave === 'dag' || ['werkweek', 'week'].includes(staat.weergave)"
						:dagen="dagen"
						:voorkomens="zichtbaar"
						:nu="nu"
						:spook="snel ? snel.concept : null"
						@maak="openSnel"
						@open="openKaart"
						@bewerk="openBewerk"
						@verplaats="verplaats"
						@dag="naarDag" />
					<Maandraster
						v-else-if="staat.weergave === 'maand'"
						:eerste="periode.van"
						:cursor="staat.cursor"
						:laadTekst="laadTekst || staat.fout || ''"
						:aantalWeken="Math.round((periode.tot - periode.van) / (7 * DAG_MS))"
						:maand="staat.cursor.getUTCMonth()"
						:voorkomens="zichtbaar"
						:nu="nu"
						@kies="kiesDag"
						@maak="openSnel"
						@open="openKaart"
						@bewerk="openBewerk"
						@verplaats="verplaats"
						@dag="naarDag" />
					<Lijst
						v-else
						:leegTekst="laadTekst || t('Geen afspraken in deze periode')"
						:voorkomens="zichtbaar"
						:van="periode.van"
						:tot="periode.tot"
						:nu="nu"
						@open="openKaart"
						@bewerk="openBewerk"
						@dag="naarDag" />

					<Bewerkscherm
						v-if="bewerk"
						ref="bewerkscherm"
						:key="bewerk.sleutel"
						:concept="bewerk.concept"
						:nu="nu"
						:voorkomen="bewerk.voorkomen"
						:agendas="bewerk.agendas"
						:gebruiker="staat.gebruiker"
						:tz="staat.tz"
						:talk="staat.talk"
						:onlineStandaard="staat.onlineStandaard"
						:bezig="staat.bezig"
						@sluit="bewerk = null"
						@bewaar="bewaarBewerk"
						@verwijder="verwijderVoorkomen(bewerk.voorkomen)" />
					<button
						v-if="!bewerk && schrijfbareAgendas.length"
						type="button"
						class="hoofd__plus"
						data-knop="nieuw-mobiel"
						:aria-label="t('Nieuwe afspraak')"
						:title="t('Nieuwe afspraak')"
						@click="nieuw()">
						<IconPlus :size="28" />
					</button>
				</div>
			</div>
		</NcAppContent>

		<SnelAanmaken
			v-if="snel"
			:key="snel.sleutel"
			:concept="snel.concept"
			:anker="snel.anker"
			:agendas="schrijfbareAgendas"
			:bezig="staat.bezig"
			:talk="staat.talk"
			@wijzig="snel.concept = $event"
			@sluit="snel = null"
			@bewaar="bewaarSnel"
			@meer="meerOpties" />

		<AfspraakKaart
			v-if="kaart"
			:key="kaart.v.sleutel"
			:v="kaart.v"
			:anker="kaart.anker"
			:bezig="staat.bezig"
			@sluit="kaart = null"
			@bewerk="bewerkVoorkomen(kaart.v)"
			@verwijder="verwijderVoorkomen(kaart.v)"
			@antwoord="beantwoord(kaart.v, $event)" />

		<ReeksDialoog
			v-if="reeksVraag"
			:titel="reeksVraag.titel"
			:opties="reeksVraag.opties"
			@kies="reeksVraag.klaar($event)"
			@sluit="reeksVraag.klaar(null)" />

		<DelenPaneel
			v-if="delen"
			:agenda="delen"
			:uid="staat.gebruiker.uid"
			@sluit="delen = null; ververs()" />

		<NcDialog
			v-if="hulpOpen"
			:name="t('Sneltoetsen')"
			size="small"
			:open="true"
			@update:open="hulpOpen = false">
			<table class="toetsen">
				<tbody>
					<tr v-for="[toets, uitleg] in SNELTOETSEN" :key="toets">
						<td><kbd>{{ toets }}</kbd></td>
						<td>{{ uitleg }}</td>
					</tr>
				</tbody>
			</table>
		</NcDialog>

		<div
			v-if="staat.melding"
			class="melding"
			:class="{ 'melding--fout': staat.melding.fout }"
			role="status">
			<span>{{ staat.melding.tekst }}</span>
			<button v-if="staat.melding.ongedaan" type="button" @click="maakOngedaan">
				{{ t('Ongedaan maken') }}
			</button>
			<button type="button" :aria-label="t('Melding sluiten')" @click="staat.melding = null">
				✕
			</button>
		</div>
	</NcContent>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import NcAppContent from '@nextcloud/vue/components/NcAppContent'
import NcAppNavigation from '@nextcloud/vue/components/NcAppNavigation'
import NcAppNavigationSettings from '@nextcloud/vue/components/NcAppNavigationSettings'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcContent from '@nextcloud/vue/components/NcContent'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import IconOpenbaar from 'vue-material-design-icons/Earth.vue'
import IconSlot from 'vue-material-design-icons/LockOutline.vue'
import IconPlus from 'vue-material-design-icons/Plus.vue'
import IconGedeeld from 'vue-material-design-icons/ShareVariant.vue'
import IconDelen from 'vue-material-design-icons/ShareVariantOutline.vue'
import AfspraakKaart from './components/AfspraakKaart.vue'
import Bewerkscherm from './components/Bewerkscherm.vue'
import Bovenbalk from './components/Bovenbalk.vue'
import DelenPaneel from './components/DelenPaneel.vue'
import Lijst from './components/Lijst.vue'
import Maandraster from './components/Maandraster.vue'
import MiniMaand from './components/MiniMaand.vue'
import ReeksDialoog from './components/ReeksDialoog.vue'
import SnelAanmaken from './components/SnelAanmaken.vue'
import Tijdraster from './components/Tijdraster.vue'
import { agendaVerversen } from '../services/agendaSein.js'
import { t } from '../services/l10n.js'
import { kaal, woorden } from '../services/zoek.js'
import { naarAgenda, schil, WEERGAVEN, zetHash } from '../weergave.js'
import {
	beginVanDag,
	beginVanMaand,
	beginVanWeek,
	DAG_MS,
	dagVoluit,
	isoDatum,
	leesIsoDatum,
	maandJaar,
	MINUUT_MS,
	periodeTitel,
	plusDagen,
	plusMaanden,
	weekdagIndex,
	weekNummer,
} from './services/datum.js'
import { conceptVan, verwijderBericht } from './services/ical.js'
import { maakKlikWachter } from './services/klik.js'
import { platteTekst } from './services/tekst.js'
import { utcNaarWandMs } from './services/tz.js'
import {
	antwoord,
	maakAan,
	meetingLink,
	meld,
	nu as nuWand,
	schakelAgenda,
	staat,
	standaardAgenda,
	start,
	ververs,
	verwijder,
	voorkomens,
	wijzig,
	zetOnlineStandaard,
	zetWeergave,
	zorgVoorPeriode,
} from './store.js'

const SNELTOETSEN = [
	['d', t('Dagweergave')],
	['w', t('Weekweergave')],
	['x', t('Werkweek')],
	['m', t('Maandweergave')],
	['a', t('Lijstweergave')],
	['t', t('Naar vandaag')],
	['c', t('Nieuwe afspraak')],
	[t('j of →'), t('Volgende periode')],
	[t('k of ←'), t('Vorige periode')],
	['/', t('Zoeken')],
	[t('Dubbelklik of Enter'), t('Afspraak direct bewerken')],
	[t('Spatie'), t('Detailkaart van de gekozen afspraak')],
	['e', t('Geopende afspraak bewerken')],
	['Delete', t('Geopende afspraak verwijderen')],
	['Esc', t('Kaartje of scherm sluiten')],
	['Ctrl+Enter', t('Opslaan in het bewerkscherm')],
	['?', t('Deze lijst tonen')],
	...(WEERGAVEN.includes('mail') ? [['Ctrl+1', t('Naar Mail')]] : []),
	['Ctrl+2', t('Naar Agenda (deze weergave)')],
]
const LIJST_DAGEN = 30

const nu = ref(nuWand())
const zoekterm = ref('')
const snel = ref(null)
const kaart = ref(null)
const bewerk = ref(null)
const reeksVraag = ref(null)
const hulpOpen = ref(false)
const delen = ref(null)
const bovenbalk = ref(null)
const bewerkscherm = ref(null)
let teller = 0
const klik = maakKlikWachter()

/* ------------------------------ periode en titel ------------------------------ */

const zoekActief = computed(() => zoekterm.value.trim().length >= 2)

const periode = computed(() => {
	const c = staat.cursor
	switch (staat.weergave) {
		case 'dag':
			return { van: c, tot: plusDagen(c, 1) }
		case 'werkweek':
		case 'week': {
			const van = beginVanWeek(c)
			return { van, tot: plusDagen(van, staat.weergave === 'werkweek' ? 5 : 7) }
		}
		case 'maand': {
			const van = beginVanWeek(beginVanMaand(c))
			const eindeMaand = plusMaanden(beginVanMaand(c), 1)
			const weken = Math.ceil((eindeMaand - van) / (7 * DAG_MS))
			return { van, tot: plusDagen(van, weken * 7) }
		}
		default:
			return { van: c, tot: plusDagen(c, LIJST_DAGEN) }
	}
})

const dagen = computed(() => {
	const n = Math.round((periode.value.tot - periode.value.van) / DAG_MS)
	return Array.from({ length: n }, (_, i) => plusDagen(periode.value.van, i))
})

const titel = computed(() => {
	if (zoekActief.value) {
		return t('Zoekresultaten')
	}
	const { van, tot } = periode.value
	switch (staat.weergave) {
		case 'dag':
			return dagVoluit(van)
		case 'werkweek':
		case 'week':
			return `${periodeTitel(van, plusDagen(tot, -1))} · ${t('week {week}', { week: weekNummer(van) })}`
		case 'maand':
			return maandJaar(staat.cursor)
		default:
			return periodeTitel(van, plusDagen(tot, -1))
	}
})

const zichtbaar = computed(() => voorkomens(periode.value.van, periode.value.tot))
const inMaand = computed(() => {
	const begin = beginVanWeek(beginVanMaand(staat.cursor))
	return voorkomens(begin, plusDagen(begin, 42))
})
const laadTekst = computed(() => {
	if (staat.laden) {
		return t('Afspraken laden…')
	}
	return staat.fout ? t('Geen afspraken beschikbaar') : ''
})

const schrijfbareAgendas = computed(() => staat.agendas.filter((a) => a.schrijfbaar))
const agendaGroepen = computed(() => [
	{ titel: t('Mijn agenda\'s'), agendas: staat.agendas.filter((a) => !a.gedeeld) },
	{ titel: t('Gedeelde agenda\'s'), agendas: staat.agendas.filter((a) => a.gedeeld) },
])

/* ------------------------------ zoeken ------------------------------ */

// Alleen per dag een nieuwe periode (nu tikt elke minuut), anders rekent de index steeds opnieuw
const zoekDag = computed(() => beginVanDag(nu.value).getTime())
const zoekPeriode = computed(() => {
	const vandaagWand = new Date(zoekDag.value)
	return { van: plusDagen(vandaagWand, -365), tot: plusDagen(vandaagWand, 366) }
})
// Z5: de 2 jaar aan voorkomens één keer uitklappen en de zoektekst per voorkomen vooraf maken.
// Hangt af van staat.versie (via voorkomens), zoekPeriode en zoekActief, niet van elke toets.
const zoekIndex = computed(() => {
	if (!zoekActief.value) {
		return []
	}
	return voorkomens(zoekPeriode.value.van, zoekPeriode.value.tot).map((v) => ({
		v,
		hooi: kaal([
			v.titel,
			v.locatie,
			v.agenda.naam,
			platteTekst(v.beschrijving),
			v.organisator?.naam,
			v.organisator?.email,
			...v.deelnemers.map((d) => `${d.naam} ${d.email}`),
		].join('\n')),
	}))
})
const alleenKomend = ref(false)
const zoekWoorden = computed(() => woorden(zoekterm.value).map(kaal).filter(Boolean))
const ZOEK_STAP = 200
const zoekAantal = ref(ZOEK_STAP)
watch([zoekterm, alleenKomend], () => {
	zoekAantal.value = ZOEK_STAP
})
const zoekTreffers = computed(() => {
	const termen = zoekWoorden.value
	if (!zoekActief.value || !termen.length) {
		return []
	}
	const grens = alleenKomend.value ? +nu.value : -Infinity
	return zoekIndex.value.filter((x) => x.v.wandEind > grens && termen.every((w) => x.hooi.includes(w))).map((x) => x.v)
})
const zoekResultaten = computed(() => zoekTreffers.value.slice(0, zoekAantal.value))
const zoekBereikTekst = computed(() => {
	const d = (x) => `${x.getUTCDate()}-${x.getUTCMonth() + 1}-${x.getUTCFullYear()}`
	const aantal = zoekTreffers.value.length
	const bereik = t('Gezocht van {van} tot {tot}', { van: d(alleenKomend.value ? nu.value : zoekPeriode.value.van), tot: d(plusDagen(zoekPeriode.value.tot, -1)) })
	return `${Math.min(aantal, zoekAantal.value)}${aantal > zoekAantal.value ? ' / ' + aantal : ''} · ${bereik}`
})

/* ------------------------------ navigatie ------------------------------ */

/**
 * @param {number} richting -1 of 1
 */
function blader(richting) {
	sluitZwevend()
	zoekterm.value = ''
	const c = staat.cursor
	if (staat.weergave === 'dag') {
		staat.cursor = plusDagen(c, richting)
	} else if (['werkweek', 'week'].includes(staat.weergave)) {
		staat.cursor = plusDagen(c, 7 * richting)
	} else if (staat.weergave === 'maand') {
		staat.cursor = plusMaanden(c, richting)
	} else {
		staat.cursor = plusDagen(c, LIJST_DAGEN * richting)
	}
}

/**
 * Terug naar vandaag.
 */
function vandaag() {
	kiesDag(nuWand())
}

/**
 * @param {string} weergave 'dag' | 'werkweek' | 'week' | 'maand' | 'lijst'
 */
function kiesWeergave(weergave) {
	sluitZwevend()
	zoekterm.value = ''
	zetWeergave(weergave)
}

/**
 * Dag gekozen in de mini-kalender: de weergave blijft gelijk.
 *
 * @param {Date} dag wand-datum
 */
function kiesDag(dag) {
	if (staat.weergave === 'werkweek' && weekdagIndex(dag) >= 5) {
		naarDag(dag)
		return
	}
	sluitZwevend()
	zoekterm.value = ''
	staat.cursor = beginVanDag(dag)
}

/**
 * Dagnummer aangeklikt: open die dag in de dagweergave.
 *
 * @param {Date} dag wand-datum
 */
function naarDag(dag) {
	sluitZwevend()
	zoekterm.value = ''
	staat.cursor = beginVanDag(dag)
	// Tijdelijke sprong: niet bewaren als vaste weergave
	zetWeergave('dag', { bewaar: false })
}

/**
 * Sluit kaartjes die boven het raster zweven.
 */
function sluitZwevend() {
	klik.dubbel()
	snel.value = null
	kaart.value = null
}

/* ------------------------------ aanmaken ------------------------------ */

/**
 * @param {object} tijd { start, eind, heleDag }
 * @param {Date} tijd.start begin (wand-datum)
 * @param {Date} tijd.eind einde (wand-datum)
 * @param {boolean} tijd.heleDag hele-dag-afspraak
 * @return {object} leeg concept
 */
function leegConcept({ start, eind, heleDag }) {
	return {
		titel: '',
		locatie: '',
		beschrijving: '',
		kleur: '',
		transp: 'OPAQUE',
		heleDag,
		start,
		eind,
		rrule: '',
		herinneringen: heleDag ? [] : [600],
		deelnemers: [],
		onlineMeeting: false,
		agendaUrl: standaardAgenda()?.url || '',
	}
}

/**
 * Klik of sleep in het raster: snel-aanmaken-kaartje.
 *
 * @param {object} keuze { start, eind, heleDag, anker }
 */
function openSnel(keuze) {
	kaart.value = null
	if (!schrijfbareAgendas.value.length) {
		meld(t('Je hebt geen agenda waarin je afspraken kunt maken.'), null, true)
		return
	}
	snel.value = { sleutel: ++teller, concept: leegConcept(keuze), anker: keuze.anker }
}

/**
 * @param {object} concept gegevens uit het kaartje
 */
async function bewaarSnel(concept) {
	if (await maakAan(concept, concept.agendaUrl)) {
		snel.value = null
	}
}

/**
 * "Meer opties": ga met wat al ingevuld is naar het volledige scherm.
 *
 * @param {object} concept gegevens uit het kaartje
 */
async function meerOpties(concept) {
	if (!await magBewerkWeg()) {
		return
	}
	snel.value = null
	bewerk.value = { sleutel: ++teller, concept, voorkomen: null, agendas: schrijfbareAgendas.value }
}

/**
 * "Nieuw": volledig scherm, op de gekozen dag, vanaf het eerstvolgende halve uur.
 */
async function nieuw() {
	if (!schrijfbareAgendas.value.length || !await magBewerkWeg()) {
		return
	}
	sluitZwevend()
	const nuMin = nu.value.getUTCHours() * 60 + nu.value.getUTCMinutes()
	const beginMin = Math.min(23 * 60, Math.ceil((nuMin + 1) / 30) * 30)
	const dag = staat.weergave === 'werkweek' && weekdagIndex(staat.cursor) >= 5 ? periode.value.van : staat.cursor
	const startTijd = new Date(dag.getTime() + beginMin * MINUUT_MS)
	bewerk.value = {
		sleutel: ++teller,
		concept: leegConcept({ start: startTijd, eind: new Date(startTijd.getTime() + 60 * MINUUT_MS), heleDag: false }),
		voorkomen: null,
		agendas: schrijfbareAgendas.value,
	}
}

/**
 * Mag het open bewerkscherm weg? Vraagt bij wijzigingen eerst (Opslaan / Niet opslaan / Verder bewerken).
 *
 * @return {Promise<boolean>} true als er geen open scherm meer in de weg zit
 */
async function magBewerkWeg() {
	if (!bewerk.value) {
		return true
	}
	if (bewerkscherm.value && !await bewerkscherm.value.magSluiten(bewaarBewerk)) {
		return false
	}
	bewerk.value = null
	return true
}

/* ------------------------------ bekijken, wijzigen, verwijderen ------------------------------ */

/**
 * @param {object} v voorkomen
 * @param {object} anker rechthoek van de aangeklikte afspraak
 */
function toonKaart(v, anker) {
	snel.value = null
	kaart.value = { v, anker: { left: anker.left, right: anker.right, top: anker.top, bottom: anker.bottom } }
}

/**
 * Enkelklik op een afspraak: de detailkaart. Bij een bewerkbare afspraak wacht
 * de kaart heel even, zodat hij bij een dubbelklik niet eerst opflitst.
 *
 * @param {object} v voorkomen
 * @param {object} anker rechthoek van de aangeklikte afspraak
 */
function openKaart(v, anker) {
	klik.enkel(() => toonKaart(v, anker), !v.bewerkbaar)
}

/**
 * Dubbelklik (of Enter) op een afspraak: direct het bewerkscherm. Een afspraak
 * die je niet mag bewerken toont de detailkaart.
 *
 * @param {object} v voorkomen
 * @param {object} anker rechthoek van de aangeklikte afspraak
 */
function openBewerk(v, anker) {
	klik.dubbel()
	if (!v.bewerkbaar) {
		toonKaart(v, anker)
		return
	}
	snel.value = null
	bewerkVoorkomen(v)
}

/**
 * @param {object} v voorkomen
 */
async function bewerkVoorkomen(v) {
	if (!v.bewerkbaar || !await magBewerkWeg()) {
		return
	}
	kaart.value = null
	bewerk.value = {
		sleutel: ++teller,
		concept: { ...conceptVan(v), onlineMeeting: false, agendaUrl: v.agenda.url },
		voorkomen: v,
		agendas: schrijfbareAgendas.value,
	}
}

/**
 * Stel een keuzevraag in een dialoog.
 *
 * @param {string} vraag titel van de dialoog
 * @param {Array<{id: string, label: string}>} opties keuzes; de eerste is vooraf gekozen
 * @return {Promise<string|null>} id van de keuze, of null bij annuleren
 */
function vraagKeuze(vraag, opties) {
	return new Promise((resolve) => {
		reeksVraag.value = {
			titel: vraag,
			opties,
			klaar: (keuze) => {
				reeksVraag.value = null
				resolve(keuze)
			},
		}
	})
}

/**
 * Vraag op welk deel van een reeks de handeling slaat.
 *
 * @param {string} vraag titel van de dialoog
 * @param {string[]} opties toegestane keuzes
 * @return {Promise<string|null>} 'deze' | 'volgende' | 'alle', of null bij annuleren
 */
function vraagBereik(vraag, opties) {
	const labels = { deze: t('Alleen deze afspraak'), volgende: t('Deze en volgende afspraken'), alle: t('Alle afspraken') }
	return vraagKeuze(vraag, opties.map((id) => ({ id, label: labels[id] })))
}

/**
 * @param {object} concept gegevens uit het bewerkscherm
 */
async function bewaarBewerk(concept) {
	const v = bewerk.value.voorkomen
	let gelukt
	if (!v) {
		gelukt = await maakAan(concept, concept.agendaUrl)
	} else if (!v.herhalend) {
		gelukt = await wijzig(v, concept, 'alle')
	} else if (v.isUitzondering) {
		gelukt = await wijzig(v, concept, 'deze')
	} else {
		// bij een gewijzigde herhaling of een andere agenda is "alleen deze" niet zinvol
		// (één voorkomen kan niet in een andere agenda staan dan de reeks, AG8)
		const regelGewijzigd = (concept.rrule || '') !== (v.reeksRegel || '')
		const andereAgenda = Boolean(concept.agendaUrl) && concept.agendaUrl !== v.agenda.url
		const bereik = await vraagBereik(t('Herhalende afspraak bewerken'), regelGewijzigd || andereAgenda ? ['volgende', 'alle'] : ['deze', 'volgende', 'alle'])
		if (!bereik) {
			return
		}
		gelukt = await wijzig(v, concept, bereik)
	}
	if (gelukt) {
		bewerk.value = null
	}
	return gelukt
}

/**
 * Afspraak versleept of verlengd.
 *
 * @param {object} v voorkomen
 * @param {Date} startTijd nieuw begin (wand)
 * @param {Date} eindTijd nieuw einde (wand)
 */
async function verplaats(v, startTijd, eindTijd) {
	sluitZwevend()
	if (!v.bewerkbaar) {
		return
	}
	const concept = { ...conceptVan(v), start: startTijd, eind: eindTijd, agendaUrl: v.agenda.url }
	let bereik = 'alle'
	if (v.herhalend) {
		bereik = v.isUitzondering ? 'deze' : await vraagBereik(t('Herhalende afspraak verplaatsen'), ['deze', 'volgende', 'alle'])
		if (!bereik) {
			return
		}
	}
	await wijzig(v, concept, bereik)
}

/**
 * @param {object} v voorkomen
 */
async function verwijderVoorkomen(v) {
	if (!v || !v.verwijderbaar) {
		return
	}
	let bereik = 'alle'
	if (v.herhalend) {
		bereik = await vraagBereik(t('Herhalende afspraak verwijderen'), ['deze', 'volgende', 'alle'])
		if (!bereik) {
			return
		}
	}
	let gesprekWeg = false
	// Uitnodiging van een ander: verwijderen laat de server de organisator een afwijzing sturen.
	// Eerst vragen of dat de bedoeling is (AG4); standaard gekozen: niet verwijderen.
	// Al geweigerd: dan stil verwijderen, de organisator weet het al.
	const bericht = verwijderBericht(v, bereik)
	let stil = bericht === 'stil'
	if (bericht === 'vraag' || bericht === 'vraagStil') {
		const organisator = v.organisator?.naam || v.organisator?.email || t('de organisator')
		const keuze = await vraagKeuze(t('Uitnodiging van {organisator} verwijderen?', { organisator }), [
			{ id: 'niet', label: t('Niet verwijderen') },
			...(bericht === 'vraag' ? [{ id: 'afmelden', label: t('Verwijderen en {organisator} laten weten dat je niet komt', { organisator }) }] : []),
			{ id: 'stil', label: t('Verwijderen zonder bericht') },
		])
		if (!keuze || keuze === 'niet') {
			return
		}
		stil = keuze !== 'afmelden'
	}
	const metTalk = bereik === 'alle' && v.bewerkbaar && staat.talk && meetingLink(v)
	// Met deelnemers is verwijderen niet ongedaan te maken (de annuleringen zijn dan al weg): eerst vragen.
	// Standaard gekozen: niet verwijderen. Hoort er ook een online meeting bij, dan in hetzelfde venster.
	const ik = staat.mijnAdressen
	const gasten = v.bewerkbaar ? (v.deelnemers || []).filter((d) => !ik.includes((d.email || '').toLowerCase())).length : 0
	if (gasten > 0) {
		const opties = [{ id: 'niet', label: t('Niet verwijderen') }]
		if (metTalk) {
			opties.push({ id: 'laten', label: t('Verwijderen en annuleren, Talk-gesprek laten staan') })
			opties.push({ id: 'weg', label: t('Verwijderen en annuleren, Talk-gesprek ook verwijderen') })
		} else {
			opties.push({ id: 'laten', label: t('Verwijderen en annuleren') })
		}
		const keuze = await vraagKeuze(t('Afspraak verwijderen en {n} deelnemer(s) een annulering sturen?', { n: gasten }), opties)
		if (!keuze || keuze === 'niet') {
			return
		}
		gesprekWeg = keuze === 'weg'
	} else if (metTalk) {
		// Hoort er een online meeting bij en verdwijnt de hele afspraak? Vraag dan
		// of het Talk-gesprek ook weg mag. Standaard blijft het staan.
		const keuze = await vraagKeuze(t('Afspraak met online meeting verwijderen'), [
			{ id: 'laten', label: t('Talk-gesprek laten staan') },
			{ id: 'weg', label: t('Talk-gesprek ook verwijderen') },
		])
		if (!keuze) {
			return
		}
		gesprekWeg = keuze === 'weg'
	}
	if (await verwijder(v, bereik, gesprekWeg, { stil })) {
		kaart.value = null
		bewerk.value = null
	}
}

/**
 * @param {object} v voorkomen
 * @param {string} status ACCEPTED | TENTATIVE | DECLINED
 */
async function beantwoord(v, status) {
	if (await antwoord(v, status)) {
		kaart.value = null
	}
}

/**
 * Draai de laatste handeling terug.
 */
function maakOngedaan() {
	const terug = staat.melding?.ongedaan
	staat.melding = null
	terug?.()
}

/* ------------------------------ sneltoetsen ------------------------------ */

/**
 * @param {KeyboardEvent} e toetsaanslag
 */
function opToets(e) {
	// Alleen de actieve weergave luistert naar sneltoetsen
	if (schil.actief !== 'agenda') {
		return
	}
	if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) {
		return
	}
	const doel = e.target
	const typt = doel instanceof HTMLElement && (doel.isContentEditable
		|| ['TEXTAREA', 'SELECT'].includes(doel.tagName)
		|| (doel.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(doel.type)))
	if (e.key === 'Escape') {
		if (reeksVraag.value || hulpOpen.value) {
			return
		}
		if (bewerk.value) {
			bewerkscherm.value?.sluit()
			return
		}
		if (snel.value || kaart.value) {
			sluitZwevend()
		} else if (zoekterm.value) {
			zoekterm.value = ''
		}
		return
	}
	if (typt || bewerk.value || reeksVraag.value || hulpOpen.value) {
		return
	}
	// Alleen Delete (niet Backspace): één verkeerde toets mag geen afspraak weggooien
	if (kaart.value && (e.key === 'e' || e.key === 'Delete')) {
		e.preventDefault()
		if (e.key === 'e') {
			bewerkVoorkomen(kaart.value.v)
		} else {
			verwijderVoorkomen(kaart.value.v)
		}
		return
	}
	const acties = {
		d: () => kiesWeergave('dag'),
		w: () => kiesWeergave('week'),
		x: () => kiesWeergave('werkweek'),
		m: () => kiesWeergave('maand'),
		a: () => kiesWeergave('lijst'),
		t: vandaag,
		c: nieuw,
		j: () => blader(1),
		k: () => blader(-1),
		n: () => blader(1),
		p: () => blader(-1),
		ArrowRight: () => blader(1),
		ArrowLeft: () => blader(-1),
		'/': () => bovenbalk.value?.focusZoek(),
		'?': () => {
			hulpOpen.value = true
		},
	}
	const actie = acties[e.key.length === 1 ? e.key.toLowerCase() : e.key]
	if (actie) {
		e.preventDefault()
		actie()
	}
}

/* ------------------------------ adresbalk ------------------------------ */

/**
 * Lees weergave en datum uit het adres (bijv. …#/agenda/week/2026-11-13).
 */
function leesAdres() {
	const [app, weergave, datum, start, encoded] = (window.location.hash || '').replace(/^#\/?/, '').split('/')
	if (app !== 'agenda') {
		return
	}
	if (['dag', 'werkweek', 'week', 'maand', 'lijst'].includes(weergave)) {
		staat.weergave = weergave
	}
	const dag = leesIsoDatum(datum)
	if (dag) {
		staat.cursor = dag
		// Only match My day links against objects already returned by the user's DAV calendar.
		// Never use a fragment as a DAV request URL.
		if (/^-?\d{1,15}$/.test(start) && encoded && encoded.length < 4096) {
			try {
				return { href: decodeURIComponent(encoded), begin: new Date(Number(start)).toISOString() }
			} catch { /* A malformed link still opens the selected day. */ }
		}
	}
}

// A reused pane may already show Calendar when a different day is selected in OneSpace.
function volgAdres(event) {
	const match = /^#\/agenda\/(dag|werkweek|week|maand|lijst)\/(\d{4}-\d{2}-\d{2})$/.exec(new URL(event.newURL).hash)
	if (match && schil.actief === 'agenda' && (staat.weergave !== match[1] || isoDatum(staat.cursor) !== match[2])) {
		naarAgenda({ weergave: match[1], dag: match[2] })
	}
}

/**
 * Zet weergave en datum in het adres (alleen als de agenda zichtbaar is).
 */
function schrijfAdres() {
	if (schil.actief === 'agenda') {
		zetHash(`#/agenda/${staat.weergave}/${isoDatum(staat.cursor)}`)
	}
}
watch(() => [staat.weergave, staat.cursor.getTime(), schil.actief], schrijfAdres)

/**
 * Verzoek vanuit Mail: naar een dag springen of een nieuwe afspraak openen.
 *
 * @param {object|null} verzoek { dag, weergave, nieuw }
 */
async function voerVerzoekUit(verzoek) {
	if (!verzoek) {
		return
	}
	// Een open afspraak niet stil weggooien: eerst vragen (Opslaan / Niet opslaan / Verder bewerken).
	// Bij doorwerken vervalt het verzoek en blijft de agenda met de open afspraak in beeld.
	if (!await magBewerkWeg() || verzoek.n !== schil.verzoek?.n || schil.actief !== 'agenda') {
		return
	}
	sluitZwevend()
	zoekterm.value = ''
	if (verzoek.weergave) {
		// Sprong vanuit Mail: tijdelijk, niet als vaste weergave bewaren
		zetWeergave(verzoek.weergave, { bewaar: false })
	}
	const dag = leesIsoDatum(verzoek.dag)
	if (dag) {
		staat.cursor = dag
	}
	const g = verzoek.nieuw
	if ((verzoek.plan || g) && !schrijfbareAgendas.value.length) {
		meld(t('Je hebt geen agenda waarin je afspraken kunt maken.'), null, true)
		return
	}
	if (verzoek.plan && dag) {
		const start = leesIsoDatum(verzoek.dag, verzoek.plan.tijd || '09:00')
		const eind = new Date(+start + (verzoek.plan.duur || 30) * MINUUT_MS)
		bewerk.value = {
			sleutel: ++teller,
			concept: leegConcept({ start, eind, heleDag: false }),
			voorkomen: null,
			agendas: schrijfbareAgendas.value,
		}
	}
	if (g) {
		const wand = (d) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()))
		const concept = leegConcept({ start: wand(g.begin), eind: wand(g.einde), heleDag: false })
		concept.titel = g.titel || ''
		concept.locatie = g.locatie || ''
		concept.beschrijving = g.beschrijving || ''
		bewerk.value = { sleutel: ++teller, concept, voorkomen: null, agendas: schrijfbareAgendas.value }
	}
	schrijfAdres()
	if (verzoek.open?.uid) {
		await openUitVerzoek(verzoek.open)
	}
}

/**
 * Open het detailkaartje van een afspraak uit Mail (Vandaag-paneel). Niet gevonden: alleen de dag.
 *
 * @param {{uid: string, begin: string}} open UID en begin (ISO) van de afspraak
 */
async function openUitVerzoek(open) {
	const verzoek = schil.verzoek?.n
	const van = periode.value.van
	await zorgVoorPeriode(periode.value.van, periode.value.tot)
	if (schil.verzoek?.n !== verzoek || schil.actief !== 'agenda' || +van !== +periode.value.van || bewerk.value) {
		return
	}
	const begin = Date.parse(open.begin)
	const kandidaten = voorkomens(periode.value.van, periode.value.tot)
		.filter((v) => open.href ? v.href === open.href : v.uid === open.uid && (!open.agendaUrl || v.agenda.url === open.agendaUrl))
	if (!kandidaten.length) {
		return
	}
	const wand = Number.isFinite(begin) ? utcNaarWandMs(begin, staat.tz) : 0
	const v = kandidaten.reduce((a, b) => (Math.abs(b.wandStart - wand) < Math.abs(a.wandStart - wand) ? b : a))
	await nextTick()
	const el = document.querySelector(`.schil__weergave--agenda [data-sleutel="${CSS.escape(v.sleutel)}"]`)
	el?.scrollIntoView({ block: 'center' })
	const r = el?.getBoundingClientRect() || { left: window.innerWidth / 2, right: window.innerWidth / 2, top: 120, bottom: 120 }
	toonKaart(v, r)
}
let gestart = false
watch(() => schil.verzoek?.n, () => {
	if (gestart) {
		voerVerzoekUit(schil.verzoek)
	}
})
// Iets in Mail heeft de agenda gewijzigd (bijv. een uitnodiging geaccepteerd): meteen verversen.
// Op eigen seintjes (bron 'agenda') niet, dan zou elke wijziging dubbel laden.
watch(() => agendaVerversen.teller, () => {
	if (agendaVerversen.bron !== 'agenda') {
		ververs()
	}
})

const gevraagd = computed(() => zoekActief.value ? zoekPeriode.value : periode.value)
watch(gevraagd, ({ van, tot }) => zorgVoorPeriode(van, tot))
/** Vernieuw de agenda's en controleer ook de huidige periode opnieuw. */
async function opnieuw() {
	await ververs()
	await zorgVoorPeriode(gevraagd.value.van, gevraagd.value.tot)
}
watch(zoekActief, (actief) => {
	if (actief) {
		sluitZwevend()
	} else {
		alleenKomend.value = false
	}
})

/* ------------------------------ verversen ------------------------------ */

let klok = null
let verversKlok = null
let laatstVerverst = Date.now()

/**
 * Haal wijzigingen van elders op, tenzij de gebruiker ergens mee bezig is.
 */
function verversRustig() {
	if (document.hidden || window.frameElement?.inert || document.body.classList.contains('wp-overlaid') || schil.actief !== 'agenda' || !gestart || staat.laden
		|| snel.value || bewerk.value || reeksVraag.value || document.body.classList.contains('bfa-sleept')) {
		return
	}
	if (Date.now() - laatstVerverst < 60 * 1000) {
		return
	}
	laatstVerverst = Date.now()
	ververs()
}

watch(() => schil.actief, verversRustig)

onMounted(async () => {
	const expliciet = /^#\/agenda\/(dag|werkweek|week|maand|lijst)(\/|$)/.test(window.location.hash)
	const selected = leesAdres()
	schrijfAdres()
	window.addEventListener('hashchange', volgAdres)
	window.addEventListener('keydown', opToets)
	window.addEventListener('focus', verversRustig)
	klok = setInterval(() => {
		nu.value = nuWand()
	}, 30 * 1000)
	verversKlok = setInterval(verversRustig, 5 * 60 * 1000)
	// Respecteer een rechtstreeks geopende link. De compacte maand toont
	// de afspraken onder het raster en blijft ook op een telefoon bruikbaar.
	if (!expliciet && window.matchMedia?.('(max-width: 600px)').matches && ['werkweek', 'week'].includes(staat.weergave)) {
		zetWeergave('dag', { bewaar: false })
	}
	await start(gevraagd.value.van, gevraagd.value.tot)
	gestart = true
	zorgVoorPeriode(gevraagd.value.van, gevraagd.value.tot)
	// Verzoek dat al klaarstond voordat de agenda geladen was (agenda's zijn nu bekend)
	if (schil.verzoek && schil.actief === 'agenda') {
		voerVerzoekUit(schil.verzoek)
	} else if (selected && schil.actief === 'agenda') {
		await openUitVerzoek(selected)
	}
	schrijfAdres()
})
onBeforeUnmount(() => {
	window.removeEventListener('hashchange', volgAdres)
	window.removeEventListener('keydown', opToets)
	window.removeEventListener('focus', verversRustig)
	clearInterval(klok)
	clearInterval(verversKlok)
})
</script>

<style scoped lang="scss">
.hoofd__plus {
	display: none;
}

/* Als Nextcloud de zijbalk inklapt blijft een nieuwe afspraak bereikbaar. */
@media (max-width: 1024px) {
	.hoofd__plus {
		display: flex;
		align-items: center;
		justify-content: center;
		position: absolute;
		inset-inline-end: 16px;
		bottom: 16px;
		z-index: 25;
		width: 56px;
		height: 56px;
		min-height: 0;
		margin: 0;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: var(--color-primary-element);
		color: var(--color-primary-element-text);
		box-shadow: 0 2px 8px rgba(0, 0, 0, .3);
		cursor: pointer;
	}

	.hoofd .hoofd__plus:is(:hover, :focus) {
		background: var(--color-primary-element-hover, var(--color-primary-element));
		color: var(--color-primary-element-text);
	}
}

.zij {
	padding: 12px 8px 24px;
	box-sizing: border-box;

	&__nieuw {
		margin: 0 4px 16px;
		width: calc(100% - 8px);
		min-height: 44px;
		border-radius: var(--mp-hoek);
	}

	&__kop {
		margin: 12px 10px 6px;
		padding-top: 16px;
		border-top: 1px solid var(--mp-lijn);
		color: var(--mp-neven);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: .06em;
		text-transform: uppercase;
	}

	&__agendas {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	&__agenda {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 36px;
		padding: 0 12px;
		border-radius: var(--border-radius-large);
		cursor: pointer;

		&:hover {
			background: var(--color-background-hover);
		}
	}

	&__vink {
		appearance: none;
		flex: none;
		width: 18px;
		height: 18px;
		min-height: 0;
		margin: 0;
		padding: 0;
		border: 2px solid var(--kleur);
		border-radius: 4px;
		background: transparent;
		cursor: pointer;
		position: relative;

		&:checked {
			background: var(--kleur);

			&::after {
				content: '';
				position: absolute;
				left: 4px;
				top: 0;
				width: 5px;
				height: 10px;
				border: solid #fff;
				border-width: 0 2px 2px 0;
				transform: rotate(45deg);
				filter: drop-shadow(0 0 1px rgba(0, 0, 0, 0.6));
			}
		}

		&:focus-visible {
			outline: 2px solid var(--color-main-text);
			outline-offset: 2px;
		}
	}

	&__naam {
		flex: 1;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&__slot {
		color: var(--color-text-maxcontrast);
	}

	&__agendas li {
		display: flex;
		align-items: center;

		.zij__agenda {
			flex: 1;
			min-width: 0;
		}

		&:hover .zij__delen, .zij__delen:focus-visible {
			opacity: 1;
		}
	}

	&__tekst {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}

	&__door {
		font-size: 12px;
		color: var(--color-text-maxcontrast);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&__delen {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		min-height: 0;
		margin: 0 4px 0 0;
		padding: 0;
		border: 0;
		border-radius: var(--border-radius-large);
		background: transparent;
		color: var(--color-text-maxcontrast);
		opacity: 0.6;
		cursor: pointer;

		&:hover {
			background: var(--color-background-hover);
			color: var(--color-main-text);
		}

		&--aan {
			opacity: 1;
			color: var(--color-primary-element);
		}
	}

	&__uitleg {
		margin: 4px 0 8px;
		font-size: 13px;
		color: var(--color-text-maxcontrast);
	}

}

.hoofd {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	container: agendahoofd / inline-size;

	&__vlak {
		position: relative;
		flex: 1 1 auto;
		min-height: 0;
	}

	&__fout,
	&__zoekbereik {
		display: flex;
		align-items: center;
		gap: 6px;
		justify-content: space-between;
		flex-wrap: wrap;
		margin: 0;
		padding: 6px 16px;
		background: var(--mp-papier);
		border-bottom: 1px solid var(--mp-lijn);
		color: var(--mp-neven);
		font-size: 13px;
		span { flex: 1 1 160px; }
		button[aria-pressed=true] { background: var(--mp-keuze); color: var(--mp-inkt); }
	}

	&__fout { background: var(--color-background-hover); color: var(--mp-inkt); }
}

.toetsen {
	width: 100%;
	margin-bottom: 12px;

	td {
		padding: 4px 8px;
	}

	td:first-child {
		white-space: nowrap;
		width: 1%;
	}

	kbd {
		display: inline-block;
		min-width: 22px;
		padding: 1px 6px;
		text-align: center;
		border: 1px solid var(--color-border-dark);
		border-bottom-width: 2px;
		border-radius: 6px;
		background: var(--color-background-hover);
		font-family: inherit;
		font-size: 13px;
	}
}

.melding {
	position: fixed;
	z-index: 10100;
	left: 50%;
	transform: translateX(-50%);
	bottom: 24px;
	width: max-content;
	max-width: min(560px, calc(100vw - 48px));
	display: flex;
	align-items: center;
	gap: 14px;
	padding: 10px 12px 10px 18px;
	border-radius: var(--border-radius-large);
	background: var(--color-main-text);
	color: var(--color-main-background);
	box-shadow: 0 4px 18px var(--color-box-shadow);

	&--fout {
		background: var(--color-element-error, #db0606);
		color: #fff;
	}

	button {
		all: unset;
		cursor: pointer;
		font-weight: 700;
		padding: 4px 8px;
		border-radius: 6px;
		white-space: nowrap;

		&:hover,
		&:focus-visible {
			background: color-mix(in srgb, currentColor 18%, transparent);
		}
	}
}
</style>
