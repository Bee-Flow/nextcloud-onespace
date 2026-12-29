<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Contactkaartje van een afzender, met gegevens uit Contacten. -->
<template>
	<Dialoog :titel="t('Contactkaart')" smal @sluit="$emit('sluit')">
		<div class="ak">
			<img
				v-if="kaart && kaart.avatar"
				class="ak__avatar"
				:src="kaart.avatar"
				alt="">
			<span v-else class="ak__avatar ak__avatar--letters" :style="{ background: kleurVan(persoon.email) }">{{ initialen(naam) }}</span>
			<div class="ak__wie">
				<strong class="ak__naam" data-ak="naam">{{ naam }}</strong>
				<a :href="'mailto:' + persoon.email" class="ak__mail" @click.prevent="mail">{{ persoon.email }}</a>
				<span v-if="laden" class="ak__zacht">{{ t('Contactgegevens zoeken…') }}</span>
				<span v-else-if="bekend" class="ak__zacht" data-ak="bekend">{{ kaart && kaart.isUser ? t('Collega (Nextcloud-gebruiker)') : t('Staat in je contacten') }}</span>
				<span v-else class="ak__zacht" data-ak="onbekend">{{ t('Staat nog niet in je contacten') }}</span>
				<span v-if="kaart && kaart.statusMessage" class="ak__zacht">{{ kaart.statusIcon }} {{ kaart.statusMessage }}</span>
			</div>
		</div>
		<ul v-if="details.length" class="ak__details">
			<li v-for="d in details" :key="d.titel + d.link">
				<a :href="d.link" target="_blank" rel="noopener noreferrer">{{ d.titel }}</a>
			</li>
		</ul>
		<div class="ak__knoppen">
			<button
				type="button"
				class="mp-knop mp-knop--primair"
				data-ak="mail"
				@click="mail">
				<IconEmail :size="18" /> {{ t('Nieuw bericht') }}
			</button>
			<button
				type="button"
				class="mp-knop"
				data-ak="zoek"
				@click="zoek">
				<IconMagnify :size="18" /> {{ t('Berichten van deze afzender') }}
			</button>
			<button
				v-if="talkKan"
				type="button"
				class="mp-knop"
				data-ak="talk"
				:disabled="bezig"
				@click="talk">
				<IconChat :size="18" /> {{ t('Talk-gesprek starten') }}
			</button>
			<button
				v-if="!laden && !bekend && contactenActief"
				type="button"
				class="mp-knop"
				data-ak="toevoegen"
				:disabled="bezig"
				@click="voegToe">
				<IconAccountPlus :size="18" /> {{ t('Toevoegen aan contacten') }}
			</button>
		</div>
	</Dialoog>
</template>

<script>
import { generateUrl } from '@nextcloud/router'
import IconAccountPlus from 'vue-material-design-icons/AccountPlusOutline.vue'
import IconChat from 'vue-material-design-icons/ChatOutline.vue'
import IconEmail from 'vue-material-design-icons/EmailOutline.vue'
import IconMagnify from 'vue-material-design-icons/Magnify.vue'
import Dialoog from './Dialoog.vue'
import { nieuwBericht } from '../opstellen.js'
import * as api from '../services/api.js'
import { talkGesprek } from '../services/dav.js'
import { initialen, kleurVan, veiligeLink } from '../services/tekst.js'
import { APPS, meld, meldFout, staat, startZoeken, wisZoek } from '../store.js'

export default {
	name: 'AfzenderKaart',
	components: { Dialoog, IconAccountPlus, IconChat, IconEmail, IconMagnify },
	props: {
		persoon: { type: Object, required: true },
	},

	emits: ['sluit'],
	data() {
		return { kaart: null, treffers: [], laden: true, bezig: false, contactenActief: Boolean(APPS.contacts) }
	},

	computed: {
		naam() {
			return this.kaart?.fullName || this.treffers[0]?.label || this.persoon.label || this.persoon.email
		},

		bekend() {
			return Boolean(this.kaart) || this.treffers.length > 0
		},

		details() {
			// Alleen gewone koppelingen (bijv. "Bekijk profiel", telefoon); geen mailto, dat doen we zelf
			return [this.kaart?.topAction, ...(this.kaart?.actions || [])]
				.map((a) => a && a.hyperlink ? { titel: a.title, link: String(a.hyperlink).replace(/[\t\n\r]/g, '') } : null)
				.filter((a) => a && veiligeLink(a.link))
				.slice(0, 5)
		},

		talkKan() {
			return Boolean(APPS.spreed && this.kaart?.isUser && this.kaart?.uid)
		},
	},

	async mounted() {
		try {
			const treffers = await api.zoekContact(this.persoon.email)
			this.treffers = Array.isArray(treffers) ? treffers : []
		} catch {
			this.treffers = []
		}
		if (this.treffers.length) {
			// Alleen voor bekende contacten het uitgebreide kaartje van Nextcloud ophalen
			try {
				const k = await api.contactKaart(this.persoon.email)
				if (k && (k.fullName || k.id)) {
					this.kaart = { ...k, uid: k.isUser ? (k.uid || k.id || (k.profileUrl || '').split('/').pop()) : null }
				}
			} catch {
				// het eenvoudige kaartje volstaat
			}
		}
		this.laden = false
	},

	methods: {
		initialen,
		kleurVan,
		mail() {
			nieuwBericht({ to: [{ label: this.naam, email: this.persoon.email }] })
			this.$emit('sluit')
		},

		zoek() {
			// Alle berichten van deze afzender, in alle mappen; het bericht sluit, zodat de resultaten in
			// beeld komen, ook op een telefoon en met leesvenster Uit (ZO10, ZO11, LI13)
			wisZoek()
			Object.assign(staat.zoek, { van: this.persoon.email, overal: true })
			this.$emit('sluit')
			startZoeken()
		},

		async talk() {
			this.bezig = true
			try {
				const token = await talkGesprek(this.kaart.uid)
				window.open(generateUrl('/call/{token}', { token }), '_blank', 'noopener')
				this.$emit('sluit')
			} catch (e) {
				meldFout(this.t('Het Talk-gesprek starten is mislukt: {fout}', { fout: api.foutTekst(e) }))
			} finally {
				this.bezig = false
			}
		},

		async voegToe() {
			this.bezig = true
			try {
				await api.nieuwContact(this.persoon.label || this.persoon.email, this.persoon.email)
				this.treffers = [{ label: this.persoon.label || this.persoon.email }]
				meld(this.t('{naam} staat nu in je contacten', { naam: this.naam }), { soort: 'goed' })
			} catch (e) {
				meldFout(this.t('Toevoegen aan contacten is mislukt: {fout}', { fout: api.foutTekst(e) }))
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.ak {
	display: flex;
	gap: 14px;
	align-items: center;
	padding: 4px 0 12px;
}

.ak__avatar {
	flex: none;
	width: 64px;
	height: 64px;
	border-radius: 50%;
	object-fit: cover;
}

.ak__avatar--letters {
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	font-size: 22px;
	font-weight: 700;
}

.ak__wie {
	display: flex;
	flex-direction: column;
	min-width: 0;
	gap: 1px;
}

.ak__naam {
	font-size: 18px;
}

.ak__mail {
	color: var(--color-primary-element);
	overflow-wrap: anywhere;
}

.ak__zacht {
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.ak__details {
	margin: 0 0 12px;
	padding: 0 0 0 18px;
}

.ak__details a {
	color: var(--color-primary-element);
}

.ak__knoppen {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.ak__knoppen .mp-knop {
	justify-content: flex-start;
}
</style>
