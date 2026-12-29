<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<Dialoog
		:titel="t('Veilig delen')"
		@sluit="sluit"
		@keydown.stop
		@paste.stop
		@drop.stop.prevent="kiesBestand($event.dataTransfer.files)"
		@dragover.stop.prevent>
		<div class="deel">
			<div class="deel__tabs">
				<button
					type="button"
					class="mp-tekstknop"
					:aria-pressed="!beheer"
					:disabled="bezig"
					@click="wissel(false)">
					{{ t('Eenmalige link') }}
				</button>
				<button
					type="button"
					class="mp-tekstknop"
					data-geheim="beheer"
					:aria-pressed="beheer"
					:disabled="bezig"
					@click="wissel(true)">
					{{ t('Actieve links') }}
				</button>
			</div>
			<template v-if="beheer">
				<p>{{ t('Alleen ongeopende links staan hier. Intrekken maakt de link direct ongeldig.') }}</p>
				<p v-if="bezig">
					{{ t('Bezig…') }}
				</p>
				<p v-else-if="!links.length && !fout">
					{{ t('Je hebt geen actieve links.') }}
				</p>
				<div v-for="link in links" :key="link.id" class="deel__rij">
					<div>
						<strong>{{ link.kenmerk }}</strong>
						<p>{{ t('Gemaakt op {tijd}', { tijd: datum(link.gemaakt) }) }}</p>
						<p>{{ t('Geldig tot {tijd}', { tijd: datum(link.vervalt) }) }}</p>
					</div>
					<button
						type="button"
						class="mp-knop"
						data-geheim="intrekken"
						:disabled="bezig"
						@click="intrekken(link)">
						{{ bevestig === link.id ? t('Definitief intrekken') : t('Intrekken') }}
					</button>
				</div>
			</template>
			<template v-else>
				<p>{{ t('Je browser versleutelt de tekst, het bestand en de bestandsnaam. Alleen de eerste ontvanger die de link opent, krijgt de inhoud.') }}</p>
				<div class="deel__bestand">
					<input
						ref="kiezer"
						data-geheim="bestand"
						type="file"
						hidden
						:disabled="bezig"
						@change="kiesBestand($event.target.files); $event.target.value = ''">
					<div v-if="bestand" class="deel__rij">
						<span class="deel__naam" dir="auto">{{ bestand.name }} · {{ grootte(bestand.size) }}</span>
						<button
							type="button"
							class="mp-knop"
							data-geheim="verwijder"
							:disabled="bezig"
							@click="bestand = null; bestandsFout = ''">
							{{ t('Verwijderen') }}
						</button>
					</div>
					<template v-else>
						<button
							type="button"
							class="mp-knop"
							:disabled="bezig"
							@click="$refs.kiezer.click()">
							<IconBestand :size="18" />
							{{ t('Bestand kiezen') }}
						</button>
						<p>{{ t('Kies of sleep één bestand tot 10 MiB. Gebruik een ZIP voor meerdere bestanden.') }}</p>
					</template>
					<p v-if="bestandsFout" role="alert">
						{{ bestandsFout }}
					</p>
				</div>
				<label class="mp-veld">
					<span>{{ bestand ? t('Tekst bij het bestand (optioneel)') : t('Gevoelige informatie') }}</span>
					<textarea
						v-model="inhoud"
						data-autofocus
						data-geheim="tekst"
						:disabled="bezig"
						:placeholder="t('Bijvoorbeeld een gebruikersnaam en wachtwoord')"
						rows="4"
						maxlength="8192"
						autocomplete="off"
						autocapitalize="off"
						autocorrect="off"
						spellcheck="false"
						dir="auto" />
				</label>
				<p v-if="teGroot" role="alert">
					{{ t('De tekst is te groot. Gebruik maximaal 8 kB.') }}
				</p>
				<label class="mp-veld">
					<span>{{ t('Geldig vanaf het invoegen') }}</span>
					<select v-model="duur" data-geheim="duur" :disabled="bezig">
						<option v-for="[tijd, naam] in tijden" :key="tijd" :value="tijd">{{ naam }}</option>
					</select>
				</label>
				<div class="deel__code">
					<label class="deel__check">
						<input
							v-model="apart"
							data-geheim="apart"
							type="checkbox"
							:disabled="bezig">
						<strong>{{ t('Aparte code gebruiken') }}</strong>
					</label>
					<template v-if="apart">
						<p>{{ t('Deel de code via een ander kanaal, bijvoorbeeld Signal. Na het invoegen kun je de code niet meer opvragen.') }}</p>
						<div class="deel__rij">
							<textarea
								v-if="toon"
								ref="code"
								:value="code"
								data-geheim="code"
								class="deel__zichtbaar"
								rows="2"
								:aria-label="t('Aparte code')"
								readonly
								autocomplete="off"
								spellcheck="false" />
							<input
								v-else
								:value="code"
								data-geheim="code"
								type="password"
								:aria-label="t('Aparte code')"
								readonly
								autocomplete="off"
								spellcheck="false">
							<button
								type="button"
								class="mp-icoonknop"
								:aria-label="toon ? t('Code verbergen') : t('Code tonen')"
								@click="toon = !toon">
								<IconEyeOff v-if="toon" :size="18" />
								<IconEye v-else :size="18" />
							</button>
							<button
								type="button"
								class="mp-knop"
								data-geheim="kopie"
								@click="kopieer">
								{{ gekopieerd ? t('Gekopieerd') : t('Kopiëren') }}
							</button>
						</div>
						<label class="deel__check">
							<input
								v-model="bewaard"
								type="checkbox"
								:disabled="bezig"
								data-geheim="bewaard">
							{{ t('Ik heb de code apart bewaard of gedeeld.') }}
						</label>
					</template>
					<p v-else>
						{{ t('Iedereen met de volledige link kan het bericht als eerste openen. Gebruik voor wachtwoorden een aparte code.') }}
					</p>
				</div>
			</template>
			<p v-if="fout" role="alert">
				{{ fout }}
			</p>
		</div>
		<template #knoppen>
			<button
				type="button"
				class="mp-knop"
				:disabled="bezig"
				@click="sluit">
				{{ beheer ? t('Sluiten') : t('Annuleren') }}
			</button>
			<button
				v-if="!beheer"
				type="button"
				class="mp-knop mp-knop--primair"
				data-geheim="maak"
				:disabled="!kanMaken"
				@click="maak">
				{{ bezig ? t('Bezig…') : t('Link invoegen') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'
import IconEyeOff from 'vue-material-design-icons/EyeOffOutline.vue'
import IconEye from 'vue-material-design-icons/EyeOutline.vue'
import IconBestand from 'vue-material-design-icons/Paperclip.vue'
import Dialoog from './Dialoog.vue'
import { MAX_BESTAND, MAX_BYTES, nieuweCode, verzegel } from '../services/geheim.js'
import { LOCALE } from '../services/l10n.js'
import { grootte } from '../services/tekst.js'

const pad = () => generateUrl('/apps/onespace/mail/geheimen')

export default {
	name: 'GeheimDelen',
	components: { Dialoog, IconBestand, IconEye, IconEyeOff },
	emits: ['sluit', 'invoegen'],
	data() {
		return {
			inhoud: '',
			bestand: null,
			bestandsFout: '',
			apart: true,
			code: nieuweCode(),
			toon: false,
			bewaard: false,
			gekopieerd: false,
			duur: 86400,
			beheer: false,
			links: [],
			bevestig: '',
			bezig: false,
			fout: '',
		}
	},

	computed: {
		kanMaken() {
			return !!(this.inhoud.trim() || this.bestand) && !this.teGroot && !this.bezig && (!this.apart || this.bewaard)
		},

		teGroot() {
			return new TextEncoder().encode(this.inhoud).length > MAX_BYTES
		},

		tijden() {
			return [[900, this.t('15 minuten')], [3600, this.t('1 uur')], [14400, this.t('4 uur')], [86400, this.t('24 uur')], [259200, this.t('3 dagen')], [604800, this.t('7 dagen')]]
		},
	},

	beforeUnmount() {
		this.inhoud = this.code = ''
		this.bestand = null
	},

	methods: {
		grootte,
		kiesBestand(bestanden) {
			if (this.bezig || this.beheer || !bestanden.length) {
				return
			}
			if (bestanden.length > 1 || this.bestand) {
				this.bestandsFout = this.t('Deel één bestand per link. Bundel meerdere bestanden in een ZIP.')
			} else if (bestanden[0].size > MAX_BESTAND) {
				this.bestandsFout = this.t('Het bestand is te groot. Kies een bestand van maximaal 10 MiB.')
			} else {
				this.bestand = bestanden[0]
				this.bestandsFout = ''
				this.fout = ''
			}
		},

		datum(tijd) {
			return new Date(tijd * 1000).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
		},

		sluit() {
			if (!this.bezig) {
				this.$emit('sluit')
			}
		},

		async wissel(beheer) {
			this.beheer = beheer
			this.fout = this.bevestig = ''
			this.toon = false
			if (beheer) {
				this.bezig = true
				try {
					this.links = (await axios.get(pad(), { timeout: 10000 })).data
				} catch {
					this.fout = this.t('De actieve links konden niet worden geladen.')
				} finally {
					this.bezig = false
				}
			}
		},

		async intrekken(link) {
			if (this.bevestig !== link.id) {
				this.bevestig = link.id
				return
			}
			this.bezig = true
			this.fout = ''
			try {
				await axios.delete(pad() + '/' + link.id, { timeout: 10000 })
				this.links = this.links.filter((x) => x.id !== link.id)
			} catch {
				this.fout = this.t('Intrekken is mislukt. Probeer het opnieuw.')
			} finally {
				this.bezig = false
				this.bevestig = ''
			}
		},

		async kopieer() {
			try {
				await navigator.clipboard.writeText(this.code)
				this.gekopieerd = true
				this.fout = ''
			} catch {
				this.toon = true
				await this.$nextTick()
				this.$refs.code?.select()
				this.fout = this.t('Kopieer de code handmatig.')
			}
		},

		async maak() {
			if (!this.kanMaken) {
				return
			}
			this.bezig = true
			this.fout = ''
			try {
				const { fragment, hash, pakket } = await verzegel(this.inhoud, this.apart ? this.code : '', this.bestand)
				const aanvraag = { hash, pakket, duur: this.duur }
				if (this.bestand) {
					aanvraag.versie = 2
				}
				const { data } = await axios.post(pad(), aanvraag, { timeout: this.bestand ? 120000 : 15000 })
				if (data.kenmerk !== hash.slice(0, 10) || !Number.isSafeInteger(data.vervalt)) {
					throw new Error('antwoord')
				}
				const url = new URL(generateUrl('/apps/onespace/mail/geheim'), location.origin)
				url.searchParams.set('tot', data.vervalt)
				url.hash = fragment
				this.$emit('invoegen', { url: url.href, apart: this.apart, kenmerk: data.kenmerk, vervalt: data.vervalt })
			} catch (err) {
				this.fout = err.response?.data?.fout === 'opslag'
					? this.t('Je opslag voor actieve links is vol. Trek ongebruikte links in of wacht tot ze verlopen.')
					: this.t('De link kon niet worden gemaakt. Controleer je verbinding en probeer het later opnieuw.')
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.deel { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; font-size: 14px; line-height: 1.45; }
.deel p { margin: 0; color: var(--color-text-maxcontrast); }
.deel p[role="alert"] { color: var(--color-error-text, var(--color-main-text)); font-weight: 600; }
.deel__tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--color-border); }
.deel__tabs button[aria-pressed="true"] { color: var(--color-main-text); box-shadow: inset 0 -3px var(--color-primary-element); border-radius: 0; font-weight: 600; }
.deel .mp-veld { margin: 0; gap: 5px; }
.deel__bestand { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; padding: 12px; border: 1px dashed var(--color-border-dark); border-radius: 12px; }
.deel__bestand > button { justify-self: start; }
.deel__bestand p { font-size: 13px; }
.deel__naam { overflow-wrap: anywhere; flex: 1 1 150px; font-weight: 600; }
.deel .mp-veld > span { font-weight: 600; }
.deel textarea { min-height: 90px; font: 14px/1.5 monospace; }
.deel__code { display: grid; gap: 10px; padding: 14px; background: var(--color-background-hover); border-radius: 12px; }
.deel__check, .deel__rij { display: flex; align-items: center; gap: 8px; }
.deel__check { cursor: pointer; }
.deel__check input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--color-primary-element); }
.deel__rij { justify-content: space-between; flex-wrap: wrap; }
.deel__rij input { flex: 1; min-width: 90px; font-family: monospace; font-size: 13px; }
.deel textarea.deel__zichtbaar { flex: 1 1 100%; min-height: 0; width: 100%; font-size: 15px; user-select: all; }
.deel__rij p { font-size: 12px; }
</style>
