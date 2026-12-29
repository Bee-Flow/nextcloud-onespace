<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<Dialoog :titel="t('Instellingen van OneSpace Mail')" breed @sluit="sluiten">
		<div class="inst">
			<div class="inst__tabs" role="tablist" :aria-label="t('Onderdelen')">
				<button
					v-for="x in tabs"
					:key="x.id"
					type="button"
					role="tab"
					:aria-selected="tab === x.id"
					class="inst__tab"
					:class="{ 'inst__tab--actief': tab === x.id }"
					:data-inst-tab="x.id"
					@click="tab = x.id">
					{{ x.naam }}
				</button>
			</div>

			<div v-if="tab === 'weergave'" class="inst__paneel" role="tabpanel">
				<fieldset class="inst__groep">
					<legend>{{ t('Leesvenster') }}</legend>
					<div class="inst__keuzes">
						<label
							v-for="k in leesKeuzes"
							:key="k.id"
							class="inst__kaart"
							:class="{ 'inst__kaart--aan': vk.leesvenster === k.id }">
							<input
								type="radio"
								name="leesvenster"
								:value="k.id"
								:checked="vk.leesvenster === k.id"
								:data-inst="'lees-' + k.id"
								@change="zet('leesvenster', k.id)">
							<span class="inst__schets" :class="'inst__schets--' + k.id"><i /><i /><i /></span>
							<span>{{ k.naam }}</span>
						</label>
					</div>
				</fieldset>
				<fieldset class="inst__groep">
					<legend>{{ t('Dichtheid') }}</legend>
					<div class="inst__keuzes">
						<label
							v-for="k in dichtKeuzes"
							:key="k.id"
							class="inst__kaart"
							:class="{ 'inst__kaart--aan': vk.dichtheid === k.id }">
							<input
								type="radio"
								name="dichtheid"
								:value="k.id"
								:checked="vk.dichtheid === k.id"
								:data-inst="'dicht-' + k.id"
								@change="zet('dichtheid', k.id)">
							<span>{{ k.naam }}</span>
							<small>{{ k.uitleg }}</small>
						</label>
					</div>
				</fieldset>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.agendaPaneel"
						data-inst="agenda"
						@change="zet('agendaPaneel', $event.target.checked)">
					<span>{{ t('Paneel met de afspraken van vandaag tonen') }}</span>
				</label>
			</div>

			<div v-if="tab === 'berichten'" class="inst__paneel" role="tabpanel">
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.gesprekken"
						data-inst="gesprekken"
						@change="zet('gesprekken', $event.target.checked, true)">
					<span><strong>{{ t('Berichten groeperen als gesprekken') }}</strong><br>{{ t('Antwoorden op hetzelfde onderwerp staan bij elkaar.') }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.prioriteit"
						data-inst="prioriteit"
						@change="zet('prioriteit', $event.target.checked, true)">
					<span><strong>{{ t('Tabbladen Prioriteit en Overige in Postvak IN') }}</strong><br>{{ t('Prioriteit toont de berichten die Mail als belangrijk heeft gemarkeerd.') }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.groeperen"
						data-inst="groeperen"
						@change="zet('groeperen', $event.target.checked)">
					<span>{{ t('Lijst groeperen op datum (Vandaag, Gisteren, …)') }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.bevestigVerwijderen"
						data-inst="bevestig"
						@change="zet('bevestigVerwijderen', $event.target.checked)">
					<span>{{ t('Eerst vragen voordat een bericht wordt verwijderd') }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.afbeeldingenAltijd"
						data-inst="afbeeldingen"
						@change="zet('afbeeldingenAltijd', $event.target.checked)">
					<span><strong>{{ t('Afbeeldingen van buiten altijd laden') }}</strong><br>{{ t('Niet aangeraden: afzenders kunnen dan zien dat je het bericht hebt geopend.') }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.meldingen && toestemming === 'granted'"
						data-inst="meldingen"
						@change="zetMeldingen($event.target.checked, $event)">
					<span><strong>{{ t('Melding bij nieuwe mail') }}</strong><br>{{ meldingUitleg }}</span>
				</label>
				<label class="inst__vink">
					<input
						type="checkbox"
						:checked="vk.achtergrondSync"
						:disabled="syncBezig"
						data-inst="submappen"
						@change="zetSubmappen($event.target.checked)">
					<span><strong>{{ t('Submappen ook bijwerken als ze dicht zijn') }}</strong><br>{{ t('Zo vind je mail die een regel in een submap zet meteen bij het zoeken en klopt de teller. Archief, Verzonden, Ongewenst en Prullenbak blijven zoals ze zijn.') }}</span>
				</label>
				<template v-if="agendaKan">
					<label v-for="a in staat.accounts" :key="'imip' + a.id" class="inst__vink">
						<input
							type="checkbox"
							:checked="Boolean(a.imipCreate)"
							:disabled="imipBezig"
							:data-inst="'imip-' + a.id"
							@change="zetImip(a, $event)">
						<span><strong>{{ staat.accounts.length > 1 ? t('Nieuwe uitnodigingen meteen als voorlopig in mijn agenda zetten (zoals Gmail): {account}', { account: a.emailAddress }) : t('Nieuwe uitnodigingen meteen als voorlopig in mijn agenda zetten (zoals Gmail)') }}</strong><br>{{ t('Werkt ook voor uitnodigingen die je nog niet geopend hebt. Een uitnodiging van een onbekende afzender komt dan ook in je agenda.') }}</span>
					</label>
				</template>
				<label class="mp-veld inst__smal">
					<span>{{ t('Verzenden ongedaan maken') }}</span>
					<select :value="vk.ongedaanSeconden" data-inst="ongedaan" @change="zet('ongedaanSeconden', Number($event.target.value))">
						<option :value="0">
							{{ t('Uit (direct verzenden)') }}
						</option>
						<option v-for="s in [5, 10, 20, 30]" :key="s" :value="s">
							{{ t('{seconden} seconden bedenktijd', { seconden: s }) }}
						</option>
					</select>
				</label>
				<label v-if="staat.accounts.length > 1" class="mp-veld inst__smal">
					<span>{{ t('Standaardaccount voor nieuwe berichten') }}</span>
					<select :value="vk.standaardAccount || staat.accounts[0].id" data-inst="standaardaccount" @change="zet('standaardAccount', Number($event.target.value))">
						<option v-for="a in staat.accounts" :key="a.id" :value="a.id">
							{{ a.name }} &lt;{{ a.emailAddress }}&gt;
						</option>
					</select>
				</label>
			</div>

			<div
				v-if="tab === 'filters'"
				class="inst__paneel"
				role="tabpanel"
				:aria-busy="String(filterLaden)">
				<p v-if="filterLaden" class="inst__uitleg">
					{{ t('Laden…') }}
				</p>
				<p
					v-else-if="!filter"
					class="inst__uitleg"
					role="alert"
					data-inst="filter-fout">
					{{ t('Deze instellingen konden niet worden geladen: {fout}', { fout: filterFout }) }}
				</p>
				<template v-else>
					<label class="inst__vink">
						<input
							type="checkbox"
							:checked="filter.prioriteitFilter === 'aan'"
							:disabled="filterBezig"
							data-inst="prioriteitfilter"
							@change="zetFilter('prioriteitFilter', $event)">
						<span><strong>{{ t('Nieuwe mail automatisch verdelen over Prioriteit en Overige') }}</strong><br>{{ t('Mail van mensen die je kent gaat naar Prioriteit, nieuwsbrieven en automatische berichten naar Overige. Met Markeren → Altijd in Prioriteit of Overige bepaal je het zelf per afzender.') }}</span>
					</label>
					<label class="inst__vink">
						<input
							type="checkbox"
							:checked="filter.contactenBewaren === 'aan'"
							:disabled="filterBezig"
							data-inst="contactenbewaren"
							@change="zetFilter('contactenBewaren', $event)">
						<span><strong>{{ t('Mensen aan wie ik mail automatisch als contact bewaren') }}</strong><br>{{ t('Ze komen in het adresboek "Automatisch bewaard". Verwijder je er een, dan komt die niet terug. Adressen als noreply@ worden overgeslagen.') }}</span>
					</label>
				</template>
			</div>

			<div v-if="tab === 'handtekening'" class="inst__paneel" role="tabpanel">
				<label v-if="staat.accounts.length > 1" class="mp-veld inst__smal">
					<span>{{ t('Account') }}</span>
					<select v-model="handAccount" data-inst="hand-account" @change="wisselAccount">
						<option v-for="a in staat.accounts" :key="a.id" :value="a.id">
							{{ a.name }} &lt;{{ a.emailAddress }}&gt;
						</option>
					</select>
				</label>
				<div class="hand">
					<div class="hand__lijst" role="list" :aria-label="t('Handtekeningen van dit account')">
						<div
							v-for="h in werk.lijst"
							:key="h.id"
							role="listitem"
							class="hand__rij"
							:class="{ 'hand__rij--aan': h.id === handId }"
							:data-hand="h.naam">
							<button
								type="button"
								class="hand__kies"
								data-inst="hand-kies"
								:aria-current="h.id === handId ? 'true' : null"
								@click="kiesHand(h.id)">
								<span class="hand__naam">{{ h.naam || t('Zonder naam') }}</span>
								<span v-if="h.id === werk.standaard" class="hand__std" data-inst="hand-is-standaard">{{ t('Standaard') }}</span>
							</button>
						</div>
						<button
							type="button"
							class="mp-knop hand__nieuw"
							data-inst="hand-nieuw"
							@click="nieuweHand">
							<IconPlus :size="18" />
							{{ t('Nieuwe handtekening') }}
						</button>
					</div>
					<div v-if="handId" class="hand__bewerk">
						<label class="mp-veld">
							<span>{{ t('Naam') }}</span>
							<input
								ref="handNaam"
								v-model="handNaam"
								type="text"
								maxlength="60"
								data-inst="hand-naam"
								@input="werkNaam">
						</label>
						<label class="inst__vink">
							<input
								type="checkbox"
								:checked="werk.standaard === handId"
								data-inst="hand-standaard"
								@change="zetStandaard($event.target.checked)">
							<span>{{ t('Standaard voor dit account: komt vanzelf onder nieuwe berichten, antwoorden en doorgestuurde berichten') }}</span>
						</label>
						<div class="hand__balk" role="toolbar" :aria-label="t('Opmaak')">
							<Opmaakbalk
								ref="balk"
								:editor="() => $refs.handEditor"
								soort="handtekening"
								@gewijzigd="handGewijzigd"
								@fout="meldFout($event)" />
						</div>
						<div
							ref="handEditor"
							class="hand__editor mp-berichttekst mp-bewerkbaar mp-papier"
							contenteditable="true"
							role="textbox"
							aria-multiline="true"
							:aria-label="t('Tekst van de handtekening')"
							data-inst="handtekening"
							@input="handGewijzigd"
							@paste="plakHand"
							@dragover.prevent
							@drop.prevent="laatVallenHand" />
						<div class="hand__voorbeeld" data-inst="hand-voorbeeld">
							<div class="hand__vbkop">
								{{ t('Voorbeeld in een bericht') }}
							</div>
							<!-- eslint-disable-next-line vue/no-v-html -- door schoonHtml (DOMPurify) gehaald -->
							<div class="mp-berichttekst mp-papier" v-html="voorbeeld" />
						</div>
						<p class="inst__uitleg">
							{{ t('De standaardhandtekening wordt ook bij het account in Nextcloud Mail bewaard en geldt dus ook in de Mail-app. In een bericht kies je een andere handtekening bij "Handtekening".') }}
						</p>
						<div class="hand__knoppen">
							<button
								type="button"
								class="mp-knop mp-knop--primair"
								data-inst="hand-bewaar"
								:disabled="bezig"
								@click="bewaarHandtekening()">
								{{ t('Handtekeningen opslaan') }}
							</button>
							<button
								type="button"
								class="mp-knop"
								data-inst="hand-verwijder"
								:disabled="bezig"
								@click="verwijderHand">
								<IconDelete :size="18" />
								{{ t('Verwijderen') }}
							</button>
						</div>
					</div>
					<p v-else class="inst__uitleg hand__leeg">
						{{ t('Dit account heeft nog geen handtekening. Klik op "Nieuwe handtekening".') }}
					</p>
				</div>
			</div>
		</div>
		<template #knoppen>
			<button
				type="button"
				class="mp-knop mp-knop--primair"
				data-inst="klaar"
				@click="sluiten">
				{{ t('Klaar') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import { reactive } from 'vue'
import IconPlus from 'vue-material-design-icons/Plus.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Dialoog from './Dialoog.vue'
import Opmaakbalk from './Opmaakbalk.vue'
import { bewaar, blokHtml, hand, naarMail, nieuwId, vanAccount, werkBij } from '../handtekeningen.js'
import * as api from '../services/api.js'
import { TOEGESTAAN } from '../services/beeld.js'
import { vraag } from '../services/dialoog.js'
import { kaleTekst, plakHtml, schoonHtml } from '../services/tekst.js'
import { APPS, laadLijst, meld, meldFout, staat, standaardAccount, zetSubmappenSync, zetVoorkeur } from '../store.js'

/**
 * Zet (of wis) de gegevens van één account.
 *
 * @param {number} id account
 * @param {object|null} e gegevens
 */
function zetAccount(id, e) {
	if (e) {
		hand.data.accounts[String(id)] = e
	} else {
		delete hand.data.accounts[String(id)]
	}
}

/**
 * @param {string} html HTML uit de editor
 * @return {string}
 */
function netjes(html) {
	let h = schoonHtml(html).trim()
	for (let vorig = ''; vorig !== h;) {
		vorig = h
		h = h.replace(/(?:<br\s*\/?>|&nbsp;|\s|<(p|div)>(?:<br\s*\/?>|&nbsp;|\s)*<\/\1>)+$/i, '').trim()
	}
	return kaleTekst(h) || /<img\b/i.test(h) ? h : ''
}

export default {
	name: 'Instellingen',
	components: { Dialoog, IconDelete, IconPlus, Opmaakbalk },
	props: {
		begin: { type: String, default: 'weergave' },
	},

	emits: ['sluit'],
	data() {
		return { staat, vk: staat.vk, tab: this.begin, handAccount: standaardAccount().id, werk: reactive({ standaard: null, lijst: [] }), handId: null, handNaam: '', handVuil: false, handVorig: null, handVraagt: false, agendaKan: Boolean(APPS.calendar), imipBezig: false, syncBezig: false, filter: null, filterFout: '', filterLaden: true, filterBezig: false, bezig: false, toestemming: typeof Notification !== 'undefined' ? Notification.permission : 'denied' }
	},

	computed: {
		tabs() {
			return [{ id: 'weergave', naam: this.t('Weergave') }, { id: 'berichten', naam: this.t('Berichten') }, { id: 'filters', naam: this.t('Filters') }, { id: 'handtekening', naam: this.t('Handtekeningen') }]
		},

		/** Het bericht in het voorbeeld, met de gekozen handtekening eronder. */
		voorbeeld() {
			const h = this.werk.lijst.find((x) => x.id === this.handId)
			return schoonHtml(`<p>${this.t('Beste Karel,')}</p><p>${this.t('Hierbij het verslag van ons overleg.')}</p>`) + blokHtml(h ? { ...h, html: h.html } : null)
		},

		leesKeuzes() {
			return [{ id: 'rechts', naam: this.t('Rechts') }, { id: 'onder', naam: this.t('Onder') }, { id: 'uit', naam: this.t('Uit') }]
		},

		dichtKeuzes() {
			return [
				{ id: 'compact', naam: this.t('Compact'), uitleg: this.t('zoveel mogelijk berichten in beeld') },
				{ id: 'normaal', naam: this.t('Normaal'), uitleg: this.t('met een regel voorbeeldtekst') },
				{ id: 'ruim', naam: this.t('Ruim'), uitleg: this.t('veel lucht, grote klikvlakken') },
			]
		},

		meldingUitleg() {
			if (typeof Notification === 'undefined') {
				return this.t('Deze browser ondersteunt geen meldingen.')
			}
			if (this.toestemming === 'denied') {
				return this.t('De browser blokkeert meldingen voor deze site. Sta ze toe in de site-instellingen van je browser.')
			}
			if (this.toestemming !== 'granted' && this.vk.meldingen) {
				return this.t('Deze browser heeft nog geen toestemming gegeven. Vink aan om toe te staan.')
			}
			return this.t('Je krijgt een melding van de browser bij nieuwe mail in Postvak IN, en binnen een paar minuten bij mail die een regel in een andere map zet, zolang OneSpace Mail in een tabblad open staat en dat tabblad niet in beeld is.')
		},
	},

	mounted() {
		this.laadHandtekening()
		this.laadFilter()
	},

	methods: {
		zet(sleutel, waarde, herlaad = false) {
			zetVoorkeur(sleutel, waarde)
			if (herlaad) {
				laadLijst()
			}
		},

		async zetMeldingen(aan, ev) {
			if (aan && typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
				this.toestemming = await Notification.requestPermission()
				if (this.toestemming !== 'granted') {
					zetVoorkeur('meldingen', false)
					ev.target.checked = false
					meldFout(this.t('De browser heeft geen toestemming gegeven voor meldingen.'))
					return
				}
			}
			zetVoorkeur('meldingen', aan)
		},

		/**
		 * Nieuwe uitnodigingen door Mail meteen in de agenda laten zetten, per account (AG1).
		 *
		 * @param {object} account account
		 * @param {Event} ev wijziging van het vinkje
		 */
		async zetImip(account, ev) {
			const aan = ev.target.checked
			this.imipBezig = true
			try {
				await api.patchAccount(account.id, { imipCreate: aan })
				account.imipCreate = aan
			} catch (e) {
				ev.target.checked = !aan
				meldFout(this.t('De instelling opslaan is mislukt: {fout}', { fout: api.foutTekst(e) }))
			} finally {
				this.imipBezig = false
			}
		},

		async laadFilter() {
			try {
				this.filter = (await api.filterStand()).voorkeuren || null
			} catch (e) {
				this.filterFout = api.foutTekst(e)
			} finally {
				this.filterLaden = false
			}
		},

		/**
		 * @param {'contactenBewaren'|'prioriteitFilter'} sleutel schakelaar
		 * @param {Event} ev wijziging van het vinkje
		 */
		async zetFilter(sleutel, ev) {
			const waarde = ev.target.checked ? 'aan' : 'uit'
			this.filterBezig = true
			try {
				await api.zetFilter(sleutel, waarde)
				this.filter[sleutel] = waarde
			} catch (e) {
				ev.target.checked = this.filter[sleutel] === 'aan'
				meldFout(this.t('De instelling opslaan is mislukt: {fout}', { fout: api.foutTekst(e) }))
			} finally {
				this.filterBezig = false
			}
		},

		async zetSubmappen(aan) {
			this.syncBezig = true
			try {
				await zetSubmappenSync(aan)
			} finally {
				this.syncBezig = false
			}
		},

		laadHandtekening() {
			const account = staat.accounts.find((a) => a.id === this.handAccount)
			let e = vanAccount(this.handAccount)
			if (!e && account) {
				const tijdelijk = { accounts: {} }
				werkBij(tijdelijk, [account])
				e = tijdelijk.accounts[String(account.id)]
			}
			this.werk = reactive(structuredClone({ standaard: e?.standaard || null, lijst: e?.lijst || [] }))
			this.handVuil = false
			this.handVorig = this.handAccount
			this.toonHand(this.werk.standaard || this.werk.lijst[0]?.id || null)
		},

		/** Zet de tekst van de editor in de werkkopie. */
		bewaarInWerk() {
			const h = this.werk.lijst.find((x) => x.id === this.handId)
			if (h && this.$refs.handEditor) {
				h.html = this.$refs.handEditor.innerHTML
			}
		},

		toonHand(id) {
			this.handId = id
			const h = this.werk.lijst.find((x) => x.id === id)
			this.handNaam = h?.naam || ''
			this.$nextTick(() => {
				if (this.$refs.handEditor) {
					this.$refs.handEditor.innerHTML = schoonHtml(h?.html || '')
				}
			})
		},

		kiesHand(id) {
			this.bewaarInWerk()
			this.toonHand(id)
		},

		handGewijzigd() {
			this.bewaarInWerk()
			this.handVuil = true
		},

		werkNaam() {
			const h = this.werk.lijst.find((x) => x.id === this.handId)
			if (h) {
				h.naam = this.handNaam
				this.handVuil = true
			}
		},

		zetStandaard(aan) {
			if (aan) {
				this.werk.standaard = this.handId
			} else if (this.werk.standaard === this.handId) {
				this.werk.standaard = null
			}
			this.handVuil = true
		},

		nieuweHand() {
			this.bewaarInWerk()
			const id = nieuwId()
			this.werk.lijst.push({ id, naam: this.t('Handtekening {nummer}', { nummer: this.werk.lijst.length + 1 }), html: '' })
			if (!this.werk.standaard) {
				this.werk.standaard = id
			}
			this.handVuil = true
			this.toonHand(id)
			this.$nextTick(() => this.$refs.handNaam?.select())
		},

		async verwijderHand() {
			const h = this.werk.lijst.find((x) => x.id === this.handId)
			if (!h || !await vraag({ titel: this.t('Handtekening verwijderen?'), tekst: this.t('"{naam}" wordt verwijderd.', { naam: h.naam }), knop: this.t('Verwijderen'), gevaar: true })) {
				return
			}
			this.werk.lijst = this.werk.lijst.filter((x) => x.id !== h.id)
			if (this.werk.standaard === h.id) {
				this.werk.standaard = this.werk.lijst[0]?.id || null
			}
			this.handId = null
			this.handVuil = true
			if (await this.bewaarHandtekening()) {
				this.toonHand(this.werk.standaard || this.werk.lijst[0]?.id || null)
			}
		},

		plakHand(e) {
			const cb = e.clipboardData
			if (!cb) {
				return
			}
			e.preventDefault()
			const beelden = [...(cb.files || [])].filter((f) => TOEGESTAAN.includes(f.type))
			const plak = plakHtml(cb.getData('text/html'))
			const tekst = cb.getData('text/plain')
			if (plak.bruikbaar) {
				document.execCommand('insertHTML', false, plak.html)
			} else if (beelden.length) {
				this.$refs.balk.voegBeeldenIn(beelden)
				return
			} else if (tekst) {
				document.execCommand('insertText', false, tekst)
			} else {
				return
			}
			this.handGewijzigd()
		},

		laatVallenHand(e) {
			const beelden = [...(e.dataTransfer?.files || [])].filter((f) => TOEGESTAAN.includes(f.type))
			if (beelden.length) {
				this.$refs.balk.voegBeeldenIn(beelden, { x: e.clientX, y: e.clientY })
			}
		},

		meldFout,

		/**
		 * Vraag bij niet-opgeslagen wijzigingen of de handtekeningen (van account `id`) bewaard moeten worden.
		 *
		 * @param {number} id account waarvan de handtekeningen open staan
		 * @return {Promise<boolean>} false als de vraag al open stond of opslaan mislukte
		 */
		async vraagOpslaan(id) {
			this.bewaarInWerk()
			if (!this.handVuil) {
				return true
			}
			if (this.handVraagt) {
				return false
			}
			this.handVraagt = true
			try {
				const ok = await vraag({ titel: this.t('Handtekening opslaan?'), tekst: this.t('Je hebt de handtekening gewijzigd maar nog niet opgeslagen.'), knop: this.t('Opslaan'), nee: this.t('Niet opslaan') })
				return ok ? await this.bewaarHandtekening(id) : true
			} finally {
				this.handVraagt = false
			}
		},

		async wisselAccount() {
			const nieuw = this.handAccount
			this.handAccount = this.handVorig
			if (await this.vraagOpslaan(this.handVorig)) {
				this.handAccount = nieuw
				this.laadHandtekening()
			}
		},

		async sluiten() {
			if (await this.vraagOpslaan(this.handAccount)) {
				this.$emit('sluit')
			}
		},

		async bewaarHandtekening(id = this.handAccount) {
			this.bewaarInWerk()
			const account = staat.accounts.find((a) => a.id === id)
			if (!account) {
				return false
			}
			this.bezig = true
			const vorig = vanAccount(id)
			try {
				const lijst = this.werk.lijst.map((h) => ({ id: h.id, naam: (h.naam || '').trim() || this.t('Zonder naam'), html: netjes(h.html) }))
				const standaard = lijst.some((h) => h.id === this.werk.standaard) ? this.werk.standaard : null
				zetAccount(id, { standaard, lijst, mail: vorig?.mail ?? (account.signature || '') })
				// Eerst Mail (dan klopt "mail" in wat we daarna bewaren), dan de eigen gegevens
				await naarMail(account)
				await bewaar([String(id)])
				this.werk.lijst.forEach((h, i) => {
					h.naam = lijst[i].naam
				})
				this.handNaam = this.werk.lijst.find((x) => x.id === this.handId)?.naam || ''
				this.handVuil = false
				meld(this.t('Handtekening opgeslagen'), { soort: 'goed' })
				return true
			} catch (e) {
				zetAccount(id, vorig)
				meldFout(this.t('De handtekening opslaan is mislukt: {fout}', { fout: e?.response ? api.foutTekst(e) : e.message }))
				return false
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.inst__tabs {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	border-bottom: 1px solid var(--color-border);
	margin-bottom: 14px;
}

.inst__tab {
	margin: 0;
	padding: 8px 14px;
	border: 0;
	border-bottom: 3px solid transparent;
	border-radius: 0;
	background: transparent;
	color: var(--color-text-maxcontrast);
	font: inherit;
	font-weight: 600;
	cursor: pointer;
}

.inst__tab--actief {
	color: var(--color-main-text);
	border-bottom-color: var(--color-primary-element);
}

.inst__paneel {
	display: flex;
	flex-direction: column;
	gap: 12px;
	min-height: 320px;
}

.inst__groep {
	margin: 0;
	padding: 0;
	border: 0;
}

.inst__groep legend {
	padding: 0;
	margin-bottom: 6px;
	font-weight: 700;
}

.inst__keuzes {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
}

.inst__kaart {
	flex: 1;
	min-width: 130px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
	padding: 10px;
	border: 2px solid var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
	cursor: pointer;
	text-align: center;
}

.inst__kaart small {
	color: var(--color-text-maxcontrast);
}

.inst__kaart--aan {
	border-color: var(--color-primary-element);
	background: var(--color-primary-element-light);
}

.inst__kaart input {
	position: absolute;
	opacity: 0;
	pointer-events: none;
}

.inst__kaart:focus-within {
	outline: 2px solid var(--color-primary-element);
	outline-offset: 2px;
}

.inst__schets {
	display: grid;
	width: 84px;
	height: 52px;
	gap: 3px;
	grid-template-columns: 18px 26px 1fr;
}

.inst__schets i {
	border-radius: 3px;
	background: var(--color-text-maxcontrast);
	opacity: .45;
}

.inst__schets i:last-child {
	opacity: .8;
	background: var(--color-primary-element);
}

.inst__schets--onder {
	grid-template-columns: 18px 1fr;
	grid-template-rows: 1fr 1fr;
}

.inst__schets--onder i:first-child {
	grid-row: 1 / 3;
}

.inst__schets--uit {
	grid-template-columns: 18px 1fr;
}

.inst__schets--uit i:last-child {
	display: none;
}

.inst__vink {
	display: flex;
	gap: 10px;
	align-items: flex-start;
}

.inst__vink input {
	margin-top: 3px;
}

.inst__smal {
	max-width: 420px;
}

.inst__uitleg {
	margin: 0;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.inst__waarschuwing {
	color: var(--color-warning-text, var(--color-main-text));
	font-weight: 600;
}

.hand {
	display: grid;
	grid-template-columns: minmax(160px, 220px) 1fr;
	gap: 16px;
	align-items: start;
}

.hand__lijst {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.hand__kies {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 6px;
	width: 100%;
	margin: 0;
	padding: 8px 10px;
	border: 1px solid var(--color-border);
	border-radius: var(--border-radius, 6px);
	background: transparent;
	color: inherit;
	text-align: start;
	cursor: pointer;
}

.hand__rij--aan .hand__kies {
	border-color: var(--color-primary-element);
	background: var(--color-primary-element-light);
}

.hand__naam {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.hand__std {
	flex: none;
	padding: 1px 6px;
	border-radius: 8px;
	background: var(--color-primary-element);
	color: var(--color-primary-element-text);
	font-size: 11px;
}

.hand__nieuw {
	margin-top: 6px;
}

.hand__bewerk {
	min-width: 0;
}

.hand__balk {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 2px;
	padding: 4px 6px;
	border: 1px solid var(--color-border-dark);
	border-bottom: 0;
	border-radius: var(--border-radius, 6px) var(--border-radius, 6px) 0 0;
}

.inst .hand__editor[contenteditable] {
	width: auto;
	max-width: none;
	min-height: 130px;
	max-height: 320px;
	margin: 0;
	overflow: auto;
	padding: 10px 12px;
	border: 1px solid var(--color-border-dark);
	border-radius: 0 0 var(--border-radius, 6px) var(--border-radius, 6px);
	background: var(--color-main-background);
	color: var(--color-main-text);
	cursor: text;
}

.hand__voorbeeld {
	margin-top: 12px;
	padding: 10px 12px;
	border: 1px dashed var(--color-border-dark);
	border-radius: var(--border-radius, 6px);
	max-height: 260px;
	overflow: auto;
}

.hand__vbkop {
	margin-bottom: 6px;
	font-size: 12px;
	color: var(--color-text-maxcontrast);
}

.hand__knoppen {
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
}

@media (max-width: 720px) {
	.hand {
		grid-template-columns: 1fr;
	}
}
</style>
