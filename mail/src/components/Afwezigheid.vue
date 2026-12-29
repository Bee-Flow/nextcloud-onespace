<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Afwezigheidsassistent: de automatische-antwoordfunctie van Nextcloud Mail (Sieve vacation). -->
<template>
	<Dialoog :titel="t('Afwezigheidsassistent')" @sluit="sluiten">
		<label v-if="staat.accounts.length > 1" class="mp-veld">
			<span>{{ t('Account') }}</span>
			<select
				v-model="accountId"
				data-afw="account"
				:disabled="bezig"
				@change="wisselAccount">
				<option v-for="a in staat.accounts" :key="a.id" :value="a.id">
					{{ a.name }} &lt;{{ a.emailAddress }}&gt;
				</option>
			</select>
		</label>
		<p v-if="!account.sieveEnabled" class="afw__let" data-afw="geen-sieve">
			{{ t('Voor dit account staan filters op de mailserver (Sieve) niet aan; daarom kan er geen automatisch antwoord worden ingesteld. Zet Sieve aan in de Mail-app: Accountinstellingen → Sieve-server.') }}
		</p>
		<p v-else-if="laden">
			{{ t('Laden…') }}
		</p>
		<template v-else-if="laadFout">
			<p class="afw__let" role="alert" data-afw="laadfout">
				{{ laadFout }}
			</p>
			<button
				type="button"
				class="mp-knop"
				data-afw="opnieuw"
				@click="laad">
				{{ t('Opnieuw laden') }}
			</button>
		</template>
		<form v-else class="afw" @submit.prevent="bewaar()">
			<label class="afw__schakel">
				<input v-model="aan" type="checkbox" data-afw="aan">
				<span><strong>{{ t('Automatisch antwoord versturen') }}</strong><br>{{ t('Afzenders krijgen één keer per periode jouw afwezigheidsbericht.') }}</span>
			</label>
			<fieldset :disabled="!aan" class="afw__velden">
				<div class="afw__rij">
					<label class="mp-veld">
						<span>{{ t('Eerste dag') }}</span>
						<input
							v-model="begin"
							type="date"
							required
							data-afw="begin">
					</label>
					<label class="mp-veld">
						<span>{{ t('Laatste dag (leeg = tot je het uitzet)') }}</span>
						<input
							v-model="einde"
							type="date"
							:min="begin"
							data-afw="einde">
					</label>
				</div>
				<label class="mp-veld">
					<span>{{ t('Onderwerp') }}</span>
					<input
						v-model="onderwerp"
						type="text"
						required
						data-afw="onderwerp">
				</label>
				<label class="mp-veld">
					<span>{{ t('Bericht') }}</span>
					<textarea
						v-model="bericht"
						rows="6"
						required
						data-afw="bericht" />
				</label>
			</fieldset>
			<p v-if="fout" class="afw__let" role="alert">
				{{ fout }}
			</p>
		</form>
		<template #knoppen>
			<button type="button" class="mp-knop" @click="sluiten">
				{{ t('Annuleren') }}
			</button>
			<button
				type="button"
				class="mp-knop mp-knop--primair"
				data-afw="bewaar"
				:disabled="bezig || laden || Boolean(laadFout) || !account.sieveEnabled"
				@click="bewaar()">
				{{ t('Opslaan') }}
			</button>
		</template>
	</Dialoog>
</template>

<script>
import Dialoog from './Dialoog.vue'
import * as api from '../services/api.js'
import { isoDag } from '../services/datum.js'
import { vraag } from '../services/dialoog.js'
import { meld, staat, standaardAccount, zetAfwezig } from '../store.js'

export default {
	name: 'Afwezigheid',
	components: { Dialoog },
	props: {
		/** Account om mee te beginnen; leeg = het standaardaccount. */
		beginAccount: { type: Number, default: null },
	},

	emits: ['sluit'],
	data() {
		return { staat, accountId: this.beginAccount ?? standaardAccount().id, accountVorig: null, geladen: null, vraagtOpslaan: false, laden: true, bezig: false, fout: '', laadFout: '', aan: false, begin: isoDag(new Date()), einde: '', onderwerp: '', bericht: '' }
	},

	computed: {
		velden() {
			return JSON.stringify([this.aan, this.begin, this.einde, this.onderwerp, this.bericht])
		},

		/** Anders dan bij het laden (OR7)? */
		gewijzigd() {
			return this.geladen !== null && this.velden !== this.geladen
		},

		account() {
			return staat.accounts.find((a) => a.id === this.accountId)
		},
	},

	mounted() {
		this.laad()
	},

	methods: {
		async laad() {
			this.fout = ''
			this.laadFout = ''
			const id = this.accountId
			this.accountVorig = id
			this.geladen = null
			if (!this.account.sieveEnabled) {
				this.laden = false
				return
			}
			this.laden = true
			try {
				const antwoord = await api.afwezigheid(id)
				const s = antwoord?.state
				if (id !== this.accountId) {
					return
				}
				// state null is geldig: er is nog nooit een afwezigheidsbericht ingesteld
				if (s === undefined) {
					throw new Error(this.t('onbekend antwoord van de server'))
				}
				zetAfwezig(id, s)
				this.aan = Boolean(s?.enabled)
				this.begin = s?.start ? isoDag(new Date(s.start)) : isoDag(new Date())
				this.einde = s?.end ? isoDag(new Date(s.end)) : ''
				this.onderwerp = s?.subject || this.t('Afwezig')
				this.bericht = s?.message || this.t('Bedankt voor je bericht. Ik ben op dit moment afwezig en lees mijn mail niet. Na mijn terugkeer reageer ik zo snel mogelijk.')
				this.geladen = this.velden
			} catch (e) {
				// Zonder de bestaande instelling niet opslaan: dat zou een lopend antwoord uitzetten (OR8)
				if (id === this.accountId) {
					this.laadFout = this.t('De instelling kon niet geladen worden: {fout}', { fout: api.foutTekst(e) })
				}
			} finally {
				if (id === this.accountId) {
					this.laden = false
				}
			}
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
					titel: this.t('Afwezigheidsbericht opslaan?'),
					tekst: this.t('Je hebt de afwezigheidsassistent gewijzigd maar nog niet opgeslagen.'),
					knop: this.t('Opslaan'),
					extraKnop: { label: this.t('Niet opslaan'), waarde: 'niet' },
				})
				return antwoord === 'niet' || (antwoord === true && await this.bewaar(false))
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

		/**
		 * @param {boolean} [sluit] daarna het venster sluiten
		 * @return {Promise<boolean>} gelukt?
		 */
		async bewaar(sluit = true) {
			this.fout = ''
			if (this.aan && (!this.begin || !this.onderwerp.trim() || !this.bericht.trim())) {
				this.fout = this.t('Vul een eerste dag, een onderwerp en een bericht in.')
				return false
			}
			if (this.aan && this.einde && this.einde < this.begin) {
				this.fout = this.t('De laatste dag ligt vóór de eerste dag.')
				return false
			}
			this.bezig = true
			try {
				const dag = (iso, eind) => {
					const [j, m, d] = iso.split('-').map(Number)
					return new Date(j, m - 1, d, eind ? 23 : 0, eind ? 59 : 0, eind ? 59 : 0).toISOString()
				}
				const einde = this.aan && this.einde ? dag(this.einde, true) : null
				await api.bewaarAfwezigheid(this.accountId, {
					enabled: this.aan,
					start: this.aan ? dag(this.begin, false) : null,
					end: einde,
					subject: this.onderwerp,
					message: this.bericht,
				})
				zetAfwezig(this.accountId, { enabled: this.aan, end: einde })
				meld(this.aan ? this.t('Afwezigheidsassistent staat aan') : this.t('Afwezigheidsassistent staat uit'), { soort: 'goed' })
				this.geladen = this.velden
				if (sluit) {
					this.$emit('sluit')
				}
				return true
			} catch (e) {
				this.fout = this.t('Opslaan is mislukt: {fout}', { fout: api.foutTekst(e) })
				return false
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.afw,
.afw__velden {
	display: flex;
	flex-direction: column;
	gap: 10px;
	margin: 0;
	padding: 0;
	border: 0;
}

.afw__velden[disabled] {
	opacity: .55;
}

.afw__schakel {
	display: flex;
	gap: 10px;
	align-items: flex-start;
	padding: 10px 12px;
	border-radius: var(--border-radius-large, 10px);
	background: var(--color-background-hover);
}

.afw__rij {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
}

.afw__rij .mp-veld {
	flex: 1;
	min-width: 160px;
}

.afw__let {
	margin: 8px 0 0;
	padding: 8px 12px;
	border-radius: var(--border-radius, 6px);
	background: var(--color-background-dark);
	border-inline-start: 4px solid var(--mp-oranje);
}
</style>
