<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<NcDialog
		:name="t('{naam} delen', { naam: agenda.naam })"
		size="normal"
		:open="true"
		class="delen"
		@update:open="$emit('sluit')">
		<div class="delen__inhoud" data-delen>
			<section class="delen__blok">
				<h3>{{ t('Delen met collega of groep') }}</h3>
				<p class="delen__uitleg">
					{{ t('Collega\'s zien deze agenda dan in hun eigen agenda. Zet "Kan bewerken" aan als ze ook afspraken mogen maken, wijzigen en verwijderen.') }}
				</p>
				<div class="delen__zoek">
					<input
						v-model="zoekterm"
						type="search"
						class="delen__zoekveld"
						data-delen-zoek
						:placeholder="t('Zoek een collega of groep')"
						:aria-label="t('Zoek een collega of groep')"
						autocomplete="off"
						@input="zoekStraks"
						@keydown.enter.prevent="voorstellen.find((v) => !v.alGedeeld) && voegToe(voorstellen.find((v) => !v.alGedeeld))"
						@keydown.esc.stop="voorstellen = []">
					<ul v-if="voorstellen.length" class="delen__voorstellen" role="listbox">
						<li v-for="v in voorstellen" :key="v.soort + v.id">
							<button
								type="button"
								role="option"
								:data-voorstel="v.id"
								:disabled="v.alGedeeld"
								:aria-disabled="v.alGedeeld"
								@click="!v.alGedeeld && voegToe(v)">
								<IconGroep v-if="v.soort === 'groep'" :size="18" />
								<IconPersoon v-else :size="18" />
								<span>{{ v.naam }}</span>
								<small v-if="v.alGedeeld">{{ t('al gedeeld') }}</small>
								<small v-else-if="v.soort === 'groep'">{{ t('groep') }}</small>
								<small v-else-if="v.extra">{{ v.extra }}</small>
							</button>
						</li>
					</ul>
					<p v-else-if="zoekterm.trim().length >= 1 && gezocht && !zoeken" class="delen__leeg">
						{{ t('Niemand gevonden') }}
					</p>
				</div>

				<p v-if="laden" class="delen__leeg">
					{{ t('Laden…') }}
				</p>
				<p v-else-if="!deelnemers.length" class="delen__leeg">
					{{ t('Deze agenda is nog met niemand gedeeld.') }}
				</p>
				<ul v-else class="delen__lijst">
					<li v-for="d in deelnemers" :key="d.href" :data-deelnemer="d.id">
						<IconGroep v-if="d.soort === 'groep'" :size="20" />
						<IconPersoon v-else :size="20" />
						<span class="delen__naam">{{ d.naam }}<small v-if="d.soort === 'groep'"> · {{ t('groep') }}</small></span>
						<NcCheckboxRadioSwitch
							type="switch"
							:modelValue="d.bewerken"
							:disabled="bezig"
							data-bewerken
							@update:modelValue="zetBewerken(d, $event)">
							{{ t('Kan bewerken') }}
						</NcCheckboxRadioSwitch>
						<NcButton
							variant="tertiary"
							:disabled="bezig"
							data-stop
							@click="stop(d)">
							{{ t('Stoppen met delen') }}
						</NcButton>
					</li>
				</ul>
			</section>

			<section class="delen__blok">
				<h3>{{ t('Openbare link') }}</h3>
				<p class="delen__uitleg">
					{{ t('Iedereen die deze link heeft, kan de agenda bekijken, ook zonder Nextcloud-account. Aanpassen kan niet. Deel de link alleen met mensen die hem mogen zien.') }}
				</p>
				<NcCheckboxRadioSwitch
					type="switch"
					:modelValue="Boolean(publiekeUrl)"
					:disabled="bezig || laden"
					data-openbaar
					@update:modelValue="zetPubliek">
					{{ t('Openbare link aan') }}
				</NcCheckboxRadioSwitch>
				<div
					v-if="vraagOpenbaar"
					class="delen__bevestig"
					role="alertdialog"
					aria-labelledby="delen-openbaar-vraag"
					aria-describedby="delen-openbaar-uitleg"
					data-openbaar-vraag>
					<strong id="delen-openbaar-vraag">{{ t('Openbare link maken?') }}</strong>
					<p id="delen-openbaar-uitleg">
						{{ t('Iedereen met de link kan alle afspraken in {agenda} zien, ook zonder account.', { agenda: agenda.naam }) }}
					</p>
					<div class="delen__bevestig-knoppen">
						<NcButton
							variant="primary"
							:disabled="bezig"
							data-openbaar-ja
							@click="maakPubliek">
							{{ t('Link maken') }}
						</NcButton>
						<NcButton data-openbaar-nee @click="vraagOpenbaar = false">
							{{ t('Annuleren') }}
						</NcButton>
					</div>
				</div>
				<div v-if="publiekeUrl && toonLink" class="delen__link">
					<input
						:value="toonLink"
						readonly
						data-link="publiek"
						:aria-label="t('Openbare link')">
					<NcButton @click="kopieer(toonLink)">
						{{ t('Kopiëren') }}
					</NcButton>
				</div>
				<p v-else-if="publiekeUrl" class="delen__uitleg" data-link="geen-weergave">
					{{ t('Bekijken in de browser kan alleen als de Agenda-app van Nextcloud aan staat. De abonnementslink hieronder werkt wel.') }}
				</p>
			</section>

			<section v-if="publiekeUrl" class="delen__blok">
				<h3>{{ t('Abonnementslink') }}</h3>
				<p class="delen__uitleg">
					{{ t('Hiermee kun je je op de agenda abonneren in Outlook, Google Agenda of de agenda-app van je telefoon. Nieuwe en gewijzigde afspraken komen er dan vanzelf in. De link werkt zolang de openbare link aan staat.') }}
				</p>
				<div class="delen__link">
					<input
						:value="abonnement"
						readonly
						data-link="abonnement"
						:aria-label="t('Abonnementslink')">
					<NcButton @click="kopieer(abonnement)">
						{{ t('Kopiëren') }}
					</NcButton>
				</div>
				<div class="delen__link">
					<input
						:value="webcal"
						readonly
						data-link="webcal"
						:aria-label="t('Abonnementslink (webcal)')">
					<NcButton @click="kopieer(webcal)">
						{{ t('Kopiëren') }}
					</NcButton>
				</div>
				<p class="delen__uitleg">
					{{ t('De webcal-link opent op veel apparaten meteen de agenda-app. Werkt die niet, gebruik dan de https-link.') }}
				</p>
			</section>

			<p v-if="fout" class="delen__fout" role="alert">
				{{ fout }}
			</p>
		</div>
	</NcDialog>
</template>

<script setup>
import { loadState } from '@nextcloud/initial-state'
import { generateUrl } from '@nextcloud/router'
import { computed, onMounted, ref } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import IconGroep from 'vue-material-design-icons/AccountGroupOutline.vue'
import IconPersoon from 'vue-material-design-icons/AccountOutline.vue'
import { t } from '../../services/l10n.js'
import { deelAgenda, haalDelen, stopDelen, zetOpenbaar, zoekDeelnemers } from '../services/dav.js'
import { kopieer as kopieerNaarKlembord, meld } from '../store.js'

const props = defineProps({
	agenda: { type: Object, required: true },
	uid: { type: String, default: '' },
})
defineEmits(['sluit'])

const deelnemers = ref([])
const publiekeUrl = ref('')
const laden = ref(true)
const bezig = ref(false)
const fout = ref('')
const zoekterm = ref('')
const voorstellen = ref([])
const zoeken = ref(false)
const gezocht = ref(false)
const vraagOpenbaar = ref(false)

const abonnement = computed(() => publiekeUrl.value ? publiekeUrl.value + '?export' : '')
// De publish-url zelf is de kale WebDAV-pagina; mensen krijgen de leesbare weergave van de Agenda-app
const agendaApp = (() => {
	try {
		return loadState('onespace', 'calendar', false) === true
	} catch {
		return false
	}
})()
const toonLink = computed(() => {
	const token = publiekeUrl.value.split('/').filter(Boolean).pop()
	return agendaApp && token ? window.location.origin + generateUrl('/apps/calendar/p/{token}', { token }) : ''
})
const webcal = computed(() => abonnement.value.replace(/^https?:\/\//i, 'webcal://'))

/**
 * @param {Error} e fout van axios
 * @param {string} standaard melding als er niets beters is
 * @return {string} melding
 */
function foutVan(e, standaard) {
	const status = e?.response?.status
	if (status === 403) {
		return t('Je hebt geen recht om het delen van deze agenda te wijzigen.')
	}
	if (status === 404) {
		return t('Deze agenda bestaat niet meer.')
	}
	if (!e?.response) {
		return t('Geen verbinding met de server. Probeer het opnieuw.')
	}
	return standaard
}

/** Lees de huidige deelnemers en de openbare link opnieuw. */
async function lees() {
	try {
		const uit = await haalDelen(props.agenda.url)
		deelnemers.value = uit.deelnemers
		publiekeUrl.value = uit.publiekeUrl
	} catch (e) {
		fout.value = foutVan(e, t('Kon niet ophalen met wie deze agenda gedeeld is.'))
	} finally {
		laden.value = false
	}
}

/**
 * @param {() => Promise<void>} f actie
 * @param {string} foutmelding melding bij mislukken
 */
async function doe(f, foutmelding) {
	bezig.value = true
	fout.value = ''
	try {
		await f()
	} catch (e) {
		fout.value = foutVan(e, foutmelding)
	} finally {
		await lees()
		bezig.value = false
	}
}

let zoekTimer = null
let zoekNr = 0
/** Zoek even na het typen (niet bij elke toets). */
function zoekStraks() {
	clearTimeout(zoekTimer)
	const term = zoekterm.value.trim()
	if (!term) {
		voorstellen.value = []
		gezocht.value = false
		return
	}
	zoekTimer = setTimeout(async () => {
		const nr = ++zoekNr
		zoeken.value = true
		try {
			const gevonden = await zoekDeelnemers(term)
			if (nr !== zoekNr) {
				return
			}
			const al = new Set(deelnemers.value.map((d) => d.soort + ':' + d.id))
			// Wie al in de lijst staat, blijft zichtbaar (uitgeschakeld, "al gedeeld") in plaats van "Niemand gevonden"
			voorstellen.value = gevonden
				.filter((g) => !(g.soort === 'gebruiker' && g.id === props.uid))
				.map((g) => ({ ...g, alGedeeld: al.has(g.soort + ':' + g.id) }))
		} catch {
			voorstellen.value = []
		} finally {
			if (nr === zoekNr) {
				zoeken.value = false
				gezocht.value = true
			}
		}
	}, 250)
}

/** @param {object} v gekozen gebruiker of groep */
async function voegToe(v) {
	voorstellen.value = []
	zoekterm.value = ''
	gezocht.value = false
	await doe(() => deelAgenda(props.agenda.url, v.soort, v.id, false), t('Delen is niet gelukt.'))
}

/**
 * @param {object} d deelnemer
 * @param {boolean} aan mag bewerken
 */
async function zetBewerken(d, aan) {
	await doe(() => deelAgenda(props.agenda.url, d.soort, d.id, aan), t('Het recht kon niet worden aangepast.'))
}

/** @param {object} d deelnemer */
async function stop(d) {
	await doe(() => stopDelen(props.agenda.url, d.href), t('Stoppen met delen is niet gelukt.'))
}

/**
 * Aanzetten vraagt eerst een bevestiging (de hele agenda wordt dan zonder account leesbaar); de
 * schakelaar volgt publiekeUrl en blijft dus uit tot de link er echt is. Uitzetten mag meteen.
 *
 * @param {boolean} aan openbare link aan of uit
 */
async function zetPubliek(aan) {
	if (aan) {
		vraagOpenbaar.value = true
		return
	}
	vraagOpenbaar.value = false
	await doe(() => zetOpenbaar(props.agenda.url, false), t('De openbare link kon niet worden uitgezet.'))
}

/** Na bevestiging: maak de openbare link. */
async function maakPubliek() {
	vraagOpenbaar.value = false
	await doe(() => zetOpenbaar(props.agenda.url, true), t('De openbare link kon niet worden gemaakt.'))
	if (publiekeUrl.value) {
		meld(t('Openbare link gemaakt'))
	}
}

/** @param {string} tekst link */
function kopieer(tekst) {
	kopieerNaarKlembord(tekst, t('Link gekopieerd'))
}

onMounted(lees)
</script>

<style lang="scss" scoped>
.delen {
	&__inhoud {
		display: flex;
		flex-direction: column;
		gap: 18px;
		padding-bottom: 12px;
	}

	&__blok h3 {
		margin: 0 0 4px;
		font-size: 15px;
		font-weight: 600;
	}

	&__uitleg {
		margin: 0 0 8px;
		color: var(--color-text-maxcontrast);
		font-size: 13px;
		line-height: 1.4;
	}

	&__zoek {
		position: relative;
	}

	&__zoekveld {
		width: 100%;
		margin: 0;
	}

	&__voorstellen {
		position: absolute;
		z-index: 10;
		left: 0;
		right: 0;
		margin: 2px 0 0;
		padding: 4px;
		list-style: none;
		background: var(--color-main-background);
		border: 1px solid var(--color-border-dark);
		border-radius: var(--border-radius-large);
		box-shadow: 0 2px 8px var(--color-box-shadow);
		max-height: 240px;
		overflow-y: auto;

		button {
			display: flex;
			align-items: center;
			gap: 8px;
			width: 100%;
			min-height: 36px;
			margin: 0;
			padding: 0 8px;
			border: 0;
			background: transparent;
			text-align: start;
			cursor: pointer;
			border-radius: var(--border-radius);

			&:hover, &:focus-visible {
				background: var(--color-background-hover);
			}

			small {
				color: var(--color-text-maxcontrast);
			}
		}
	}

	&__leeg {
		margin: 6px 0;
		color: var(--color-text-maxcontrast);
		font-size: 13px;
	}

	&__lijst {
		list-style: none;
		margin: 10px 0 0;
		padding: 0;

		li {
			display: flex;
			align-items: center;
			gap: 8px;
			min-height: 44px;
			border-bottom: 1px solid var(--color-border);
		}
	}

	&__naam {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;

		small {
			color: var(--color-text-maxcontrast);
		}
	}

	&__link {
		display: flex;
		gap: 8px;
		align-items: center;
		margin: 6px 0;

		input {
			flex: 1;
			min-width: 0;
			margin: 0;
		}
	}

	&__bevestig {
		margin: 8px 0;
		padding: 10px 12px;
		border: 1px solid var(--color-border-dark);
		border-inline-start: 4px solid var(--color-element-warning, var(--color-warning));
		border-radius: var(--border-radius-large, 10px);

		p {
			margin: 4px 0 8px;
		}
	}

	&__bevestig-knoppen {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	&__fout {
		margin: 0;
		color: var(--color-element-error, var(--color-error-text));
	}
}

@media (max-width: 600px) {
	.delen__lijst li {
		flex-wrap: wrap;
	}
}
</style>
