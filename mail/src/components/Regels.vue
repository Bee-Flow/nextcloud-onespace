<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Regels: de Sieve-filters van Nextcloud Mail, met een eenvoudige editor. -->
<template>
	<Dialoog :titel="t('Regels voor binnenkomende mail')" breed @sluit="sluiten">
		<div class="rg__account">
			<label class="mp-veld">
				<span>{{ t('Account') }}</span>
				<select
					v-model="accountId"
					data-rg="account"
					:disabled="bezig"
					@change="wisselAccount">
					<option v-for="a in staat.accounts" :key="a.id" :value="a.id">
						{{ a.name }} &lt;{{ a.emailAddress }}&gt;
					</option>
				</select>
			</label>
		</div>
		<p v-if="!account.sieveEnabled" class="rg__uitleg rg__uitleg--let" data-rg="geen-sieve">
			{{ t('Voor dit account staan filters op de mailserver (Sieve) niet aan. Zet ze aan in de Mail-app: Accountinstellingen → Sieve-server. Daarna kun je hier regels maken.') }}
			{{ t('Regels die in de webmail van je mailprovider zijn ingesteld, kunnen wel actief zijn; OneSpace Mail kan ze dan niet tonen.') }}
		</p>
		<p v-else-if="laden" class="rg__uitleg">
			{{ t('Regels laden…') }}
		</p>
		<p v-else-if="fout" class="rg__uitleg rg__uitleg--let" role="alert">
			{{ fout }}
		</p>
		<template v-else>
			<p class="rg__uitleg">
				{{ t('Regels worden op de mailserver uitgevoerd zodra er mail binnenkomt, ook als je niet bent ingelogd. OneSpace Mail-regels gelden van boven naar beneden, na de regels die elders zijn gemaakt.') }}
			</p>
			<p
				v-if="externFout"
				class="rg__uitleg rg__uitleg--let"
				data-rg="extern-fout"
				role="alert">
				{{ t('Of er ook regels zijn die buiten OneSpace Mail zijn gemaakt, kon niet worden nagegaan: {fout}', { fout: externFout }) }}
			</p>
			<section
				v-if="extern.regels.length"
				class="rg__extern"
				data-rg="extern"
				:aria-label="t('Regels die buiten OneSpace Mail zijn gemaakt')">
				<p>
					{{ t('Er zijn ook regels die buiten OneSpace Mail zijn gemaakt (bijvoorbeeld in de webmail van mailbox.org). Die worden eerst uitgevoerd en kunnen hier niet bewerkt worden.') }}
				</p>
				<ul>
					<li v-for="(x, i) in extern.regels" :key="i">
						<strong>{{ x.naam || t('(naamloze regel)') }}</strong>
						<span v-if="x.acties.length"> · {{ externeZin(x) }}</span>
					</li>
				</ul>
				<button
					type="button"
					class="mp-linkknop"
					data-rg="technisch"
					:aria-expanded="String(technisch)"
					@click="technisch = !technisch">
					{{ technisch ? t('Technische tekst verbergen') : t('Technische tekst tonen') }}
				</button>
				<pre v-if="technisch">{{ extern.ruw }}</pre>
			</section>
			<p
				v-if="extern.kapot"
				class="rg__uitleg rg__uitleg--let"
				data-rg="kapot"
				role="alert">
				{{ kapotTekst }}
			</p>
			<ul class="rg__lijst">
				<li
					v-for="(r, i) in regels"
					:key="i"
					class="rg__regel"
					:class="{ 'rg__regel--open': open === i }"
					:data-regel="r.name">
					<div class="rg__kop">
						<label class="rg__aan" :title="t('Regel aan of uit')">
							<input
								v-model="r.enable"
								type="checkbox"
								:aria-label="t('Regel {naam} aan of uit', { naam: r.name })"
								@change="gewijzigd = true">
						</label>
						<button
							type="button"
							class="rg__naam"
							:aria-expanded="String(open === i)"
							@click="open = open === i ? null : i">
							<strong>{{ r.name || t('(naamloze regel)') }}</strong>
							<span>{{ samenvatting(r) }}</span>
							<span v-if="mapWegIn(r)" class="rg__weg">{{ t('Map bestaat niet meer') }}</span>
							<span v-if="vreemdIn(r)" class="rg__weg" data-rg="vreemd-regel">{{ t('Let op: stuurt mail door naar {adres}; dat is geen adres van je eigen accounts', { adres: vreemdIn(r) }) }}</span>
						</button>
						<button
							type="button"
							class="mp-icoonknop"
							:disabled="i === 0"
							:title="t('Omhoog')"
							:aria-label="t('Regel omhoog')"
							@click="schuif(i, -1)">
							<IconUp :size="18" />
						</button>
						<button
							type="button"
							class="mp-icoonknop"
							:disabled="i === regels.length - 1"
							:title="t('Omlaag')"
							:aria-label="t('Regel omlaag')"
							@click="schuif(i, 1)">
							<IconDown :size="18" />
						</button>
						<button
							type="button"
							class="mp-icoonknop"
							:title="t('Regel verwijderen')"
							:aria-label="t('Regel {naam} verwijderen', { naam: r.name })"
							data-rg="verwijder"
							@click="regels.splice(i, 1); gewijzigd = true; open = null">
							<IconDelete :size="18" />
						</button>
					</div>
					<div v-if="open === i" class="rg__lijf">
						<label class="mp-veld">
							<span>{{ t('Naam van de regel') }}</span>
							<input
								v-model="r.name"
								type="text"
								data-rg="naam"
								@input="gewijzigd = true">
						</label>
						<div class="rg__blok">
							<div class="rg__blokkop">
								<strong>{{ t('Als') }}</strong>
								<select v-model="r.operator" :aria-label="t('Alle of één van de voorwaarden')" @change="gewijzigd = true">
									<option value="allof">
										{{ t('alle voorwaarden kloppen') }}
									</option>
									<option value="anyof">
										{{ t('één van de voorwaarden klopt') }}
									</option>
								</select>
							</div>
							<div v-for="(test, j) in r.tests" :key="j" class="rg__rij">
								<select
									v-model="test.field"
									:aria-label="t('Veld')"
									data-rg="veld"
									@change="gewijzigd = true">
									<option value="from">
										{{ t('Afzender') }}
									</option>
									<option value="to">
										{{ t('Ontvanger') }}
									</option>
									<option value="subject">
										{{ t('Onderwerp') }}
									</option>
								</select>
								<select v-model="test.operator" :aria-label="t('Vergelijking')" @change="gewijzigd = true">
									<option value="contains">
										{{ t('bevat') }}
									</option>
									<option value="is">
										{{ t('is precies') }}
									</option>
									<option value="matches">
										{{ t('past op patroon (* en ?)') }}
									</option>
								</select>
								<input
									v-model="test.tekst"
									type="text"
									:aria-label="t('Waarde')"
									:placeholder="t('tekst (meer waarden: scheid met komma\'s)')"
									data-rg="waarde"
									@input="gewijzigd = true">
								<button
									type="button"
									class="mp-icoonknop"
									:disabled="r.tests.length < 2"
									:title="t('Voorwaarde weghalen')"
									:aria-label="t('Voorwaarde weghalen')"
									@click="r.tests.splice(j, 1); gewijzigd = true">
									<IconClose :size="18" />
								</button>
							</div>
							<button
								type="button"
								class="mp-linkknop"
								data-rg="plus-voorwaarde"
								@click="r.tests.push({ field: 'subject', operator: 'contains', values: [], tekst: '' }); gewijzigd = true">
								+ {{ t('Voorwaarde toevoegen') }}
							</button>
						</div>
						<div class="rg__blok">
							<div class="rg__blokkop">
								<strong>{{ t('Dan') }}</strong>
							</div>
							<div v-for="(actie, j) in r.actions" :key="j" class="rg__rij">
								<select
									:value="actieSoort(actie)"
									:aria-label="t('Actie')"
									data-rg="actie"
									@change="zetActie(actie, $event.target.value)">
									<option value="fileinto">
										{{ t('verplaats naar map') }}
									</option>
									<option value="vlag">
										{{ t('zet een vlag') }}
									</option>
									<option value="gelezen">
										{{ t('markeer als gelezen') }}
									</option>
									<option value="label">
										{{ t('geef een categorie') }}
									</option>
									<option value="redirect">
										{{ t('doorsturen naar adres') }}
									</option>
									<option value="keep">
										{{ t('bewaren in Postvak IN') }}
									</option>
									<option value="stop">
										{{ t('stop met verdere regels') }}
									</option>
									<option v-if="['systeem', 'overig'].includes(actieSoort(actie))" :value="actieSoort(actie)">
										{{ vasteActie(actie) }}
									</option>
								</select>
								<select
									v-if="actie.type === 'fileinto'"
									v-model="actie.mailbox"
									:aria-label="t('Map')"
									data-rg="map"
									@change="gewijzigd = true">
									<option v-if="mapWeg(actie)" :value="actie.mailbox">
										{{ t('{naam} (bestaat niet meer)', { naam: actie.mailbox }) }}
									</option>
									<option v-for="m in mappen" :key="m.name" :value="m.name">
										{{ m.pad }}
									</option>
								</select>
								<select
									v-else-if="actieSoort(actie) === 'label'"
									v-model="actie.flag"
									:aria-label="t('Categorie')"
									@change="gewijzigd = true">
									<option v-if="!staat.labels.some((l) => l.imapLabel === actie.flag)" :value="actie.flag">
										{{ actie.flag }}
									</option>
									<option v-for="l in staat.labels" :key="l.imapLabel" :value="l.imapLabel">
										{{ l.displayName }}
									</option>
								</select>
								<template v-else-if="actie.type === 'redirect'">
									<input
										v-model="actie.recipient"
										type="email"
										:aria-label="t('Adres om naar door te sturen')"
										:placeholder="t('naam@voorbeeld.nl')"
										data-rg="adres"
										@input="gewijzigd = true">
									<span
										v-if="vreemdAdres(actie)"
										class="rg__vreemd"
										role="img"
										data-rg="vreemd"
										:aria-label="t('Let op: dit adres hoort niet bij een van je eigen accounts')"
										:title="t('Let op: dit adres hoort niet bij een van je eigen accounts')">
										<IconAlert :size="18" />
									</span>
								</template>
								<span v-else class="rg__vul" />
								<button
									type="button"
									class="mp-icoonknop"
									:disabled="r.actions.length < 2"
									:title="t('Actie weghalen')"
									:aria-label="t('Actie weghalen')"
									@click="r.actions.splice(j, 1); gewijzigd = true">
									<IconClose :size="18" />
								</button>
							</div>
							<button type="button" class="mp-linkknop" @click="r.actions.push({ type: 'addflag', flag: '\\Flagged' }); gewijzigd = true">
								+ {{ t('Actie toevoegen') }}
							</button>
						</div>
					</div>
				</li>
			</ul>
			<p v-if="!regels.length && !extern.regels.length && !externFout" class="rg__leeg">
				{{ t('Er zijn nog geen regels. Maak er een om bijvoorbeeld nieuwsbrieven automatisch in een map te zetten.') }}
			</p>
			<button
				type="button"
				class="mp-knop"
				data-rg="nieuw"
				@click="nieuw">
				<IconPlus :size="18" /> {{ t('Nieuwe regel') }}
			</button>
			<p v-if="controle" class="rg__uitleg rg__uitleg--let" role="alert">
				{{ controle }}
			</p>
		</template>
		<template #knoppen>
			<button type="button" class="mp-knop" @click="sluiten">
				{{ gewijzigd ? t('Annuleren') : t('Sluiten') }}
			</button>
			<button
				type="button"
				class="mp-knop mp-knop--primair"
				data-rg="bewaar"
				:disabled="!gewijzigd || bezig || !account.sieveEnabled"
				@click="bewaar">
				{{ t('Regels opslaan') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import IconAlert from 'vue-material-design-icons/AlertOutline.vue'
import IconDown from 'vue-material-design-icons/ArrowDown.vue'
import IconUp from 'vue-material-design-icons/ArrowUp.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import IconPlus from 'vue-material-design-icons/Plus.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Dialoog from './Dialoog.vue'
import * as api from '../services/api.js'
import { vraag } from '../services/dialoog.js'
import { externeRegels, isAdres, waarden } from '../services/sieve.js'
import { mapNaam, mappenBoom, meld, mijnAdressen, staat, standaardAccount, zetAchtergrondSync } from '../store.js'

export default {
	name: 'Regels',
	components: { Dialoog, IconAlert, IconClose, IconDelete, IconDown, IconPlus, IconUp },
	emits: ['sluit'],
	data() {
		return {
			staat,
			accountId: standaardAccount().id,
			accountVorig: null,
			regels: [],
			// De regels zoals ze bij het laden op de server stonden (JSON), om een wijziging van elders te zien
			basis: null,
			extern: { regels: [], ruw: '', kapot: false },
			externFout: '',
			technisch: false,
			open: null,
			laden: true,
			fout: '',
			gewijzigd: false,
			bezig: false,
			vraagtOpslaan: false,
			controle: '',
		}
	},

	computed: {
		account() {
			return staat.accounts.find((a) => a.id === this.accountId)
		},

		kapotTekst() {
			return this.t('Het script op de mailserver is beschadigd: een blok van Nextcloud Mail is niet afgesloten. Opslaan zou regels weggooien en is daarom uitgeschakeld. Herstel het script in de webmail van je mailprovider.')
		},

		mappen() {
			const uit = []
			const loop = (knopen, voor) => {
				for (const k of knopen) {
					const pad = voor ? `${voor} / ${mapNaam(k.map)}` : mapNaam(k.map)
					uit.push({ name: k.map.name, pad })
					loop(k.kinderen, pad)
				}
			}
			loop(mappenBoom(this.accountId), '')
			return uit
		},
	},

	mounted() {
		this.laad()
	},

	methods: {
		async laad() {
			const accountId = this.accountId
			this.accountVorig = accountId
			this.regels = []
			this.basis = null
			this.extern = { regels: [], ruw: '', kapot: false }
			this.externFout = ''
			this.technisch = false
			this.open = null
			this.gewijzigd = false
			this.fout = ''
			this.controle = ''
			if (!this.account.sieveEnabled) {
				this.laden = false
				return
			}
			this.laden = true
			const [lijst, actief] = await Promise.allSettled([api.regels(accountId), api.sieveActief(accountId)])
			if (accountId !== this.accountId) {
				// Intussen is een ander account gekozen: deze regels horen daar niet bij
				return
			}
			this.laden = false
			if (lijst.status === 'rejected' || !Array.isArray(lijst.value)) {
				this.fout = this.t('De regels konden niet geladen worden: {fout}', { fout: api.foutTekst(lijst.reason || new Error(this.t('onverwacht antwoord'))) })
				return
			}
			if (actief.status === 'fulfilled' && typeof actief.value?.script === 'string') {
				this.extern = externeRegels(actief.value.script)
			} else {
				// Alleen dit verzoek mislukt: de gewone regels gewoon tonen (OR1)
				this.externFout = api.foutTekst(actief.reason || new Error(this.t('onverwacht antwoord')))
			}
			this.basis = JSON.stringify(lijst.value)
			// Onbekende velden blijven staan, zodat opslaan niets weggooit wat dit scherm niet kent
			this.regels = lijst.value.map((r) => ({
				...r,
				name: r.name || '',
				enable: r.enable !== false,
				operator: r.operator === 'anyof' ? 'anyof' : 'allof',
				tests: (r.tests || []).map((x) => ({ ...x, values: [...(x.values || [])], tekst: (x.values || []).join(', ') })),
				actions: (r.actions || []).map((x) => ({ ...x })),
				priority: r.priority ?? 0,
			}))
		},

		/**
		 * Vraag bij niet-opgeslagen wijzigingen of ze bewaard moeten worden (OR7).
		 *
		 * @return {Promise<boolean>} mag het venster dicht (of het account wisselen)?
		 */
		async vraagOpslaan() {
			if (!this.gewijzigd) {
				return true
			}
			if (this.vraagtOpslaan || this.bezig) {
				return false
			}
			this.vraagtOpslaan = true
			try {
				const antwoord = await vraag({
					titel: this.t('Wijzigingen in regels opslaan?'),
					tekst: this.t('Je hebt de regels gewijzigd maar nog niet opgeslagen.'),
					knop: this.t('Opslaan'),
					extraKnop: { label: this.t('Niet opslaan'), waarde: 'niet' },
				})
				return antwoord === 'niet' || (antwoord === true && await this.bewaar())
			} finally {
				this.vraagtOpslaan = false
			}
		},

		async sluiten() {
			if (await this.vraagOpslaan()) {
				this.$emit('sluit')
			}
		},

		async wisselAccount() {
			const nieuw = this.accountId
			this.accountId = this.accountVorig
			if (await this.vraagOpslaan()) {
				this.accountId = nieuw
				this.laad()
			}
		},

		nieuw() {
			this.regels.push({ name: this.t('Nieuwe regel'), enable: true, operator: 'allof', tests: [{ field: 'from', operator: 'contains', values: [], tekst: '' }], actions: [{ type: 'fileinto', mailbox: this.mappen[0]?.name || 'INBOX' }], priority: 0 })
			this.open = this.regels.length - 1
			this.gewijzigd = true
			this.$nextTick(() => {
				const veld = this.$el.querySelector('.rg__regel--open [data-rg="naam"]')
				veld?.focus()
				veld?.select()
			})
		},

		schuif(i, d) {
			const [r] = this.regels.splice(i, 1)
			this.regels.splice(i + d, 0, r)
			this.open = null
			this.gewijzigd = true
		},

		actieSoort(a) {
			if (a.type === 'addflag' || a.type === 'addsystemflag') {
				const f = String(a.flag || '').toLowerCase()
				if (f === '\\flagged' || f === '\\seen') {
					return f === '\\flagged' ? 'vlag' : 'gelezen'
				}
				return f.startsWith('\\') && !staat.labels.some((l) => l.imapLabel === a.flag) ? 'systeem' : 'label'
			}
			return ['fileinto', 'redirect', 'keep', 'stop'].includes(a.type) ? a.type : 'overig'
		},

		/**
		 * Tekst voor een actie die dit scherm niet kan instellen, maar wel moet tonen (OR5)
		 *
		 * @param {object} a actie uit de filterregel
		 */
		vasteActie(a) {
			if (this.actieSoort(a) === 'overig') {
				return this.t('onbekende actie ({soort})', { soort: String(a.type) })
			}
			const vlag = {
				'\\answered': this.t('markeer als beantwoord'),
				'\\deleted': this.t('markeer als verwijderd'),
				'\\draft': this.t('markeer als concept'),
			}[String(a.flag).toLowerCase()]
			return vlag || this.t('markeer met {vlag}', { vlag: String(a.flag) })
		},

		/**
		 * Verplaatst deze actie naar een map die er niet meer is (OR6)? Niet als de mappen niet geladen zijn.
		 *
		 * @param {object} a actie uit de filterregel
		 */
		mapWeg(a) {
			return a.type === 'fileinto' && this.mappen.length > 0 && !/^inbox$/i.test(a.mailbox) && !this.mappen.some((m) => m.name === a.mailbox)
		},

		mapWegIn(r) {
			return r.actions.some((a) => this.mapWeg(a))
		},

		/**
		 * Is het doorstuuradres geen eigen adres (OR5)? Een zelfde domein telt niet: dat kan van iedereen zijn.
		 *
		 * @param {object} a actie uit de filterregel
		 */
		vreemdAdres(a) {
			return a.type === 'redirect' && isAdres(a.recipient) && !mijnAdressen().includes(a.recipient.trim().toLowerCase())
		},

		/**
		 * De adressen buiten de eigen accounts waar een regel naartoe doorstuurt, altijd zichtbaar (uitlekroute).
		 *
		 * @param {object} r filterregel
		 */
		vreemdIn(r) {
			return r.actions.filter((a) => this.vreemdAdres(a)).map((a) => a.recipient.trim()).join(', ')
		},

		/**
		 * Korte zin over een regel die buiten OneSpace Mail gemaakt is (OR1)
		 *
		 * @param {object} x extern aangemaakte filterregel
		 */
		externeZin(x) {
			return x.acties.map((a) => {
				if (a.soort === 'fileinto') {
					const map = this.mappen.find((m) => m.name === a.doel)?.pad || a.doel
					return a.kopie ? this.t('zet een kopie in {map}', { map }) : this.t('verplaatst naar {map}', { map })
				}
				if (a.soort === 'redirect') {
					return this.t('stuurt door naar {adres}', { adres: a.doel })
				}
				return a.soort === 'discard' ? this.t('gooit weg') : this.t('weigert het bericht')
			}).join(', ')
		},

		zetActie(a, soort) {
			if (soort === this.actieSoort(a)) {
				return
			}
			Object.keys(a).forEach((k) => delete a[k])
			if (soort === 'fileinto') {
				Object.assign(a, { type: 'fileinto', mailbox: this.mappen[0]?.name || 'INBOX' })
			} else if (soort === 'vlag') {
				Object.assign(a, { type: 'addflag', flag: '\\Flagged' })
			} else if (soort === 'gelezen') {
				Object.assign(a, { type: 'addflag', flag: '\\Seen' })
			} else if (soort === 'label') {
				Object.assign(a, { type: 'addflag', flag: staat.labels[0]?.imapLabel || '$label1' })
			} else if (soort === 'redirect') {
				Object.assign(a, { type: 'redirect', recipient: '' })
			} else if (soort === 'keep') {
				Object.assign(a, { type: 'keep' })
			} else {
				Object.assign(a, { type: 'stop' })
			}
			this.gewijzigd = true
		},

		samenvatting(r) {
			const veld = { from: this.t('afzender'), to: this.t('ontvanger'), subject: this.t('onderwerp') }
			const hoe = { is: this.t('is'), contains: this.t('bevat'), matches: this.t('past op') }
			const als = r.tests.map((x) => `${veld[x.field] || x.field} ${hoe[x.operator] || x.operator} "${waarden(x).join(', ')}"`).join(r.operator === 'anyof' ? ` ${this.t('of')} ` : ` ${this.t('en')} `)
			const dan = r.actions.map((a) => {
				const s = this.actieSoort(a)
				if (s === 'fileinto') {
					return this.t('naar {map}', { map: this.mappen.find((m) => m.name === a.mailbox)?.pad || a.mailbox })
				}
				if (s === 'redirect') {
					return this.t('doorsturen naar {adres} (kopie blijft staan)', { adres: a.recipient || '…' })
				}
				return { vlag: this.t('vlag'), gelezen: this.t('gelezen'), label: this.t('categorie'), keep: this.t('bewaren in Postvak IN'), stop: this.t('stop') }[s] || this.vasteActie(a)
			}).join(', ')
			return `${als} → ${dan}`
		},

		/**
		 * Waarom de regels zo niet opgeslagen kunnen worden, of '' als alles klopt.
		 *
		 * @return {string}
		 */
		keur() {
			if (this.extern.kapot) {
				return this.kapotTekst
			}
			for (const r of this.regels) {
				if (!r.name.trim()) {
					return this.t('Geef elke regel een naam.')
				}
				if (r.tests.some((x) => !waarden(x).length)) {
					return this.t('Regel "{naam}": vul bij elke voorwaarde een waarde in.', { naam: r.name })
				}
				if (/[\r\n]/.test(r.name)) {
					return this.t('Regel "{naam}": de naam mag geen regeleinde bevatten.', { naam: r.name })
				}
				if (r.actions.some((a) => a.type === 'redirect' && !isAdres(a.recipient))) {
					return this.t('Regel "{naam}": vul een geldig e-mailadres in om naar door te sturen.', { naam: r.name })
				}
			}
			return ''
		},

		/**
		 * Zijn de regels op de server anders dan bij het laden (Mail-app, ander tabblad), vraag dan eerst.
		 *
		 * @return {Promise<boolean>} mag er opgeslagen worden?
		 */
		async magOverschrijven() {
			const [nu, actief] = await Promise.all([api.regels(this.accountId), api.sieveActief(this.accountId).catch(() => null)])
			if (!Array.isArray(nu)) {
				throw new Error(this.t('onverwacht antwoord'))
			}
			if (typeof actief?.script === 'string') {
				this.extern = externeRegels(actief.script)
				this.externFout = ''
				if (this.extern.kapot) {
					this.controle = this.kapotTekst
					return false
				}
			}
			return JSON.stringify(nu) === this.basis || await vraag({
				titel: this.t('Regels zijn intussen gewijzigd'),
				tekst: this.t('Deze regels zijn ergens anders gewijzigd nadat je dit venster opende, bijvoorbeeld in de Mail-app of een ander tabblad. Als je nu opslaat, gaan die wijzigingen verloren.'),
				knop: this.t('Toch opslaan'),
				gevaar: true,
				standaard: 'nee',
			})
		},

		/**
		 * @return {Promise<boolean>} gelukt?
		 */
		async bewaar() {
			this.controle = this.keur()
			if (this.controle || this.bezig) {
				return false
			}
			this.bezig = true
			try {
				if (!await this.magOverschrijven()) {
					return false
				}
				await api.bewaarRegels(this.accountId, this.regels.map((r, i) => ({
					...r,
					tests: r.tests.map(({ tekst, ...x }) => ({ ...x, values: waarden({ tekst, values: x.values }) })),
					actions: r.actions.map((a) => (a.type === 'redirect' ? { ...a, recipient: a.recipient.trim() } : a)),
					priority: i,
				})))
				this.gewijzigd = false
				meld(this.t('Regels opgeslagen'), { soort: 'goed' })
				this.volgDoelmappen()
				this.basis = await api.regels(this.accountId).then((x) => JSON.stringify(x), () => null)
				return true
			} catch (e) {
				this.controle = this.t('De regels opslaan is mislukt: {fout}', { fout: api.foutTekst(e) })
				return false
			} finally {
				this.bezig = false
			}
		},

		/** Nieuwe mail, updates en annuleringen in de doelmappen ook ophalen als de map dicht is (AG1) */
		volgDoelmappen() {
			const namen = new Set(this.regels.filter((r) => r.enable).flatMap((r) => r.actions).filter((a) => a.type === 'fileinto').map((a) => a.mailbox))
			for (const m of Object.values(staat.mappen)) {
				if (m.accountId === this.accountId && namen.has(m.name)) {
					zetAchtergrondSync(m.databaseId)
				}
			}
		},
	},
}
</script>

<style scoped>
.rg__uitleg {
	color: var(--color-text-maxcontrast);
	margin: 8px 0;
}

.rg__uitleg--let {
	color: var(--color-main-text);
	padding: 8px 12px;
	border-radius: var(--border-radius, 6px);
	background: var(--color-background-dark);
	border-inline-start: 4px solid var(--mp-oranje);
}

.rg__extern {
	margin: 8px 0 12px;
	padding: 8px 12px;
	border: 1px dashed var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
	background: var(--color-background-hover);
}

.rg__extern ul {
	margin: 6px 0;
	padding-inline-start: 18px;
	list-style: disc;
}

.rg__extern pre {
	max-height: 240px;
	margin: 6px 0 0;
	padding: 8px;
	overflow: auto;
	background: var(--color-main-background);
	font-size: 12px;
	white-space: pre-wrap;
}

.rg__naam span.rg__weg {
	color: var(--mp-rood);
	font-weight: 600;
}

.rg__vreemd {
	display: flex;
	color: var(--mp-oranje);
}

.rg__lijst {
	margin: 0 0 12px;
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.rg__regel {
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius-large, 10px);
}

.rg__kop {
	display: flex;
	align-items: center;
	gap: 4px;
	padding: 4px 6px 4px 10px;
}

.rg__aan {
	display: flex;
	align-items: center;
}

.rg__naam {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	margin: 0;
	padding: 4px 8px;
	border: 0;
	border-radius: var(--border-radius, 6px);
	background: transparent;
	color: var(--color-main-text);
	font: inherit;
	font-weight: normal;
	text-align: start;
	cursor: pointer;
}

.rg__naam:hover {
	background: var(--color-background-hover);
}

.rg__naam span {
	max-width: 100%;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.rg__lijf {
	padding: 4px 12px 12px;
	border-top: 1px solid var(--color-border);
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.rg__blok {
	display: flex;
	flex-direction: column;
	gap: 6px;
	align-items: flex-start;
}

.rg__blokkop {
	display: flex;
	align-items: center;
	gap: 10px;
}

.rg__rij {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	align-items: center;
	width: 100%;
}

.rg__rij select {
	flex: none;
	max-width: 100%;
}

.rg__rij input[type="text"],
.rg__rij input[type="email"],
.rg__vul {
	flex: 1;
	min-width: 160px;
	margin: 0;
}

.rg__leeg {
	padding: 16px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}
</style>
