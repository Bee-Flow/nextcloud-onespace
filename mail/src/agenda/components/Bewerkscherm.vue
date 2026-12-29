<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Volledig bewerkscherm voor een afspraak. -->
<template>
	<div
		class="bewerk"
		role="dialog"
		:aria-label="t('Afspraak bewerken')"
		tabindex="-1"
		@keydown.esc.stop="sluit"
		@keydown.ctrl.enter.prevent="bewaar"
		@keydown.meta.enter.prevent="bewaar">
		<form class="bewerk__vorm" @submit.prevent="bewaar">
			<div class="bewerk__kop">
				<NcButton
					variant="tertiary"
					:aria-label="t('Sluiten zonder opslaan')"
					:title="t('Sluiten (Esc)')"
					@click="sluit">
					<template #icon>
						<IconSluit :size="22" />
					</template>
				</NcButton>
				<input
					ref="titelveld"
					v-model="c.titel"
					type="text"
					class="bewerk__titel"
					:placeholder="t('Titel toevoegen')"
					:aria-label="t('Titel')"
					maxlength="250">
				<NcButton
					variant="primary"
					type="submit"
					:disabled="bezig || !geldig"
					:title="t('Opslaan (Ctrl+Enter)')">
					{{ t('Opslaan') }}
				</NcButton>
				<NcButton
					v-if="voorkomen && voorkomen.verwijderbaar"
					variant="tertiary"
					:aria-label="t('Afspraak verwijderen')"
					:title="t('Verwijderen')"
					@click="$emit('verwijder')">
					<template #icon>
						<IconVerwijder :size="20" />
					</template>
				</NcButton>
			</div>

			<div class="bewerk__tijd">
				<IconKlok class="bewerk__klok" :size="20" />
				<DatumVeld :label="t('Begindatum')" :modelValue="isoDatum(c.start)" @update:modelValue="zetStartDatum" />
				<TijdVeld
					v-if="!c.heleDag"
					:label="t('Begintijd')"
					:modelValue="isoTijd(c.start)"
					@ongeldig="startFout = $event"
					@update:modelValue="zetStartTijd" />
				<span>{{ t('tot') }}</span>
				<TijdVeld
					v-if="!c.heleDag"
					:label="t('Eindtijd')"
					:modelValue="isoTijd(c.eind)"
					@ongeldig="eindFout = $event"
					@update:modelValue="zetEindTijd" />
				<DatumVeld :label="t('Einddatum')" :modelValue="isoDatum(eindDatum)" @update:modelValue="zetEindDatum" />
				<span class="bewerk__zone">{{ zoneNaam }}</span>
			</div>
			<p v-if="!geldig" class="bewerk__fout" role="alert">
				{{ startFout || eindFout ? t('Voer een geldige tijd in, bijvoorbeeld 14:30.') : t('Het einde ligt vóór het begin.') }}
			</p>
			<TijdAdvies
				v-else-if="!c.heleDag && dagAfspraken"
				class="bewerk__advies"
				:concept="c"
				:afspraken="dagAfspraken"
				:sleutel="voorkomen?.sleutel"
				@kies="neemAdviesOver" />
			<div class="bewerk__tijd bewerk__tijd--opties">
				<label class="bewerk__vink">
					<input type="checkbox" :checked="c.heleDag" @change="zetHeleDag($event.target.checked)">
					{{ t('Hele dag') }}
				</label>
				<label v-if="!c.heleDag" class="bewerk__duur">
					{{ t('Duur') }}
					<select
						data-agenda="duur"
						:value="duur"
						:disabled="!geldig"
						@change="kiesDuur($event.target.value)">
						<option v-if="!duren.includes(duur)" :value="duur">{{ duur > 0 ? t('{aantal} min', { aantal: duur }) : t('Aangepast') }}</option>
						<option v-for="minuten in duren" :key="minuten" :value="minuten">{{ t('{aantal} min', { aantal: minuten }) }}</option>
					</select>
				</label>
				<select
					class="bewerk__herhaling"
					:aria-label="t('Herhaling')"
					:value="herhaalKeuze"
					:disabled="alleenDezeUitzondering"
					@change="zetHerhaling($event.target.value)">
					<option v-for="k in herhaalKeuzes" :key="k.id" :value="k.id">
						{{ k.label }}
					</option>
					<option value="aangepast">
						{{ herhaalKeuze === 'aangepast' && c.rrule ? t('Aangepast: {regel}', { regel: beschrijfRegel(c.rrule, c.start, ruleZone) }) : t('Aangepast…') }}
					</option>
				</select>
			</div>
			<p v-if="alleenDezeUitzondering" class="bewerk__hint">
				{{ t('Dit is een aangepast voorkomen van een reeks; de herhaling wijzig je via een ander voorkomen.') }}
			</p>

			<fieldset v-if="herhaalKeuze === 'aangepast' && aangepast" class="bewerk__aangepast">
				<legend>{{ t('Aangepaste herhaling') }}</legend>
				<div class="bewerk__regel">
					<span>{{ t('Herhaal elke') }}</span>
					<input
						v-model.number="aangepast.interval"
						type="number"
						min="1"
						max="99"
						:aria-label="t('Interval')"
						@change="pasAangepastToe">
					<select v-model="aangepast.freq" :aria-label="t('Eenheid')" @change="pasAangepastToe">
						<option value="DAILY">
							{{ aangepast.interval > 1 ? t('dagen') : t('dag') }}
						</option>
						<option value="WEEKLY">
							{{ aangepast.interval > 1 ? t('weken') : t('week') }}
						</option>
						<option value="MONTHLY">
							{{ aangepast.interval > 1 ? t('maanden') : t('maand') }}
						</option>
						<option value="YEARLY">
							{{ aangepast.interval > 1 ? t('jaren') : t('jaar') }}
						</option>
					</select>
				</div>
				<div v-if="aangepast.freq === 'WEEKLY'" class="bewerk__regel">
					<span>{{ t('Op') }}</span>
					<button
						v-for="(code, i) in DAGCODES"
						:key="code"
						type="button"
						class="bewerk__dag"
						:class="{ 'bewerk__dag--aan': aangepast.dagen.includes(code) }"
						:aria-pressed="aangepast.dagen.includes(code)"
						:aria-label="WEEKDAGEN_LANG[i]"
						:title="WEEKDAGEN_LANG[i]"
						@click="schakelDag(code)">
						{{ WEEKDAGEN_KORT[i] }}
					</button>
				</div>
				<div v-if="aangepast.freq === 'MONTHLY'" class="bewerk__regel">
					<select v-model="aangepast.maandModus" :aria-label="t('Dag van de maand')" @change="pasAangepastToe">
						<option value="dag">
							{{ t('Op dag') }} {{ c.start.getUTCDate() }}
						</option>
						<option value="weekdag">
							{{ t('Op de') }} {{ RANGTELWOORD[Math.min(4, weekVanMaand(c.start))] }} {{ WEEKDAGEN_LANG[weekdagIndex(c.start)] }}
						</option>
						<option value="laatste">
							{{ t('Op de laatste') }} {{ WEEKDAGEN_LANG[weekdagIndex(c.start)] }}
						</option>
					</select>
				</div>
				<div class="bewerk__regel">
					<span>{{ t('Eindigt') }}</span>
					<select v-model="aangepast.einde" :aria-label="t('Einde van de herhaling')" @change="pasAangepastToe">
						<option value="nooit">
							{{ t('nooit') }}
						</option>
						<option value="op">
							{{ t('op datum') }}
						</option>
						<option value="na">
							{{ t('na aantal keer') }}
						</option>
					</select>
					<DatumVeld
						v-if="aangepast.einde === 'op'"
						v-model="aangepast.tot"
						:label="t('Einddatum van de herhaling')"
						@update:modelValue="pasAangepastToe" />
					<template v-if="aangepast.einde === 'na'">
						<input
							v-model.number="aangepast.aantal"
							type="number"
							min="1"
							max="999"
							:aria-label="t('Aantal keer')"
							@change="pasAangepastToe">
						<span>{{ t('keer') }}</span>
					</template>
				</div>
			</fieldset>

			<div
				v-if="talk || gesprek"
				class="bewerk__meeting"
				:class="{ 'bewerk__meeting--aan': gesprek || c.onlineMeeting }">
				<IconVideo :size="24" class="bewerk__meetingicoon" />
				<div class="bewerk__meetinginhoud">
					<template v-if="gesprek">
						<strong>{{ t('Online meeting') }}</strong>
						<a
							class="bewerk__meetinglink"
							:href="gesprek"
							target="_blank"
							rel="noopener">{{ gesprek }}</a>
						<div class="bewerk__meetingknoppen">
							<NcButton
								variant="primary"
								:href="gesprek"
								target="_blank"
								rel="noopener">
								{{ t('Deelnemen') }}
							</NcButton>
							<NcButton @click="kopieer(gesprek)">
								<template #icon>
									<IconKopieer :size="18" />
								</template>
								{{ t('Kopieer link') }}
							</NcButton>
							<NcButton variant="tertiary" @click="verwijderGesprek">
								{{ t('Verwijder online meeting') }}
							</NcButton>
						</div>
					</template>
					<template v-else>
						<NcCheckboxRadioSwitch
							type="switch"
							:modelValue="c.onlineMeeting"
							@update:modelValue="zetMeeting">
							{{ t('Online meeting toevoegen') }}
						</NcCheckboxRadioSwitch>
						<p v-if="c.onlineMeeting" class="bewerk__meetingtekst">
							{{ t('Er wordt een Talk-link toegevoegd bij het opslaan; het gesprek krijgt de titel van de afspraak.') }}
						</p>
						<p v-else-if="gesprekVerwijderd" class="bewerk__meetingtekst">
							{{ t('De link is uit de afspraak gehaald. Het Talk-gesprek zelf blijft in Talk bestaan.') }}
						</p>
					</template>
					<p v-if="gesprek || c.onlineMeeting" class="bewerk__meetingtekst">
						{{ t('Collega\'s met een Nextcloud-account worden direct lid van het gesprek. Externe deelnemers doen als gast mee via de link in hun uitnodiging.') }}
					</p>
				</div>
			</div>

			<div class="bewerk__kolommen">
				<div class="bewerk__details">
					<div class="bewerk__rij">
						<IconPlek :size="20" class="bewerk__icoon" />
						<input
							v-model="c.locatie"
							type="text"
							:placeholder="t('Locatie toevoegen')"
							:aria-label="t('Locatie')"
							maxlength="500">
					</div>

					<div class="bewerk__rij">
						<IconBel :size="20" class="bewerk__icoon" />
						<div class="bewerk__herinneringen">
							<div v-for="(h, i) in c.herinneringen" :key="i" class="bewerk__herinnering">
								<select :value="h" :aria-label="t('Herinnering')" @change="c.herinneringen[i] = Number($event.target.value)">
									<option v-for="s in herinneringKeuzes(h)" :key="s" :value="s">
										{{ herinneringTekst(s) }}
									</option>
								</select>
								<NcButton variant="tertiary" :aria-label="t('Herinnering verwijderen')" @click="c.herinneringen.splice(i, 1)">
									<template #icon>
										<IconSluit :size="18" />
									</template>
								</NcButton>
							</div>
							<NcButton v-if="c.herinneringen.length < 5" variant="tertiary" @click="c.herinneringen.push(c.heleDag ? 86400 : 600)">
								{{ t('Herinnering toevoegen') }}
							</NcButton>
						</div>
					</div>

					<div class="bewerk__rij">
						<IconAgenda :size="20" class="bewerk__icoon" />
						<div class="bewerk__agenda">
							<select
								v-model="c.agendaUrl"
								:aria-label="t('Agenda')"
								:disabled="agendas.length < 2 || alleenDezeUitzondering"
								:title="alleenDezeUitzondering && agendas.length > 1 ? t('Een los voorkomen blijft in de agenda van de reeks') : undefined">
								<option v-for="a in agendas" :key="a.url" :value="a.url">
									{{ a.naam }}
								</option>
							</select>
							<span v-if="alleenDezeUitzondering && agendas.length > 1" class="bewerk__hint" data-hint="agenda-reeks">
								{{ t('Een los voorkomen blijft in de agenda van de reeks') }}
							</span>
							<div class="bewerk__kleuren" role="radiogroup" :aria-label="t('Kleur van de afspraak')">
								<button
									type="button"
									class="bewerk__kleur"
									:class="{ 'bewerk__kleur--aan': !c.kleur }"
									:style="{ background: agendaKleur }"
									role="radio"
									:aria-checked="!c.kleur"
									:title="t('Kleur van de agenda')"
									:aria-label="t('Kleur van de agenda')"
									@click="c.kleur = ''" />
								<button
									v-for="k in KLEUREN"
									:key="k.css"
									type="button"
									class="bewerk__kleur"
									:class="{ 'bewerk__kleur--aan': c.kleur === k.css }"
									:style="{ background: k.hex }"
									role="radio"
									:aria-checked="c.kleur === k.css"
									:title="k.naam"
									:aria-label="k.naam"
									@click="c.kleur = k.css" />
							</div>
						</div>
					</div>

					<div class="bewerk__rij">
						<IconKoffer :size="20" class="bewerk__icoon" />
						<select v-model="c.transp" :aria-label="t('Beschikbaarheid')">
							<option value="OPAQUE">
								{{ t('Bezet') }}
							</option>
							<option value="TRANSPARENT">
								{{ t('Beschikbaar') }}
							</option>
						</select>
					</div>

					<div class="bewerk__rij">
						<IconTekst :size="20" class="bewerk__icoon" />
						<textarea
							v-model="c.beschrijving"
							rows="6"
							:placeholder="t('Beschrijving toevoegen')"
							:aria-label="t('Beschrijving')" />
					</div>
				</div>

				<div class="bewerk__gasten">
					<h3>{{ t('Deelnemers') }}</h3>
					<p v-if="!gebruiker.email" class="bewerk__hint">
						{{ t('Stel eerst een e-mailadres in bij je persoonlijke instellingen om deelnemers te kunnen uitnodigen.') }}
					</p>
					<div v-else class="bewerk__zoek">
						<input
							v-model="zoek"
							type="text"
							:placeholder="t('Naam of e-mailadres')"
							:aria-label="t('Deelnemer toevoegen')"
							autocomplete="off"
							@keydown.enter.prevent="kiesEerste"
							@keydown.esc.stop="wisDeelnemerZoek"
							@input="zoekStraks">
						<ul v-if="suggesties.length || zoekBezig" class="bewerk__suggesties">
							<li v-if="zoekBezig && !suggesties.length" class="bewerk__sub">
								{{ t('Zoeken…') }}
							</li>
							<li v-for="s in suggesties" :key="s.email">
								<button type="button" @click="voegToe(s)">
									<span class="bewerk__initiaal">{{ (s.naam || s.email).slice(0, 1).toUpperCase() }}</span>
									<span>
										<strong>{{ s.naam || s.email }}</strong>
										<span class="bewerk__sub">{{ s.email }} · {{ { gebruiker: t('Nextcloud-gebruiker'), contact: t('contact'), adres: t('e-mailadres') }[s.bron] }}</span>
									</span>
								</button>
							</li>
						</ul>
					</div>

					<ul v-if="c.deelnemers.length" class="bewerk__lijst">
						<li>
							<span class="bewerk__initiaal">{{ (gebruiker.naam || gebruiker.email).slice(0, 1).toUpperCase() }}</span>
							<span class="bewerk__persoon">
								<strong>{{ gebruiker.naam || gebruiker.email }}</strong>
								<span class="bewerk__sub">{{ t('Organisator') }}</span>
							</span>
							<span class="bewerk__vb" :class="'bewerk__vb--' + vbStatus(gebruiker.email)">{{ VB_TEKST[vbStatus(gebruiker.email)] }}</span>
						</li>
						<li v-for="(d, i) in c.deelnemers" :key="d.email">
							<span class="bewerk__initiaal">{{ (d.naam || d.email).slice(0, 1).toUpperCase() }}</span>
							<span class="bewerk__persoon" :title="d.email">
								<strong>{{ d.naam || d.email }}</strong>
								<span class="bewerk__sub">{{ d.naam ? d.email : '' }} {{ STATUS[d.status] ? '· ' + STATUS[d.status] : '' }}</span>
							</span>
							<span class="bewerk__vb" :class="'bewerk__vb--' + vbStatus(d.email)">{{ VB_TEKST[vbStatus(d.email)] }}</span>
							<NcButton variant="tertiary" :aria-label="t('Verwijder {naam}', { naam: d.naam || d.email })" @click="c.deelnemers.splice(i, 1)">
								<template #icon>
									<IconSluit :size="18" />
								</template>
							</NcButton>
						</li>
					</ul>

					<div v-if="c.deelnemers.length && !c.heleDag" class="bewerk__vrijbezet">
						<h4>{{ t('Vrij/bezet op') }} {{ dagLang(c.start) }}</h4>
						<div class="vb__schaal">
							<span v-for="u in [8, 10, 12, 14, 16, 18]" :key="u" :style="{ left: (u - VB_VAN) / (VB_TOT - VB_VAN) * 100 + '%' }">{{ u }}</span>
						</div>
						<div v-for="p in [{ email: gebruiker.email, naam: t('Jij') }, ...c.deelnemers]" :key="p.email" class="vb__rij">
							<span class="vb__naam" :title="p.email">{{ p.naam || p.email }}</span>
							<div class="vb__strook" :class="{ 'vb__strook--onbekend': vbStatus(p.email) === 'onbekend' }">
								<span
									v-for="(b, bi) in vbBlokken(p.email)"
									:key="bi"
									class="vb__bezet"
									:style="{ left: b.links + '%', width: b.breedte + '%' }" />
								<span class="vb__keuze" :style="vbKeuze" />
							</div>
						</div>
						<p class="bewerk__sub">
							{{ t('Grijs gearceerd = geen gegevens (extern adres). De omlijning is de gekozen tijd.') }}
						</p>
					</div>
					<p v-if="c.deelnemers.length" class="bewerk__hint">
						{{ t('Na opslaan verstuurt Nextcloud zelf de uitnodigingen per e-mail.') }}
					</p>
					<Dagplanning
						v-else-if="geldig && dagAfspraken && !c.heleDag && !c.rrule"
						:concept="c"
						:afspraken="dagAfspraken"
						:nu="nu"
						:sleutel="voorkomen?.sleutel"
						@kies="neemAdviesOver" />
				</div>
			</div>
		</form>
		<NcDialog
			v-if="sluitVraag"
			:name="t('Wil je je wijzigingen bewaren?')"
			size="small"
			:open="true"
			:buttons="sluitKnoppen"
			data-sluitvraag
			@update:open="(open) => !open && beantwoordSluitVraag()">
			<p>{{ t('Deze afspraak heeft wijzigingen die nog niet zijn opgeslagen.') }}</p>
		</NcDialog>
	</div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import IconBel from 'vue-material-design-icons/BellOutline.vue'
import IconKoffer from 'vue-material-design-icons/BriefcaseOutline.vue'
import IconAgenda from 'vue-material-design-icons/CalendarBlankOutline.vue'
import IconKlok from 'vue-material-design-icons/ClockOutline.vue'
import IconSluit from 'vue-material-design-icons/Close.vue'
import IconKopieer from 'vue-material-design-icons/ContentCopy.vue'
import IconPlek from 'vue-material-design-icons/MapMarkerOutline.vue'
import IconTekst from 'vue-material-design-icons/Text.vue'
import IconVerwijder from 'vue-material-design-icons/TrashCanOutline.vue'
import IconVideo from 'vue-material-design-icons/VideoOutline.vue'
import Dagplanning from './Dagplanning.vue'
import DatumVeld from './DatumVeld.vue'
import TijdAdvies from './TijdAdvies.vue'
import TijdVeld from './TijdVeld.vue'
import { t } from '../../services/l10n.js'
import {
	beginVanDag,
	DAG_MS,
	dagLang,
	isoDatum,
	isoTijd,
	leesIsoDatum,
	MINUUT_MS,
	plusDagen,
	WEEKDAGEN_KORT,
	WEEKDAGEN_LANG,
	weekdagIndex,
} from '../services/datum.js'
import { haalVrijBezet, zoekContacten, zoekGebruikers } from '../services/dav.js'
import {
	aangepastNaarRegel,
	beschrijfRegel,
	DAGCODES,
	keuzes,
	keuzeVoorRegel,
	RANGTELWOORD,
	regelNaarAangepast,
	weekVanMaand,
} from '../services/herhaling.js'
import { HERINNERINGEN, herinneringTekst } from '../services/herinnering.js'
import log from '../services/log.js'
import { KLEUREN, talkLink, zonderMeetingLink } from '../services/tekst.js'
import { wandNaarUtc } from '../services/tz.js'
import { kopieer, periodeBekend, voorkomens } from '../store.js'

const props = defineProps({
	concept: { type: Object, required: true },
	nu: { type: Date, required: true },
	/** Het bestaande voorkomen dat bewerkt wordt, of null bij een nieuwe afspraak */
	voorkomen: { type: Object, default: null },
	agendas: { type: Array, required: true },
	gebruiker: { type: Object, required: true },
	tz: { type: String, required: true },
	talk: { type: Boolean, default: false },
	/** Instelling van de gebruiker: online meeting standaard aan bij afspraken met deelnemers */
	onlineStandaard: { type: Boolean, default: false },
	bezig: { type: Boolean, default: false },
})
const emit = defineEmits(['sluit', 'bewaar', 'verwijder'])

const STATUS = { ACCEPTED: t('geaccepteerd'), DECLINED: t('afgewezen'), TENTATIVE: t('misschien'), 'NEEDS-ACTION': t('nog geen antwoord') }
const VB_TEKST = { vrij: t('Vrij'), bezet: t('Bezet'), onbekend: t('Onbekend'), laden: '…', nvt: '' }
const VB_VAN = 7
const VB_TOT = 20

const c = reactive({
	...props.concept,
	start: new Date(props.concept.start),
	eind: new Date(props.concept.eind),
	herinneringen: [...props.concept.herinneringen],
	deelnemers: props.concept.deelnemers.map((d) => ({ ...d })),
	onlineMeeting: Boolean(props.concept.onlineMeeting),
})
const begintoestand = JSON.stringify(c)
const titelveld = ref(null)

const startFout = ref(false)
const eindFout = ref(false)
const geldig = computed(() => !startFout.value && !eindFout.value && c.eind.getTime() >= c.start.getTime() && (!c.heleDag || c.eind > c.start))
const eindDatum = computed(() => c.heleDag ? new Date(c.eind.getTime() - DAG_MS) : c.eind)
const zoneNaam = computed(() => c.heleDag ? '' : props.tz.replace(/_/g, ' '))
const agendaKleur = computed(() => props.agendas.find((a) => a.url === c.agendaUrl)?.kleur || '#888')
const gesprek = computed(() => talkLink(window.location.origin, c.locatie, c.beschrijving))
const alleenDezeUitzondering = computed(() => Boolean(props.voorkomen?.isUitzondering))
const duren = [15, 30, 45, 60, 90, 120]
const duur = computed(() => Math.round((c.eind - c.start) / MINUUT_MS))
const dagBegin = computed(() => +beginVanDag(c.start))
const dagAfspraken = computed(() => {
	const begin = new Date(dagBegin.value)
	const eind = plusDagen(begin, 1)
	return periodeBekend(begin, eind) ? voorkomens(begin, eind) : null
})

/* ------------------------------ tijd ------------------------------ */

/** @param {string} waarde aantal minuten vanaf de huidige begintijd */
function kiesDuur(waarde) {
	const minuten = Number(waarde)
	if (duren.includes(minuten) && geldig.value) {
		c.eind = new Date(+c.start + minuten * MINUUT_MS)
	}
}

/** @param {string} waarde JJJJ-MM-DD */
function zetStartDatum(waarde) {
	const nieuw = leesIsoDatum(waarde, isoTijd(c.start))
	if (nieuw) {
		const duur = c.eind - c.start
		c.start = nieuw
		c.eind = new Date(nieuw.getTime() + duur)
		volgHerhaling()
	}
}

/** @param {string} waarde UU:MM */
function zetStartTijd(waarde) {
	const nieuw = leesIsoDatum(isoDatum(c.start), waarde)
	if (nieuw) {
		const duur = c.eind - c.start
		c.start = nieuw
		c.eind = new Date(nieuw.getTime() + duur)
	}
}

/**
 * De adviesknop verdwijnt na verplaatsen. Houd de focus binnen het concept.
 *
 * @param {string} waarde UU:MM
 */
function neemAdviesOver(waarde) {
	zetStartTijd(waarde)
	nextTick(() => titelveld.value?.focus({ preventScroll: true }))
}

/** @param {string} waarde UU:MM */
function zetEindTijd(waarde) {
	let nieuw = leesIsoDatum(isoDatum(c.eind), waarde)
	if (nieuw) {
		// eindtijd vóór de begintijd op dezelfde dag betekent: de volgende dag
		if (nieuw < c.start && isoDatum(c.eind) === isoDatum(c.start)) {
			nieuw = new Date(nieuw.getTime() + DAG_MS)
		}
		c.eind = nieuw
	}
}

/** @param {string} waarde JJJJ-MM-DD */
function zetEindDatum(waarde) {
	const nieuw = leesIsoDatum(waarde, c.heleDag ? '00:00' : isoTijd(c.eind))
	if (nieuw) {
		c.eind = c.heleDag ? new Date(nieuw.getTime() + DAG_MS) : nieuw
	}
}

/** @param {boolean} aan hele dag aan of uit */
function zetHeleDag(aan) {
	startFout.value = false
	eindFout.value = false
	if (aan) {
		const laatste = beginVanDag(new Date(Math.max(c.start.getTime(), c.eind.getTime() - 1)))
		c.start = beginVanDag(c.start)
		c.eind = new Date(laatste.getTime() + DAG_MS)
	} else {
		const dagen = Math.round((c.eind - c.start) / DAG_MS) - 1
		c.start = new Date(c.start.getTime() + 10 * 60 * MINUUT_MS)
		c.eind = new Date(c.start.getTime() + dagen * DAG_MS + 60 * MINUUT_MS)
	}
	c.heleDag = aan
	if (aangepast.value?.einde === 'op') pasAangepastToe()
	// Een herinnering van minuten vooraf valt bij een hele dag de avond ervoor; alleen dagen vooraf blijven
	c.herinneringen = aan ? c.herinneringen.filter((h) => h >= 86400) : (c.herinneringen.length ? c.herinneringen : [600])
}

/* ------------------------------ herhaling ------------------------------ */

const ruleZone = props.voorkomen?.reeksZone ?? props.tz
const herhaalKeuzes = computed(() => keuzes(c.start))
const herhaalKeuze = ref(keuzeVoorRegel(c.rrule, c.start))
const aangepast = ref(herhaalKeuze.value === 'aangepast' ? regelNaarAangepast(c.rrule, c.start, ruleZone) : null)

/** @param {string} id gekozen herhaling */
function zetHerhaling(id) {
	herhaalKeuze.value = id
	if (id === 'aangepast') {
		aangepast.value = regelNaarAangepast(c.rrule, c.start, ruleZone) || regelNaarAangepast('', c.start)
		pasAangepastToe()
	} else {
		aangepast.value = null
		c.rrule = herhaalKeuzes.value.find((k) => k.id === id)?.regel || ''
	}
}

/**
 * Reken het aangepast-paneel om naar een regel.
 */
function pasAangepastToe() {
	if (aangepast.value) {
		aangepast.value.interval = Math.max(1, Math.min(99, Number(aangepast.value.interval) || 1))
		c.rrule = aangepastNaarRegel(aangepast.value, c.start, ruleZone, c.heleDag)
	}
}

/** @param {string} code weekdag (MO..SU) */
function schakelDag(code) {
	const dagen = aangepast.value.dagen
	const i = dagen.indexOf(code)
	if (i >= 0 && dagen.length > 1) {
		dagen.splice(i, 1)
	} else if (i < 0) {
		dagen.push(code)
	}
	pasAangepastToe()
}

/**
 * Na een datumwijziging: laat "wekelijks op vrijdag" meebewegen naar de nieuwe weekdag.
 */
function volgHerhaling() {
	const id = herhaalKeuze.value
	if (id === 'aangepast') {
		if (aangepast.value && aangepast.value.freq !== 'WEEKLY') {
			pasAangepastToe()
		}
	} else if (id !== 'geen') {
		const zelfde = herhaalKeuzes.value.find((k) => k.id === id)
		if (zelfde) {
			c.rrule = zelfde.regel
		} else {
			herhaalKeuze.value = 'maandelijks-dag'
			c.rrule = herhaalKeuzes.value.find((k) => k.id === 'maandelijks-dag').regel
		}
	}
}

/**
 * @param {number} huidig huidige waarde (blijft kiesbaar, ook als hij niet in de lijst staat)
 * @return {number[]}
 */
function herinneringKeuzes(huidig) {
	return HERINNERINGEN.includes(huidig) ? HERINNERINGEN : [...HERINNERINGEN, huidig].sort((a, b) => a - b)
}

/* ------------------------------ online meeting ------------------------------ */

const gesprekVerwijderd = ref(false)
let meetingHandmatig = false

/**
 * @param {boolean} aan online meeting gewenst (het Talk-gesprek wordt bij het opslaan aangemaakt)
 */
function zetMeeting(aan) {
	meetingHandmatig = true
	gesprekVerwijderd.value = false
	c.onlineMeeting = Boolean(aan)
}

/**
 * Haal de online meeting uit de afspraak (het gesprek zelf blijft in Talk bestaan).
 */
function verwijderGesprek() {
	const zonder = zonderMeetingLink(c, gesprek.value)
	c.locatie = zonder.locatie
	c.beschrijving = zonder.beschrijving
	c.onlineMeeting = false
	meetingHandmatig = true
	gesprekVerwijderd.value = true
}

// Instelling "standaard aan bij afspraken met deelnemers": zet de schakelaar
// aan zodra de eerste deelnemer erbij komt, tenzij de gebruiker al zelf koos.
watch(() => c.deelnemers.length, (aantal, vorig) => {
	if (props.onlineStandaard && props.talk && aantal > 0 && vorig === 0 && !gesprek.value && !meetingHandmatig) {
		c.onlineMeeting = true
	}
})

/* ------------------------------ deelnemers ------------------------------ */

const zoek = ref('')
const suggesties = ref([])
const zoekBezig = ref(false)
let zoekTimer = null
let zoekVolgnummer = 0

const isEmail = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)

/**
 * Zoek met een kleine vertraging in gebruikers en contacten.
 */
function zoekStraks() {
	clearTimeout(zoekTimer)
	// Ook een korte of gewiste zoekterm maakt een oud antwoord ongeldig.
	const nummer = ++zoekVolgnummer
	suggesties.value = []
	const term = zoek.value.trim()
	if (term.length < 2) {
		zoekBezig.value = false
		return
	}
	zoekBezig.value = true
	zoekTimer = setTimeout(async () => {
		const [gebruikers, contacten] = await Promise.all([
			zoekGebruikers(term).catch(() => []),
			zoekContacten(props.gebruiker.uid, term).catch(() => []),
		])
		if (nummer !== zoekVolgnummer) {
			return
		}
		const al = new Set([props.gebruiker.email.toLowerCase(), ...c.deelnemers.map((d) => d.email.toLowerCase())])
		const uniek = []
		for (const s of [...gebruikers, ...contacten]) {
			if (s.email && !al.has(s.email.toLowerCase())) {
				al.add(s.email.toLowerCase())
				uniek.push(s)
			}
		}
		if (isEmail(term) && !al.has(term.toLowerCase())) {
			uniek.push({ email: term.toLowerCase(), naam: '', bron: 'adres' })
		}
		suggesties.value = uniek.slice(0, 8)
		zoekBezig.value = false
	}, 250)
}

/** @param {object} s suggestie { email, naam } */
function voegToe(s) {
	if (!c.deelnemers.some((d) => d.email.toLowerCase() === s.email.toLowerCase())) {
		c.deelnemers.push({ email: s.email, naam: s.naam, status: '', rol: 'REQ-PARTICIPANT', soort: 'INDIVIDUAL' })
	}
	wisDeelnemerZoek()
}

/**
 *
 */
function wisDeelnemerZoek() {
	zoek.value = ''
	zoekStraks()
}

/**
 * Enter in het zoekveld: de eerste suggestie, of het getypte e-mailadres.
 */
function kiesEerste() {
	const term = zoek.value.trim().toLowerCase()
	if (isEmail(term)) {
		if (term !== props.gebruiker.email.toLowerCase()) {
			voegToe(suggesties.value.find((s) => s.email.toLowerCase() === term) || { email: term, naam: '' })
		}
	} else if (suggesties.value.length) {
		voegToe(suggesties.value[0])
	}
}

/* ------------------------------ vrij/bezet ------------------------------ */

const vrijBezet = ref({})
const vbLaden = ref(false)
let vbTimer = null
let vbVolgnummer = 0

const dagStartUtc = computed(() => wandNaarUtc(new Date(beginVanDag(c.start).getTime() + VB_VAN * 60 * MINUUT_MS), props.tz))
const dagEindUtc = computed(() => wandNaarUtc(new Date(beginVanDag(c.start).getTime() + VB_TOT * 60 * MINUUT_MS), props.tz))

/**
 * Haal vrij/bezet op voor de dag van de afspraak.
 */
function laadVrijBezet() {
	clearTimeout(vbTimer)
	const nummer = ++vbVolgnummer
	vrijBezet.value = {}
	if (!c.deelnemers.length || c.heleDag || !props.gebruiker.email) {
		vbLaden.value = false
		return
	}
	vbLaden.value = true
	vbTimer = setTimeout(async () => {
		try {
			const resultaat = await haalVrijBezet(
				props.gebruiker.uid,
				props.gebruiker.email,
				[props.gebruiker.email, ...c.deelnemers.map((d) => d.email)],
				dagStartUtc.value,
				dagEindUtc.value,
			)
			if (nummer !== vbVolgnummer) {
				return
			}
			// de afspraak zelf telt niet als "bezet"
			const eigen = props.voorkomen && !props.voorkomen.heleDag ? [props.voorkomen.start, props.voorkomen.eind] : null
			for (const r of Object.values(resultaat)) {
				if (eigen) {
					r.bezet = r.bezet.filter((b) => !(b.start === eigen[0] && b.eind === eigen[1]))
				}
			}
			vrijBezet.value = resultaat
		} catch (e) {
			if (nummer === vbVolgnummer) {
				log.warn('vrij/bezet', { fout: e })
			}
		} finally {
			if (nummer === vbVolgnummer) {
				vbLaden.value = false
			}
		}
	}, 400)
}

/**
 * @param {string} email adres
 * @return {string} 'vrij' | 'bezet' | 'onbekend' | 'laden' | 'nvt'
 */
function vbStatus(email) {
	if (c.heleDag) {
		return 'nvt'
	}
	const r = vrijBezet.value[email.toLowerCase()]
	if (!r) {
		return vbLaden.value ? 'laden' : 'onbekend'
	}
	if (!r.bekend) {
		return 'onbekend'
	}
	const start = wandNaarUtc(c.start, props.tz)
	const eind = wandNaarUtc(c.eind, props.tz)
	if (start < dagStartUtc.value || eind > dagEindUtc.value) {
		return 'onbekend'
	}
	return r.bezet.some((b) => b.start < eind && b.eind > start) ? 'bezet' : 'vrij'
}

/**
 * @param {string} email adres
 * @return {Array<{links: number, breedte: number}>} bezette blokken als percentages van de strook
 */
function vbBlokken(email) {
	const r = vrijBezet.value[email.toLowerCase()]
	if (!r || !r.bekend) {
		return []
	}
	const van = dagStartUtc.value
	const lengte = dagEindUtc.value - van
	return r.bezet
		.filter((b) => b.eind > van && b.start < van + lengte)
		.map((b) => {
			const links = Math.max(0, (b.start - van) / lengte * 100)
			return { links, breedte: Math.min(100, (b.eind - van) / lengte * 100) - links }
		})
}

const vbKeuze = computed(() => {
	const dag0 = beginVanDag(c.start).getTime() + VB_VAN * 60 * MINUUT_MS
	const lengte = (VB_TOT - VB_VAN) * 60 * MINUUT_MS
	const links = Math.max(0, Math.min(100, (c.start.getTime() - dag0) / lengte * 100))
	const rechts = Math.max(0, Math.min(100, (c.eind.getTime() - dag0) / lengte * 100))
	return { left: links + '%', width: Math.max(0.5, rechts - links) + '%' }
})

watch([() => c.deelnemers.map((d) => d.email).join(','), () => isoDatum(c.start), () => c.heleDag], laadVrijBezet, { immediate: true })

/* ------------------------------ opslaan en sluiten ------------------------------ */

/**
 * Opslaan.
 */
function gegevens() {
	return {
		...c,
		titel: c.titel.trim(),
		locatie: c.locatie.trim(),
		start: new Date(c.start),
		eind: new Date(c.eind),
		herinneringen: [...new Set(c.herinneringen)],
		deelnemers: c.deelnemers.map((d) => ({ ...d })),
	}
}

/**
 * Opslaan.
 */
function bewaar() {
	if (!geldig.value || props.bezig) {
		return
	}
	emit('bewaar', gegevens())
}

/* Sluitvraag: Opslaan / Niet opslaan / Verder bewerken (standaard) */
const sluitVraag = ref(null)
let sluitKeuze = 'blijf'
const sluitKnoppen = [
	{ label: t('Verder bewerken'), variant: 'primary', callback: () => { sluitKeuze = 'blijf' } },
	{ label: t('Niet opslaan'), callback: () => { sluitKeuze = 'weg' } },
	{ label: t('Opslaan'), callback: () => { sluitKeuze = 'opslaan' } },
]

/**
 * De sluitvraag is dicht: geef de keuze door.
 */
function beantwoordSluitVraag() {
	const klaar = sluitVraag.value
	sluitVraag.value = null
	klaar?.(sluitKeuze)
}

/**
 * Mag het scherm weg? Zonder wijzigingen meteen; anders vragen.
 *
 * @param {(gegevens: object) => Promise<boolean>} [opslaan] slaat op en zegt of het gelukt is
 * @return {Promise<boolean>} true als het scherm mag sluiten
 */
async function magSluiten(opslaan) {
	if (props.bezig) {
		return false
	}
	if (JSON.stringify(c) === begintoestand) {
		return true
	}
	if (sluitVraag.value) {
		return false
	}
	sluitKeuze = 'blijf'
	const keuze = await new Promise((resolve) => {
		sluitVraag.value = resolve
	})
	if (keuze === 'weg') {
		return true
	}
	if (keuze === 'opslaan') {
		if (!geldig.value || props.bezig) {
			return false
		}
		if (opslaan) {
			return Boolean(await opslaan(gegevens()))
		}
		emit('bewaar', gegevens())
	}
	return false
}

/**
 * Sluiten met Esc of het kruisje; bij niet-opgeslagen wijzigingen eerst vragen.
 */
async function sluit() {
	if (await magSluiten()) {
		emit('sluit')
	}
}

onMounted(() => nextTick(() => {
	if (!props.voorkomen) {
		titelveld.value?.focus()
	} else {
		titelveld.value?.closest('.bewerk')?.focus()
	}
}))

defineExpose({ sluit, magSluiten })
onBeforeUnmount(() => {
	zoekVolgnummer++
	vbVolgnummer++
	clearTimeout(zoekTimer)
	clearTimeout(vbTimer)
})
</script>

<style scoped lang="scss">
.bewerk {
	position: absolute;
	inset: 0;
	z-index: 20;
	background: var(--mp-papier);
	color: var(--mp-inkt);
	overflow-y: auto;
	outline: none;
	container: bewerken / inline-size;

	&__vorm {
		max-width: 1100px;
		margin: 0 auto;
		padding: 16px 24px 56px;
	}

	input[type='text'],
	input[type='number'],
	select,
	textarea {
		margin: 0;
	}

	&__vorm input:not([type='checkbox'], .bewerk__titel),
	&__vorm select,
	&__vorm textarea,
	&__vorm :deep(.tijdveld__invoer),
	&__vorm :deep(.datumveld__knop) {
		color: var(--mp-inkt);
		font-size: 14px;
		min-height: 38px;
		background-color: var(--mp-papier);
		border: 1px solid color-mix(in srgb, var(--mp-inkt) 48%, var(--mp-papier));
		border-radius: var(--mp-hoek);
		outline-offset: 1px;

		&:hover { border-color: var(--mp-neven); }
		&:focus {
			border-color: var(--mp-accent);
			box-shadow: 0 0 0 2px var(--mp-keuze);
			outline: 1px solid var(--mp-accent);
		}
	}

	&__vorm :deep(.tijdveld__invoer) { font-weight: 600; }

	&__kop {
		position: sticky;
		top: 0;
		z-index: 4;
		background: var(--mp-papier);
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 16px;
		padding-block: 4px 12px;
	}

	&__titel {
		flex: 1;
		min-width: 0;
		font-size: 24px !important;
		font-weight: 600;
		letter-spacing: -.02em;
		height: 48px !important;
		border: 0 !important;
		border-bottom: 2px solid var(--color-border-dark) !important;
		border-radius: 0 !important;
		padding: 0 4px !important;
		background: transparent !important;
		box-shadow: none !important;
		outline: none !important;

		&:focus {
			border-bottom-color: var(--color-primary-element) !important;
		}
	}

	&__tijd {
		display: flex;
		position: relative;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 8px 54px;

		&--opties {
			gap: 20px;
		}
	}

	&__klok {
		position: absolute;
		inset-inline-start: -44px;
		inset-block-start: 9px;
		color: var(--mp-neven);
	}

	&__duur {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		color: var(--mp-neven);
	}

	&__zone {
		color: var(--color-text-maxcontrast);
		font-size: 13px;
	}

	&__advies { margin-inline-start: 54px; }

	&__fout {
		margin: 0 0 8px 54px;
		color: var(--color-text-error, var(--color-element-error, #c00));
	}

	&__hint {
		margin: 4px 0 8px 54px;
		color: var(--color-text-maxcontrast);
		font-size: 13px;
	}

	&__gasten &__hint {
		margin-inline-start: 0;
	}

	&__agenda &__hint {
		flex-basis: 100%;
		margin: 0;
	}

	&__vink {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;

		input {
			margin: 0;
			cursor: pointer;
		}
	}

	&__herhaling {
		min-width: 260px;
		max-width: 100%;
	}

	&__aangepast {
		margin: 4px 0 12px 54px;
		padding: 10px 14px;
		max-width: 520px;
		border: 1px solid var(--color-border-dark);
		border-radius: var(--border-radius-large);

		legend {
			padding: 0 6px;
			font-weight: 600;
		}
	}

	&__regel {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		margin: 6px 0;

		input[type='number'] {
			width: 70px;
		}
	}

	&__dag {
		all: unset;
		cursor: pointer;
		width: 32px;
		height: 32px;
		line-height: 32px;
		text-align: center;
		border-radius: 50%;
		font-size: 12px;
		font-weight: 600;
		background: var(--color-background-dark);

		&--aan {
			background: var(--color-primary-element);
			color: var(--color-primary-element-text);
		}

		&:focus-visible {
			outline: 2px solid var(--color-main-text);
			outline-offset: 2px;
		}
	}

	&__meeting {
		display: flex;
		align-items: flex-start;
		gap: 14px;
		max-width: none;
		margin: 12px 0 0 54px;
		padding: 8px 14px;
		background: var(--mp-zij);
		border: 1px solid var(--mp-lijn);
		border-radius: var(--mp-hoek);

		&--aan {
			border-color: var(--color-primary-element);
			background: var(--color-primary-element-light);
			color: var(--color-primary-element-light-text);
		}
	}

	&__meetingicoon {
		flex: none;
		margin-top: 10px;
	}

	&__meetinginhoud {
		min-width: 0;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	&__meetinglink {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		text-decoration: underline;
	}

	&__meetingknoppen {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 8px 0 4px;
	}

	&__meetingtekst {
		margin: 0 0 4px;
		font-size: 13px;
	}

	&__kolommen {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		gap: 32px;
		margin-top: 18px;
		padding-top: 18px;
		border-top: 1px solid var(--mp-lijn);
		> div { min-width: 0; }
	}

	&__rij {
		display: flex;
		align-items: flex-start;
		gap: 14px;
		margin-bottom: 14px;

		> input,
		> select,
		> textarea {
			flex: 1;
			min-width: 0;
		}

		> select {
			flex: 0 1 240px;
		}

		textarea {
			resize: vertical;
			min-height: 110px;
		}
	}

	&__icoon {
		flex: none;
		align-self: flex-start;
		width: 40px;
		margin-top: 8px;
		color: var(--color-text-maxcontrast);
	}

	&__herinnering {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	&__herinneringen {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
	}

	&__agenda {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 14px;

		select {
			min-width: min(200px, 100%);
			max-width: 100%;
		}
	}

	&__kleuren {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	&__kleur {
		all: unset;
		cursor: pointer;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		box-sizing: border-box;

		&--aan {
			box-shadow: 0 0 0 2px var(--color-main-background), 0 0 0 4px var(--color-main-text);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
			outline-offset: 3px;
		}
	}

	&__gasten {
		h3 {
			margin: 0 0 10px;
			font-size: 16px;
			font-weight: 700;
		}

		h4 {
			margin: 16px 0 6px;
			font-size: 13px;
			font-weight: 600;
		}
	}

	&__zoek {
		position: relative;

		input {
			width: 100%;
		}
	}

	&__suggesties {
		position: absolute;
		z-index: 5;
		inset-inline: 0;
		top: 100%;
		margin: 2px 0 0;
		padding: 4px;
		list-style: none;
		background: var(--color-main-background);
		border-radius: var(--border-radius-large);
		box-shadow: 0 2px 12px var(--color-box-shadow), 0 0 0 1px var(--color-border);
		max-height: 300px;
		overflow-y: auto;

		button {
			all: unset;
			box-sizing: border-box;
			cursor: pointer;
			display: flex;
			align-items: center;
			gap: 10px;
			width: 100%;
			padding: 6px 8px;
			border-radius: var(--border-radius, 6px);

			&:hover,
			&:focus-visible {
				background: var(--color-background-hover);
			}

			> span:last-child {
				display: flex;
				flex-direction: column;
				min-width: 0;
			}
		}
	}

	&__sub {
		color: var(--color-text-maxcontrast);
		font-size: 12px;
	}

	&__initiaal {
		flex: none;
		width: 30px;
		height: 30px;
		line-height: 30px;
		text-align: center;
		border-radius: 50%;
		font-weight: 600;
		background: var(--color-primary-element-light);
		color: var(--color-primary-element-light-text);
	}

	&__lijst {
		list-style: none;
		margin: 10px 0 0;
		padding: 0;

		li {
			display: flex;
			align-items: center;
			gap: 10px;
			min-height: 44px;
		}
	}

	&__persoon {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		line-height: 1.25;

		strong,
		span {
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	&__vb {
		flex: none;
		font-size: 12px;
		font-weight: 600;
		padding: 1px 8px;
		border-radius: 10px;
		color: var(--color-text-maxcontrast);

		&--vrij {
			background: var(--color-element-success, #2d7b41);
			color: #fff;
		}

		&--bezet {
			background: var(--color-element-error, #db0606);
			color: #fff;
		}
	}
}

.vb {
	&__schaal {
		position: relative;
		height: 16px;
		margin-inline-start: 110px;
		font-size: 10px;
		color: var(--color-text-maxcontrast);

		span {
			position: absolute;
			transform: translateX(-50%);
		}
	}

	&__rij {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 4px;
	}

	&__naam {
		flex: none;
		width: 100px;
		font-size: 12px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&__strook {
		position: relative;
		flex: 1;
		height: 18px;
		border-radius: 4px;
		background: var(--color-background-dark);
		overflow: hidden;

		&--onbekend {
			background: repeating-linear-gradient(135deg, var(--color-background-dark) 0 6px, var(--color-background-hover) 6px 12px);
		}
	}

	&__bezet {
		position: absolute;
		top: 0;
		bottom: 0;
		background: var(--color-element-error, #db0606);
		opacity: 0.75;
	}

	&__keuze {
		position: absolute;
		top: 0;
		bottom: 0;
		box-sizing: border-box;
		border: 2px solid var(--color-main-text);
		border-radius: 4px;
	}
}

@container bewerken (width < 790px) {
	.bewerk__klok { display: none; }
	.bewerk__kolommen {
		grid-template-columns: minmax(0, 1fr);
	}

	.bewerk__tijd,
	.bewerk__meeting,
	.bewerk__advies,
	.bewerk__aangepast,
	.bewerk__fout,
	.bewerk__hint {
		margin-inline-start: 0;
	}
}

@container bewerken (width < 550px) {
	.bewerk__vorm { padding: 8px 14px 74px; }
	.bewerk__kop { gap: 4px; padding-block: 4px 12px; }
	.bewerk__titel { font-size: 18px !important; height: 44px !important; }
	.bewerk__herhaling { min-width: 0; width: 100%; }
	.bewerk__tijd--opties { gap: 8px; justify-content: space-between; }
	.bewerk__icoon { width: 24px; }
	.bewerk__rij { gap: 8px; }
	.bewerk__rij > div { min-width: 0; flex: 1; }
	.bewerk__rij select { max-width: 100%; }
	.bewerk__herinnering { flex-wrap: wrap; }
	.bewerk__kleuren {
		display: grid;
		grid-template-columns: repeat(6, 30px);
		gap: 8px;
	}
	.bewerk__kleur { width: 28px; height: 28px; }
	.bewerk__tijd:not(.bewerk__tijd--opties) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 6px 12px;
		> .datumveld { grid-column: 1; }
		> .datumveld:nth-last-of-type(1) { grid-row: 2; }
		> .tijdveld { grid-column: 2; justify-self: end; }
		> span:not(.bewerk__zone) { display: none; }
		> .bewerk__zone { grid-column: 1 / -1; }
		:deep(.datumveld__knop) { width: 100%; text-align: start; }
		:deep(.tijdveld__lijst) { inset-inline: auto 0; }
	}
}

/* Mobiel blijft Opslaan in beeld tijdens het invullen. */
@media (max-width: 600px) {
	.bewerk {
		position: fixed;
		z-index: 3000;
	}
}
</style>
