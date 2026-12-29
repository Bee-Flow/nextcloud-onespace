<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<div class="mp" :class="['mp--' + staat.vk.dichtheid, { 'mp--smal': staat.smal }]" :style="{ '--mp-mappen': staat.vk.breedteMappen + 'px' }">
		<!-- Mail-app uit, geen accounts of een andere fout bij het opstarten -->
		<div v-if="staat.fout" class="mp-toestand" role="alert">
			<IconAlert :size="56" />
			<template v-if="staat.fout === 'geen-mail'">
				<h2>{{ t('OneSpace Mail heeft de Mail-app van Nextcloud nodig') }}</h2>
				<p>{{ t('De app "Mail" staat uit of is voor jou niet beschikbaar. OneSpace Mail is alleen een andere weergave van die app en kan zonder Mail niets laten zien.') }}</p>
				<p>{{ t('Vraag de beheerder om de app Mail in te schakelen (Apps → Mail → Inschakelen).') }}</p>
			</template>
			<template v-else-if="staat.fout === 'geen-accounts'">
				<h2>{{ t('Er is nog geen mailaccount ingesteld') }}</h2>
				<p>{{ t('Stel eerst een account in in de Mail-app. Daarna zie je het hier vanzelf.') }}</p>
				<a class="mp-knop mp-knop--primair" :href="mailUrl">{{ t('Mail-app openen') }}</a>
			</template>
			<template v-else-if="staat.fout === 'geen-mappen'">
				<h2>{{ t('De mappen konden niet worden geladen') }}</h2>
				<p v-for="a in staat.accounts" :key="a.id">
					{{ a.emailAddress }}: {{ staat.mapFout[a.id] || t('geen mappen gevonden') }}
				</p>
				<p>{{ t('Vaak is het wachtwoord gewijzigd of is de mailserver even niet bereikbaar.') }}</p>
				<button
					type="button"
					class="mp-knop mp-knop--primair"
					data-knop="opnieuw-starten"
					@click="start()">
					{{ t('Opnieuw proberen') }}
				</button>
				<a class="mp-knop" :href="mailUrl">{{ t('Accountinstellingen in Mail') }}</a>
			</template>
			<template v-else>
				<h2>{{ t('OneSpace Mail kon niet starten') }}</h2>
				<p>{{ staat.fout }}</p>
				<button type="button" class="mp-knop mp-knop--primair" @click="herlaad">
					{{ t('Opnieuw proberen') }}
				</button>
			</template>
		</div>

		<div v-else-if="!staat.klaar" class="mp-toestand" aria-busy="true">
			<IconLoading :size="40" class="mp-draai" />
			<p>{{ t('OneSpace Mail wordt geladen…') }}</p>
		</div>

		<template v-else>
			<header class="mp-kop">
				<h1 v-if="!staat.smal" class="mp-kop__naam" :title="mapTitel">
					<span>{{ mapTitel }}</span>
					<span v-if="mapAantal" class="mp-kop__aantal" :aria-label="n('%n ongelezen', '%n ongelezen', mapAantal)">{{ mapAantal }}</span>
				</h1>
				<button
					v-if="staat.smal"
					type="button"
					class="mp-icoonknop"
					:aria-label="t('Mappen tonen')"
					:title="t('Mappen')"
					data-knop="mappen"
					@click="staat.paneel = staat.paneel === 'mappen' ? 'lijst' : 'mappen'">
					<IconMenu :size="22" />
				</button>
				<Zoekbalk ref="zoek" />
				<span class="mp-kop__vul" />
				<button
					v-if="agendaKan && !staat.smal"
					type="button"
					class="mp-tekstknop"
					:class="{ 'mp-tekstknop--aan': toonAgenda }"
					:aria-pressed="String(toonAgenda)"
					:title="t('Afspraken van vandaag tonen of verbergen')"
					data-knop="agenda"
					@click="zetAgendaPaneel(!toonAgenda)">
					<IconCalendar :size="20" />
					<span>{{ t('Vandaag') }}</span>
				</button>
				<Uitklap v-if="!staat.smal" :label="t('Weergave')" rechts>
					<template #knop>
						<button
							type="button"
							class="mp-tekstknop"
							data-knop="weergave"
							aria-haspopup="menu"
							:title="t('Leesvenster en dichtheid')">
							<IconView :size="20" />
							<span>{{ t('Weergave') }}</span>
						</button>
					</template>
					<div class="keuze__kop">
						{{ t('Leesvenster') }}
					</div>
					<button
						v-for="k in leesKeuzes"
						:key="k.id"
						type="button"
						class="keuze"
						role="menuitemradio"
						:aria-checked="staat.vk.leesvenster === k.id"
						:data-keuze="'lees-' + k.id"
						@click="zetLeesvenster(k.id)">
						<IconCheck v-if="staat.vk.leesvenster === k.id" :size="18" /><span v-else class="mp-leeg18" />
						<span class="keuze__tekst">{{ k.naam }}</span>
					</button>
					<div class="keuze__kop">
						{{ t('Dichtheid') }}
					</div>
					<button
						v-for="k in dichtKeuzes"
						:key="k.id"
						type="button"
						class="keuze"
						role="menuitemradio"
						:aria-checked="staat.vk.dichtheid === k.id"
						:data-keuze="'dicht-' + k.id"
						@click="zetVoorkeur('dichtheid', k.id)">
						<IconCheck v-if="staat.vk.dichtheid === k.id" :size="18" /><span v-else class="mp-leeg18" />
						<span class="keuze__tekst">{{ k.naam }}</span>
					</button>
				</Uitklap>
				<button
					type="button"
					class="mp-icoonknop"
					:title="t('Instellingen')"
					:aria-label="t('Instellingen')"
					data-knop="instellingen"
					@click="staat.dialoog = { soort: 'instellingen' }">
					<IconCog :size="20" />
				</button>
				<button
					v-if="!staat.smal"
					type="button"
					class="mp-icoonknop"
					:title="t('Sneltoetsen (?)')"
					:aria-label="t('Sneltoetsen')"
					data-knop="sneltoetsen"
					@click="staat.dialoog = { soort: 'sneltoetsen' }">
					<IconKeyboard :size="20" />
				</button>
			</header>

			<p v-if="versieWaarschuwing" class="mp-band" role="status">
				{{ versieWaarschuwing }}
			</p>
			<!-- OR8: een vergeten automatisch antwoord valt anders nergens op -->
			<p
				v-for="x in afwezig"
				:key="'afw' + x.account.id"
				class="mp-band"
				role="status"
				data-band="afwezig">
				{{ x.einde ? t('Automatische antwoorden staan aan voor {adres} (tot en met {datum})', { adres: x.account.emailAddress, datum: x.einde.toLocaleDateString([], { day: 'numeric', month: 'long' }) }) : t('Automatische antwoorden staan aan voor {adres}', { adres: x.account.emailAddress }) }}
				<button
					type="button"
					class="mp-linkknop"
					data-knop="afwezig-uit"
					@click="zetAfwezigUit(x.account.id)">
					{{ t('Uitzetten') }}
				</button>
				<button
					type="button"
					class="mp-linkknop"
					data-knop="afwezig-bewerken"
					@click="staat.dialoog = { soort: 'afwezigheid', accountId: x.account.id }">
					{{ t('Bewerken') }}
				</button>
			</p>

			<Lint :titel="mapTitel" />

			<div class="mp-werk">
				<div v-show="toonMappen" class="mp-paneel mp-paneel--mappen" :style="staat.smal ? null : { width: staat.vk.breedteMappen + 'px' }">
					<Mappenboom />
				</div>
				<div
					v-if="!staat.smal"
					class="mp-greep"
					role="separator"
					tabindex="0"
					aria-orientation="vertical"
					:aria-label="t('Breedte van het mappenpaneel (pijltjes links en rechts)')"
					aria-valuemin="170"
					aria-valuemax="460"
					:aria-valuenow="staat.vk.breedteMappen"
					data-greep="mappen"
					@pointerdown="sleepGreep($event, 'breedteMappen', 'x', 170, 460)"
					@keydown="toetsGreep($event, 'breedteMappen', 170, 460)" />

				<Uitgaand v-if="staat.weergave.soort === 'uitgaand'" v-show="toonMidden" class="mp-midden" />
				<div
					v-else
					v-show="toonMidden"
					class="mp-midden"
					:class="'mp-midden--' + indeling">
					<div v-show="toonLijst" class="mp-paneel mp-paneel--lijst" :style="lijstStijl">
						<Berichtenlijst ref="lijst" />
					</div>
					<div
						v-if="indeling !== 'enkel'"
						class="mp-greep"
						:class="{ 'mp-greep--liggend': indeling === 'onder' }"
						role="separator"
						tabindex="0"
						:aria-orientation="indeling === 'onder' ? 'horizontal' : 'vertical'"
						:aria-label="t('Grootte van de berichtenlijst (pijltjestoetsen)')"
						:aria-valuemin="indeling === 'onder' ? 120 : 280"
						:aria-valuemax="indeling === 'onder' ? 900 : 1000"
						:aria-valuenow="indeling === 'onder' ? staat.vk.hoogteLijst : staat.vk.breedteLijst"
						data-greep="lijst"
						@pointerdown="indeling === 'onder' ? sleepGreep($event, 'hoogteLijst', 'y', 120, 900) : sleepGreep($event, 'breedteLijst', 'x', 280, 1000)"
						@keydown="indeling === 'onder' ? toetsGreep($event, 'hoogteLijst', 120, 900) : toetsGreep($event, 'breedteLijst', 280, 1000)" />
					<div v-show="toonLees" class="mp-paneel mp-paneel--lees">
						<Opstellen
							v-if="inline"
							ref="inlineOp"
							:key="'op' + inline.id"
							:opstellerId="inline.id" />
						<Leesvenster
							v-else
							@zoek="$refs.zoek.focus()"
							@kies="$refs.lijst.gaNaar($event)"
							@treffer="$refs.lijst.gaNaar($event, true)" />
					</div>
				</div>

				<div v-if="toonAgenda" class="mp-paneel mp-paneel--agenda">
					<AgendaPaneel @sluit="zetAgendaPaneel(false)" />
				</div>
			</div>

			<div class="mp-vensters">
				<Opstellen
					v-for="(o, i) in vensters"
					:key="'op' + o.id"
					ref="losseOps"
					:opstellerId="o.id"
					:style="staat.smal ? null : { insetInlineEnd: (24 + i * (o.klein ? 330 : 40)) + 'px' }" />
			</div>
		</template>

		<!-- Vensters -->
		<MapKiezer
			v-if="dlg && dlg.soort === 'verplaats' && verplaatsAccount"
			:titel="t('Verplaatsen naar map')"
			:accountId="verplaatsAccount"
			@sluit="staat.dialoog = null"
			@kies="verplaatsNaar" />
		<Instellingen v-if="dlg && dlg.soort === 'instellingen'" :begin="dlg.tab || 'weergave'" @sluit="staat.dialoog = null" />
		<Sneltoetsen v-if="dlg && dlg.soort === 'sneltoetsen'" @sluit="staat.dialoog = null" />
		<Regels v-if="dlg && dlg.soort === 'regels'" @sluit="staat.dialoog = null" />
		<Afwezigheid
			v-if="dlg && dlg.soort === 'afwezigheid'"
			:beginAccount="dlg.accountId ?? null"
			@sluit="staat.dialoog = null" />
		<Categorieen v-if="dlg && dlg.soort === 'categorieen'" @sluit="staat.dialoog = null" />
		<AfspraakMaken
			v-if="dlg && dlg.soort === 'afspraak'"
			:e="dlg.e"
			:inhoud="staat.open.inhoud[dlg.e.databaseId]"
			@sluit="staat.dialoog = null" />

		<Dialoog
			v-if="vraag.open"
			:titel="vraag.open.titel"
			smal
			@sluit="vraag.open.klaar(vraag.open.soort === 'tekst' ? null : false)">
			<p v-if="vraag.open.tekst" class="mp-vraagtekst">
				{{ vraag.open.tekst }}
			</p>
			<form v-if="vraag.open.soort === 'tekst'" @submit.prevent="vraag.open.klaar(vraagWaarde.trim() || null)">
				<label class="mp-veld">
					<span>{{ vraag.open.label }}</span>
					<input
						v-model="vraagWaarde"
						type="text"
						data-autofocus
						data-vraag="invoer">
				</label>
			</form>
			<template #knoppen>
				<button
					type="button"
					class="mp-knop"
					data-vraag="nee"
					:data-autofocus="vraag.open.soort === 'vraag' && vraag.open.standaard === 'nee' ? '' : null"
					@click="vraag.open.klaar(vraag.open.soort === 'tekst' ? null : false)">
					{{ vraag.open.nee || t('Annuleren') }}
				</button>
				<button
					v-if="vraag.open.extraKnop"
					type="button"
					class="mp-knop"
					:data-vraag="vraag.open.extraKnop.waarde"
					@click="vraag.open.klaar(vraag.open.extraKnop.waarde)">
					{{ vraag.open.extraKnop.label }}
				</button>
				<button
					type="button"
					class="mp-knop"
					:class="vraag.open.gevaar ? 'mp-knop--gevaar' : 'mp-knop--primair'"
					data-vraag="ja"
					:data-autofocus="vraag.open.soort === 'vraag' && vraag.open.standaard !== 'nee' ? '' : null"
					@click="vraag.open.klaar(vraag.open.soort === 'tekst' ? (vraagWaarde.trim() || null) : true)">
					{{ vraag.open.knop || t('OK') }}
				</button>
			</template>
		</Dialoog>
	</div>
</template>

<script>
import { generateUrl } from '@nextcloud/router'
import IconAlert from 'vue-material-design-icons/AlertCircleOutline.vue'
import IconCalendar from 'vue-material-design-icons/CalendarTodayOutline.vue'
import IconCheck from 'vue-material-design-icons/Check.vue'
import IconCog from 'vue-material-design-icons/CogOutline.vue'
import IconKeyboard from 'vue-material-design-icons/KeyboardOutline.vue'
import IconLoading from 'vue-material-design-icons/Loading.vue'
import IconMenu from 'vue-material-design-icons/Menu.vue'
import IconView from 'vue-material-design-icons/ViewSplitVertical.vue'
import AfspraakMaken from './components/AfspraakMaken.vue'
import Afwezigheid from './components/Afwezigheid.vue'
import AgendaPaneel from './components/AgendaPaneel.vue'
import Berichtenlijst from './components/Berichtenlijst.vue'
import Categorieen from './components/Categorieen.vue'
import Dialoog from './components/Dialoog.vue'
import Instellingen from './components/Instellingen.vue'
import Leesvenster from './components/Leesvenster.vue'
import Lint from './components/Lint.vue'
import MapKiezer from './components/MapKiezer.vue'
import Mappenboom from './components/Mappenboom.vue'
import Opstellen from './components/Opstellen.vue'
import Regels from './components/Regels.vue'
import Sneltoetsen from './components/Sneltoetsen.vue'
import Uitgaand from './components/Uitgaand.vue'
import Uitklap from './components/Uitklap.vue'
import Zoekbalk from './components/Zoekbalk.vue'
import { archiveer, doelwitten, markeerGelezen, verplaats, verwijder, zetVlag } from './acties.js'
import { beantwoord, nieuwBericht, stuurDoor } from './opstellen.js'
import { vraagStaat } from './services/dialoog.js'
import { actieVoor, inTekstveld } from './services/sneltoetsen.js'
import {
	afwezigAan,
	APPS,
	bijNieuweMail,
	bijNieuwInMap,
	doelBericht,
	isPostvakWeergave,
	kies,
	laadLijst,
	mapNaam,
	meld,
	ongelezenPostvakken,
	sluitBericht,
	staat,
	start,
	toontTabbladen,
	verversAlles,
	zetAfwezigUit,
	zetVoorkeur,
	zoektNu,
} from './store.js'
import { kies as kiesWeergave, schil } from './weergave.js'

import './stijl.css'

// The server advertises fast routes separately from this UI version warning.
const MAIL_REEKS = '5.13'
const MAIL_VERSIE = '6.0.0'

export default {
	name: 'App',
	components: {
		Afwezigheid,
		AfspraakMaken,
		AgendaPaneel,
		Berichtenlijst,
		Categorieen,
		Dialoog,
		IconAlert,
		IconCalendar,
		IconCheck,
		IconCog,
		IconKeyboard,
		IconLoading,
		IconMenu,
		IconView,
		Instellingen,
		Leesvenster,
		Lint,
		MapKiezer,
		Mappenboom,
		Opstellen,
		Regels,
		Sneltoetsen,
		Uitgaand,
		Uitklap,
		Zoekbalk,
	},

	data() {
		return { staat, vraag: vraagStaat, vraagWaarde: '', agendaKan: Boolean(APPS.calendar), breed: true, agendaSessie: false, mailUrl: generateUrl('/apps/mail/') }
	},

	computed: {
		mapTitel() {
			const { soort, mapId } = staat.weergave
			if (soort === 'map') {
				return mapNaam(staat.mappen[mapId]) || this.t('Mail')
			}
			return { gecombineerd: this.t('Alle postvakken'), opvolgen: this.t('Opvolgen'), uitgaand: this.t('Postvak UIT') }[soort] || this.t('Mail')
		},

		mapAantal() {
			const { soort, mapId } = staat.weergave
			return soort === 'gecombineerd' ? this.ongelezen : staat.mappen[mapId]?.unread
		},

		dlg() {
			return staat.dialoog
		},

		versieWaarschuwing() {
			return APPS.mail && APPS.mail !== MAIL_VERSIE && !String(APPS.mail).startsWith(MAIL_REEKS + '.')
				? this.t('Let op: OneSpace Mail is gebouwd en getest met Mail {getest}; hier draait Mail {versie}. Werkt iets niet, gebruik dan de gewone Mail-app en meld het de beheerder.', { getest: `${MAIL_REEKS}.x / ${MAIL_VERSIE}`, versie: APPS.mail })
				: ''
		},

		leesKeuzes() {
			return [{ id: 'rechts', naam: this.t('Rechts') }, { id: 'onder', naam: this.t('Onder') }, { id: 'uit', naam: this.t('Uit') }]
		},

		dichtKeuzes() {
			return [{ id: 'compact', naam: this.t('Compact') }, { id: 'normaal', naam: this.t('Normaal') }, { id: 'ruim', naam: this.t('Ruim') }]
		},

		inline() {
			return staat.smal || staat.vk.leesvenster === 'uit' ? null : (staat.opstellers.find((o) => o.plek === 'inline') || null)
		},

		vensters() {
			return staat.opstellers.filter((o) => o !== this.inline)
		},

		/** 'rechts' | 'onder' = lijst en leesvenster naast/onder elkaar; 'enkel' = één van de twee */
		indeling() {
			return staat.smal || staat.vk.leesvenster === 'uit' ? 'enkel' : staat.vk.leesvenster
		},

		/** Op een gewone laptop (smaller dan 1400 px) is het Vandaag-paneel dicht tot je erop klikt (GE6) */
		toonAgenda() {
			return Boolean(this.agendaKan && !staat.smal && (this.breed ? staat.vk.agendaPaneel : this.agendaSessie))
		},

		leestNu() {
			return staat.paneel === 'lezen' && Boolean(staat.open.envelop)
		},

		/** Op een smal scherm: wat er over de lijst heen ligt, van onder naar boven (LI10). */
		lagen() {
			if (!staat.smal) {
				return []
			}
			const onder = staat.paneel === 'mappen' ? 'mappen' : this.leestNu ? 'lezen' : null
			return [onder, staat.opstellers.some((o) => !o.klein) ? 'opsteller' : null].filter(Boolean)
		},

		toonMappen() {
			return !staat.smal || staat.paneel === 'mappen'
		},

		toonMidden() {
			return !staat.smal || staat.paneel !== 'mappen'
		},

		toonLijst() {
			return this.indeling !== 'enkel' || !this.leestNu
		},

		toonLees() {
			return this.indeling !== 'enkel' || this.leestNu
		},

		lijstStijl() {
			if (this.indeling === 'rechts') {
				return { width: staat.vk.breedteLijst + 'px' }
			}
			if (this.indeling === 'onder') {
				return { height: staat.vk.hoogteLijst + 'px' }
			}
			return null
		},

		verplaatsAccount() {
			const eerste = doelwitten()[0]
			return eerste ? staat.mappen[eerste.mailboxId]?.accountId : null
		},

		ongelezen() {
			return ongelezenPostvakken()
		},

		afwezig: afwezigAan,
	},

	watch: {
		'vraag.open': function(v) {
			this.vraagWaarde = v?.soort === 'tekst' ? (v.waarde || '') : ''
		},

		'staat.open.id': function(nieuw, oud) {
			// Een ander bericht geopend (klik in de lijst) terwijl de opsteller in het leesvenster staat:
			// de opsteller wordt een los venster, zodat je ziet wat je opent (en als gelezen markeert).
			// Niet als de oude rij alleen vervangen of weggehaald is (nieuw bericht in het gesprek).
			if (!this.inline || !nieuw || nieuw === oud || (oud && !staat.lijst.items.some((e) => e.databaseId === oud))) {
				return
			}
			this.$refs.inlineOp?.losmaken()
		},

		'staat.weergave.soort': function(soort) {
			// Het Postvak UIT neemt de plek van het leesvenster in: de opsteller wordt een los venster (OP2)
			if (soort === 'uitgaand' && this.inline) {
				this.$refs.inlineOp?.losmaken()
			}
		},

		inline(nu, oud) {
			// Smal venster of leesvenster uit: de opsteller blijft een venster, ook als er weer plek is (OP2)
			if (!nu && oud && staat.opstellers.includes(oud)) {
				this.$refs.inlineOp?.losmaken()
				oud.plek = 'venster'
			}
		},

		'lagen.length': 'werkGeschiedenisBij',

		ongelezen: {
			immediate: true,
			handler(aantal) {
				document.title = (aantal ? `(${aantal}) ` : '') + 'OneSpace Mail - Nextcloud'
			},
		},
	},

	created() {
		this.media = window.matchMedia('(max-width: 900px)')
		this.bijMedia = () => {
			staat.smal = this.media.matches
			if (!staat.smal && staat.paneel === 'mappen') {
				staat.paneel = 'lijst'
			}
		}
		this.bijMedia()
		this.media.addEventListener('change', this.bijMedia)
		// Een eigen vlag, niet de voorkeur agendaPaneel: die blijft zoals hij is (GE6)
		this.mediaBreed = window.matchMedia('(min-width: 1400px)')
		this.bijBreed = () => {
			this.breed = this.mediaBreed.matches
		}
		this.bijBreed()
		this.mediaBreed.addEventListener('change', this.bijBreed)
		window.addEventListener('keydown', this.toets)
		window.addEventListener('popstate', this.bijTerug)
		this.$watch(() => schil.actief, () => this.werkGeschiedenisBij())
		// Herladen of de tab sluiten terwijl een opsteller nog niet (helemaal) is opgeslagen: eerst vragen
		this.bijVerlaten = (e) => {
			if (staat.opstellers.some((o) => o.gewijzigd || o.bewaren || o.opslag)) {
				e.preventDefault()
				e.returnValue = ''
			}
		}
		window.addEventListener('beforeunload', this.bijVerlaten)
		bijNieuweMail((nieuw) => this.meldNieuw(nieuw))
		bijNieuwInMap((gestegen) => this.meldNieuwInMap(gestegen))
		start()
	},

	beforeUnmount() {
		this.media.removeEventListener('change', this.bijMedia)
		this.mediaBreed.removeEventListener('change', this.bijBreed)
		window.removeEventListener('keydown', this.toets)
		window.removeEventListener('popstate', this.bijTerug)
		window.removeEventListener('beforeunload', this.bijVerlaten)
	},

	methods: {
		start,
		zetAfwezigUit,
		zetVoorkeur,
		herlaad() {
			window.location.reload()
		},

		zetAgendaPaneel(aan) {
			if (this.breed) {
				zetVoorkeur('agendaPaneel', aan)
			} else {
				this.agendaSessie = aan
			}
		},

		zetLeesvenster(waarde) {
			zetVoorkeur('leesvenster', waarde)
			staat.paneel = 'lijst'
		},

		verplaatsNaar(map) {
			staat.dialoog = null
			verplaats(doelwitten(), map.databaseId)
		},

		meldNieuw(nieuw) {
			const eerste = nieuw[0]
			const van = eerste.from?.[0]?.label || eerste.from?.[0]?.email || ''
			let tekst = nieuw.length === 1 ? this.t('Nieuwe mail van {naam}: {onderwerp}', { naam: van, onderwerp: eerste.subject || '' }) : this.n('%n nieuw bericht', '%n nieuwe berichten', nieuw.length)
			// UX-06: staat alles in het andere tabblad, zeg dat dan en bied een snelle weg erheen
			const tabVan = (e) => (e.flags?.important ? 'prioriteit' : 'overige')
			const ander = toontTabbladen() && nieuw.every((e) => tabVan(e) !== staat.tabblad) ? tabVan(eerste) : null
			if (ander && nieuw.every((e) => tabVan(e) === ander)) {
				const tabNaam = ander === 'overige' ? this.t('Overige') : this.t('Prioriteit')
				tekst = nieuw.length === 1
					? this.t('Nieuwe mail in {tab} van {naam}', { tab: tabNaam, naam: van })
					: this.n('%n nieuw bericht in {tab}', '%n nieuwe berichten in {tab}', nieuw.length, { tab: tabNaam })
				meld(tekst, { actie: { tekst: this.t('Bekijken'), doe: () => {
					kiesWeergave('mail')
					staat.tabblad = ander
					staat.nieuwInTab[ander] = 0
					staat.selectie.clear()
					laadLijst()
				} } })
			} else {
				meld(tekst, { actie: { tekst: this.t('Bekijken'), doe: () => this.naarPostvak(eerste.mailboxId) } })
			}
			this.meldBureaublad(nieuw.length === 1 ? van : 'OneSpace Mail', nieuw.length === 1 ? (eerste.subject || '') : tekst, 'onespace-mail-nieuw')
		},

		/**
		 * Breng de lijst in beeld waar nieuwe mail in staat, ook vanuit de agenda (OR9).
		 *
		 * @param {number} mapId mapnummer
		 */
		naarPostvak(mapId) {
			kiesWeergave('mail')
			if (!isPostvakWeergave() || zoektNu() || (staat.weergave.soort === 'map' && staat.weergave.mapId !== mapId)) {
				kies({ soort: 'map', mapId })
			} else {
				sluitBericht()
				staat.paneel = 'lijst'
			}
		},

		/**
		 * Nieuwe mail in een gewone map, bijvoorbeeld door een regel (LI1, OR4).
		 *
		 * @param {Array<{map: object, aantal: number}>} gestegen mappen met meer ongelezen berichten
		 */
		meldNieuwInMap(gestegen) {
			const aantal = gestegen.reduce((som, g) => som + g.aantal, 0)
			const { map } = gestegen[0]
			const tekst = gestegen.length === 1
				? this.n('%n nieuw bericht in {map}', '%n nieuwe berichten in {map}', aantal, { map: mapNaam(map) })
				: this.n('%n nieuw bericht in andere mappen', '%n nieuwe berichten in andere mappen', aantal)
			meld(tekst, { actie: { tekst: this.t('Bekijken'), doe: () => {
				kiesWeergave('mail')
				kies({ soort: 'map', mapId: map.databaseId })
			} } })
			this.meldBureaublad('OneSpace Mail', tekst, 'onespace-mail-map')
		},

		/**
		 * Melding van de browser, als de mail niet in beeld is (ander tabblad, of de agenda staat open; OR9).
		 *
		 * @param {string} titel titel van de melding
		 * @param {string} body inhoud van de melding
		 * @param {string} tag sleutel om meldingen te groeperen
		 */
		meldBureaublad(titel, body, tag) {
			if (staat.vk.meldingen && typeof Notification !== 'undefined' && Notification.permission === 'granted' && (document.hidden || schil.actief !== 'mail')) {
				try {
					const m = new Notification(titel, { body, tag })
					m.onclick = () => {
						window.focus()
						kiesWeergave('mail')
					}
				} catch {
					// meldingen zijn een extraatje; een fout hier mag niets breken
				}
			}
		},

		// ---------- Panelen verslepen ----------

		sleepGreep(e, sleutel, as, min, max) {
			e.preventDefault()
			const begin = as === 'x' ? e.clientX : e.clientY
			const was = staat.vk[sleutel]
			const rtl = as === 'x' && getComputedStyle(this.$el).direction === 'rtl' ? -1 : 1
			const beweeg = (ev) => {
				const nu = as === 'x' ? ev.clientX : ev.clientY
				staat.vk[sleutel] = Math.round(Math.max(min, Math.min(max, was + rtl * (nu - begin))))
			}
			const klaar = () => {
				window.removeEventListener('pointermove', beweeg)
				window.removeEventListener('pointerup', klaar)
				document.body.style.userSelect = ''
				zetVoorkeur(sleutel, staat.vk[sleutel])
			}
			document.body.style.userSelect = 'none'
			window.addEventListener('pointermove', beweeg)
			window.addEventListener('pointerup', klaar)
		},

		toetsGreep(e, sleutel, min, max) {
			const stap = { ArrowLeft: -20, ArrowUp: -20, ArrowRight: 20, ArrowDown: 20 }[e.key]
			if (stap) {
				e.preventDefault()
				e.stopPropagation()
				zetVoorkeur(sleutel, Math.max(min, Math.min(max, staat.vk[sleutel] + stap)))
			}
		},

		// ---------- De terugknop van de telefoon (LI10) ----------

		/**
		 * Houd voor elke laag over de lijst één stap in de geschiedenis van de browser bij (zelfde adres,
		 * dus geen hashchange). Sluit de app zelf een laag, dan gaat die stap er weer af.
		 */
		werkGeschiedenisBij() {
			if (schil.actief !== 'mail' || this.terugBezig) {
				return
			}
			const diep = window.history.state?.mp || 0
			if (!staat.smal) {
				if (diep) {
					window.history.replaceState(null, '', window.location.href)
				}
				return
			}
			const doel = this.lagen.length
			for (let i = diep + 1; i <= doel; i++) {
				window.history.pushState({ mp: i }, '', window.location.href)
			}
			if (doel < diep) {
				this.terugBezig = true
				window.history.go(doel - diep)
			}
		},

		/** Terugknop of terugveeg: sluit de bovenste laag in plaats van OneSpace Mail te verlaten. */
		bijTerug() {
			if (this.terugBezig) {
				this.terugBezig = false
				this.werkGeschiedenisBij()
				return
			}
			if (schil.actief !== 'mail' || !staat.smal) {
				return
			}
			const weg = this.lagen.slice(window.history.state?.mp || 0)
			if (weg.includes('opsteller')) {
				const o = staat.opstellers.findLast((x) => !x.klein)
				const opsteller = (this.$refs.losseOps || []).find((c) => c.o === o)
				opsteller?.sluit(false)
			}
			if (weg.includes('lezen')) {
				sluitBericht()
			}
			if (weg.includes('lezen') || weg.includes('mappen')) {
				staat.paneel = 'lijst'
			}
			this.$nextTick(() => this.werkGeschiedenisBij())
		},

		// ---------- Sneltoetsen ----------

		toets(e) {
			// Alleen de actieve weergave luistert naar sneltoetsen
			if (schil.actief !== 'mail' || !staat.klaar || e.defaultPrevented) {
				return
			}
			const dialoogOpen = Boolean(staat.dialoog || this.vraag.open || document.querySelector('.dlg-achter, .uitklap__menu'))
			if (dialoogOpen) {
				return
			}
			const typt = inTekstveld(e.target)
			const actie = actieVoor(e)
			if (typt) {
				// Tijdens het typen alleen de zoek-sneltoetsen met een functietoets of Ctrl
				if (actie === 'zoek' && (e.key === 'F3' || e.ctrlKey || e.metaKey) && !e.target.closest('.op')) {
					e.preventDefault()
					this.$refs.zoek.focus()
				}
				return
			}
			// Met de focus op een knop van de opsteller, of nergens terwijl er een opsteller open is, zijn
			// letters en Delete bedoeld voor het bericht en nooit een sneltoets (OR3)
			if (e.target.closest?.('.op') || (e.target === document.body && staat.opstellers.length && !e.ctrlKey && !e.metaKey)) {
				return
			}
			if (!actie) {
				if (e.key === 'Escape') {
					if (this.leestNu && this.indeling === 'enkel') {
						sluitBericht()
						staat.paneel = 'lijst'
					} else if (staat.selectie.size > 1) {
						staat.selectie.clear()
					}
				} else if (['ArrowDown', 'ArrowUp', 'Enter', 'Home', 'End'].includes(e.key) && !e.target.closest?.('.lijst__rol, .mappen, .lint, .mp-kop, .mp-greep, button, a, [role="button"]') && this.$refs.lijst && this.toonLijst) {
					// Pijltjes werken ook als de lijst niet de focus heeft (bijvoorbeeld na het lezen)
					this.$refs.lijst.toets(e)
				}
				return
			}
			const rijen = doelwitten()
			const een = doelBericht(rijen)
			// Staat de opsteller in het leesvenster, dan is het geopende bericht niet in beeld: alleen
			// werken op de selectie als de focus in de lijst staat
			const onzichtbaar = Boolean(this.inline) && !document.activeElement?.closest?.('.lijst__rol')
			const inLijst = !onzichtbaar && ['map', 'gecombineerd', 'opvolgen'].includes(staat.weergave.soort)
			const zeker = (f) => {
				f()
				return true
			}
			const metEen = (f) => Boolean(een && inLijst) && zeker(f)
			const metBericht = (f) => Boolean(rijen.length && inLijst) && zeker(f)
			const acties = {
				nieuw: () => zeker(() => nieuwBericht()),
				antwoord: () => metEen(() => beantwoord(een, false)),
				allen: () => metEen(() => beantwoord(een, true)),
				doorsturen: () => metEen(() => stuurDoor(een)),
				verwijder: () => metBericht(() => verwijder(rijen)),
				gelezen: () => metBericht(() => markeerGelezen(true, rijen)),
				ongelezen: () => metBericht(() => markeerGelezen(false, rijen)),
				vlag: () => metBericht(() => zetVlag(undefined, rijen)),
				archiveer: () => metBericht(() => archiveer(rijen)),
				verplaats: () => metBericht(() => {
					staat.dialoog = { soort: 'verplaats' }
				}),

				zoek: () => zeker(() => this.$refs.zoek.focus()),
				ververs: () => zeker(() => verversAlles()),
				sneltoetsen: () => zeker(() => {
					staat.dialoog = { soort: 'sneltoetsen' }
				}),
			}
			// Zonder bericht om iets mee te doen, gaat de toets gewoon naar de browser (OR12)
			if (acties[actie]?.()) {
				e.preventDefault()
			}
		},
	},
}
</script>

<style scoped>
.mp-toestand {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 32px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}

.mp-toestand h2 {
	margin: 8px 0 0;
	font-size: 20px;
	color: var(--color-main-text);
}

.mp-toestand p {
	margin: 0;
	max-width: 520px;
}

.mp-toestand .mp-knop {
	margin-top: 12px;
}

.mp-draai {
	animation: mp-draai 1s linear infinite;
}

.mp-kop {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 10px 14px 9px 0;
	flex: none;
	background: var(--mp-zij);
}

.mp-kop__naam {
	margin: 0;
	padding: 0 16px 0 20px;
	flex: 0 0 var(--mp-mappen);
	min-width: 0;
	display: flex;
	align-items: center;
	gap: 10px;
	font-size: 20px;
	letter-spacing: -.025em;
	line-height: 1.3;
	font-weight: 700;
	color: var(--mp-inkt);
}

.mp-kop__naam span:first-child {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.mp-kop__aantal {
	font-size: 13px;
	letter-spacing: 0;
	background: var(--mp-keuze);
	color: var(--mp-accent);
	border-radius: 12px;
	padding: 3px 8px;
}

.mp-kop .mp-tekstknop,
.mp-kop .mp-icoonknop {
	border-radius: var(--mp-hoek);
	color: var(--mp-neven);
}

.mp-kop .mp-tekstknop--aan {
	color: var(--mp-accent);
	background: var(--mp-keuze);
}

.mp-kop__vul {
	flex: 1 4 0;
}

.mp-leeg18 {
	width: 18px;
	flex: none;
}

.mp-band {
	margin: 0;
	padding: 6px 14px;
	background: var(--mp-oranje);
	color: #000;
	font-size: 13px;
	flex: none;
}

.mp-werk {
	flex: 1;
	min-height: 0;
	display: flex;
}

.mp-paneel {
	min-width: 0;
	min-height: 0;
}

.mp-paneel--mappen {
	flex: none;
	border-inline-end: 1px solid var(--mp-lijn);
}

.mp-midden {
	flex: 1;
	min-width: 0;
	min-height: 0;
	display: flex;
}

.mp-midden--onder {
	flex-direction: column;
}

.mp-midden--rechts .mp-paneel--lijst,
.mp-midden--onder .mp-paneel--lijst {
	flex: none;
	max-width: calc(100% - 260px);
	max-height: calc(100% - 140px);
}

.mp-midden--onder .mp-paneel--lijst {
	max-width: none;
}

.mp-midden--rechts .mp-paneel--lijst {
	max-height: none;
}

.mp-midden--enkel .mp-paneel--lijst,
.mp-paneel--lees {
	flex: 1;
}

.mp-paneel--agenda {
	flex: none;
	width: clamp(246px, 18vw, 320px);
	border-inline-start: 1px solid var(--mp-lijn);
}

.mp-greep {
	flex: none;
	width: 7px;
	margin: 0 -3px;
	cursor: col-resize;
	position: relative;
	z-index: 5;
	touch-action: none;
}

.mp-greep::after {
	content: '';
	position: absolute;
	inset: 0 3px;
	background: var(--color-border);
}

.mp-greep--liggend {
	width: auto;
	height: 7px;
	margin: -3px 0;
	cursor: row-resize;
}

.mp-greep--liggend::after {
	inset: 3px 0;
}

.mp-greep:hover::after,
.mp-greep:focus-visible::after {
	background: var(--color-primary-element);
	inset: 0 2px;
}

.mp-greep--liggend:hover::after,
.mp-greep--liggend:focus-visible::after {
	inset: 2px 0;
}

.mp-greep:focus-visible {
	outline: none;
}

.mp-vraagtekst {
	margin: 0 0 8px;
}

/* Smal scherm: één paneel tegelijk */
.mp--smal .mp-paneel--mappen {
	flex: 1;
	border: 0;
}

.mp--smal .mp-kop {
	padding: 8px;
	gap: 4px;
}

.mp--smal .mp-kop__vul {
	display: none;
}

@media (min-width: 901px) and (max-width: 1130px) {
	.mp-kop [data-knop="agenda"] > span:last-child,
	.mp-kop [data-knop="weergave"] > span:last-child {
		display: none;
	}

	.mp-paneel--mappen {
		max-width: 29%;
	}

	.mp-paneel--agenda {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		z-index: 20;
		box-shadow: var(--mp-schaduw);
	}

	.mp-werk {
		position: relative;
	}
}
</style>
