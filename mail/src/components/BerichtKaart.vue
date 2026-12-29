<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Eén bericht in het leesvenster: kop, eventuele uitnodiging, tekst en bijlagen. -->
<template>
	<article
		class="bk"
		:data-datum="e.dateInt"
		:class="{ 'bk--dicht': !open, 'bk--ongelezen': !e.flags.seen }"
		:data-bericht="e.databaseId">
		<header
			class="bk__kop"
			:role="inklapbaar ? 'button' : null"
			:tabindex="inklapbaar ? 0 : null"
			:aria-expanded="inklapbaar ? String(open) : null"
			@click="inklapbaar && $emit('klap')"
			@keydown.enter.self="inklapbaar && $emit('klap')"
			@keydown.space.self.prevent="inklapbaar && $emit('klap')">
			<button
				type="button"
				class="bk__avatar"
				:style="{ '--persoon': kleurVan(van.email) }"
				:aria-label="initialen(van.label || van.email) + ' · ' + t('Contactkaart van {naam}', { naam: van.label || van.email })"
				:title="t('Contactkaart tonen')"
				data-knop="afzender"
				@click.stop="$emit('afzender', van)">
				{{ initialen(van.label || van.email) }}
			</button>
			<div class="bk__wie">
				<div class="bk__van">
					<strong>{{ van.label || van.email }}</strong>
					<span v-if="open && van.label && van.label !== van.email" class="bk__adres">&lt;{{ van.email }}&gt;</span>
				</div>
				<div
					v-if="open"
					class="bk__aan"
					:class="{ 'bk__aan--kort': teVeelOntvangers && !alleOntvangers }"
					data-ontvangers
					@click.stop="teVeelOntvangers && (alleOntvangers = !alleOntvangers)">
					<template v-if="teVeelOntvangers && !alleOntvangers">
						{{ t('Aan:') }} {{ kortOntvangers }}
						<button
							type="button"
							class="mp-linkknop bk__meer"
							data-knop="alle-ontvangers"
							:aria-label="'+' + (ontvangers.length - 2) + ' ' + t('Alle ontvangers tonen')">
							+{{ ontvangers.length - 2 }}
						</button>
					</template>
					<template v-else>
						{{ t('Aan:') }} {{ namen(e.to) }}<template v-if="e.cc && e.cc.length">
							· {{ t('CC:') }} {{ namen(e.cc) }}
						</template>
						<template v-if="e.bcc && e.bcc.length">
							· {{ t('BCC:') }} {{ namen(e.bcc) }}
						</template>
					</template>
				</div>
				<div v-else class="bk__voorbeeld">
					{{ e.previewText }}
				</div>
			</div>
			<div class="bk__rechts">
				<span class="bk__datum" :title="volleDatum(e.dateInt * 1000)">
					<template v-if="open"><span class="bk__datum-lang">{{ volleDatum(e.dateInt * 1000) }}</span><span class="bk__datum-kort">{{ smalleDatum }}</span></template>
					<template v-else>{{ korteDatum(e.dateInt * 1000) }}</template>
				</span>
				<span v-if="open" class="bk__acties" @click.stop>
					<button
						type="button"
						class="mp-icoonknop"
						:title="t('Beantwoorden')"
						:aria-label="t('Beantwoorden')"
						data-knop="antwoord"
						@click="beantwoord(e, false)">
						<IconReply :size="20" />
					</button>
					<button
						type="button"
						class="mp-icoonknop"
						:title="t('Allen beantwoorden')"
						:aria-label="t('Allen beantwoorden')"
						data-knop="allen"
						@click="beantwoord(e, true)">
						<IconReplyAll :size="20" />
					</button>
					<button
						type="button"
						class="mp-icoonknop"
						:title="t('Doorsturen')"
						:aria-label="t('Doorsturen')"
						data-knop="doorsturen"
						@click="stuurDoor(e)">
						<IconForward :size="20" />
					</button>
					<Uitklap :label="t('Meer acties')" rechts>
						<template #knop>
							<button
								type="button"
								class="mp-icoonknop"
								:title="t('Meer acties')"
								:aria-label="t('Meer acties')"
								data-knop="meer"
								aria-haspopup="menu">
								<IconDots :size="20" />
							</button>
						</template>
						<button
							type="button"
							class="keuze"
							data-keuze="ongelezen"
							@click="markeerDitOngelezen(e)">
							<IconEmail :size="18" /><span class="keuze__tekst">{{ t('Markeren als ongelezen') }}</span>
						</button>
						<button
							type="button"
							class="keuze"
							data-keuze="vlag"
							@click="zetVlag(!e.flags.flagged, [e])">
							<IconFlag :size="18" /><span class="keuze__tekst">{{ e.flags.flagged ? t('Vlag wissen') : t('Vlag zetten') }}</span>
						</button>
						<button
							v-if="agendaActief"
							type="button"
							class="keuze"
							data-keuze="afspraak"
							@click="$emit('afspraak', e)">
							<IconCalendarPlus :size="18" /><span class="keuze__tekst">{{ t('Afspraak maken van deze mail') }}</span>
						</button>
						<template v-if="kanVasteAfzender">
							<button
								type="button"
								class="keuze"
								data-keuze="altijd-prioriteit"
								@click="altijdVanAfzender(true, [e])">
								<IconStar :size="18" /><span class="keuze__tekst">{{ t('Afzender altijd in Prioriteit') }}</span>
							</button>
							<button
								type="button"
								class="keuze"
								data-keuze="altijd-overige"
								@click="altijdVanAfzender(false, [e])">
								<IconStarOff :size="18" /><span class="keuze__tekst">{{ t('Afzender altijd in Overige') }}</span>
							</button>
						</template>
						<a class="keuze bk__link" :href="bronUrl(e.databaseId)" data-keuze="bron">
							<IconDownload :size="18" /><span class="keuze__tekst">{{ t('Bericht downloaden (.eml)') }}</span>
						</a>
						<hr>
						<button
							type="button"
							class="keuze"
							data-keuze="verwijder"
							@click="verwijder([e], { alleenDit: true })">
							<IconDelete :size="18" /><span class="keuze__tekst">{{ t('Dit bericht verwijderen') }}</span>
						</button>
					</Uitklap>
				</span>
			</div>
		</header>

		<div v-if="open" class="bk__lijf">
			<div v-if="!inhoud" class="bk__laden" aria-busy="true">
				<span /><span /><span />
			</div>
			<p v-else-if="inhoud.fout" class="bk__fout" role="alert">
				{{ t('Dit bericht kon niet geladen worden: {fout}', { fout: inhoud.fout }) }}
			</p>
			<template v-else>
				<div v-if="geblokkeerd > 0 && !toonAfbeeldingen" class="bk__balk" data-balk="afbeeldingen">
					<IconImageOff :size="20" />
					<span>{{ t('Afbeeldingen van buiten zijn geblokkeerd om je privacy te beschermen.') }}</span>
					<button
						type="button"
						class="mp-knop"
						data-knop="afbeeldingen"
						@click="handmatig = true">
						{{ t('Afbeeldingen laden') }}
					</button>
					<button
						type="button"
						class="mp-linkknop"
						data-knop="altijd"
						@click="altijd">
						{{ t('Altijd van {afzender}', { afzender: van.email }) }}
					</button>
				</div>
				<div v-if="gesluimerd" class="bk__balk" data-balk="later">
					<IconClock :size="20" />
					<span>{{ t('Dit bericht is uitgesteld. Het komt op het gekozen moment vanzelf terug in Postvak IN.') }}</span>
					<button
						type="button"
						class="mp-knop"
						data-knop="ontwaak"
						@click="ontwaak([e])">
						{{ t('Nu terugzetten') }}
					</button>
				</div>
				<Uitnodiging
					v-for="s in (inhoud.scheduling || [])"
					:key="s.id"
					:ics="s.contents"
					:afzender="van.email"
					:afzenders="afzenderAdressen" />
				<div v-if="treffers" class="bk__zoek">
					<button
						type="button"
						class="mp-linkknop"
						data-lees="naar-woord"
						@click="naarWoord">
						{{ n('%n markering in dit bericht', '%n markeringen in dit bericht', treffers) }}
						<span v-if="huidig >= 0" aria-live="polite">{{ huidig + 1 }} / {{ treffers }}</span>
						<IconOmlaag :size="16" />
					</button>
				</div>
				<HtmlKader
					v-if="inhoud.hasHtmlBody"
					:id="e.databaseId"
					ref="html"
					:titel="t('Tekst van het bericht: {onderwerp}', { onderwerp: e.subject })"
					:afbeeldingen="toonAfbeeldingen"
					@geblokkeerd="geblokkeerd = $event"
					@weergave="markeer"
					@mailto="nieuwBericht" />
				<!-- eslint-disable vue/no-v-html -- tekstNaarHtml ontsnapt alle tekst en maakt alleen links klikbaar -->
				<div
					v-else
					ref="tekst"
					class="bk__tekst mp-berichttekst"
					@click="klikMailto"
					v-html="tekstHtml" />
				<!-- eslint-enable vue/no-v-html -->

				<section v-if="bijlagen.length" class="bk__bijlagen" :aria-label="t('Bijlagen')">
					<div class="bk__bijlagenkop">
						<IconPaperclip :size="18" />
						<strong>{{ n('%n bijlage', '%n bijlagen', bijlagen.length) }}</strong>
						<a
							v-if="bijlagen.length > 1"
							class="mp-linkknop"
							:href="alleBijlagenUrl(e.databaseId)"
							:title="t('Alles downloaden (zip)')"
							data-knop="alles-downloaden">{{ t('Download zip') }}</a>
						<button
							v-if="bijlagen.length > 1"
							type="button"
							class="mp-linkknop"
							data-knop="alles-opslaan"
							:title="t('Alles opslaan in Bestanden')"
							@click="opslaan = '0'">
							{{ t('Alles opslaan') }}
						</button>
					</div>
					<ul class="bk__bijlagenlijst">
						<li
							v-for="b in bijlagen"
							:key="b.id"
							class="bijl"
							:data-bijlage="b.fileName">
							<button
								type="button"
								class="bijl__hoofd"
								:title="kanBekijken(b) ? t('Bekijken') : t('Downloaden')"
								@click="kanBekijken(b) ? bekijk(b) : download(b)">
								<IconImage v-if="b.isImage" :size="24" class="bijl__beeld" />
								<IconPdf v-else-if="b.mime === 'application/pdf'" :size="24" class="bijl__pdf" />
								<IconFile v-else :size="24" class="bijl__bestand" />
								<span class="bijl__tekst">
									<span class="bijl__naam">{{ b.fileName || t('bijlage') }}</span>
									<span class="bijl__grootte">{{ grootte(b.size) }}</span>
								</span>
							</button>
							<button
								v-if="kanBekijken(b)"
								type="button"
								class="mp-icoonknop"
								:title="t('Bekijken')"
								:aria-label="t('{naam} bekijken', { naam: b.fileName })"
								data-knop="bekijk"
								@click="bekijk(b)">
								<IconEye :size="18" />
							</button>
							<a
								class="mp-icoonknop"
								:href="bijlageUrl(e.databaseId, b.id)"
								:download="b.fileName"
								:title="t('Downloaden')"
								:aria-label="t('{naam} downloaden', { naam: b.fileName })"
								data-knop="download">
								<IconDownload :size="18" />
							</a>
							<button
								type="button"
								class="mp-icoonknop"
								:title="t('Opslaan in Bestanden')"
								:aria-label="t('{naam} opslaan in Bestanden', { naam: b.fileName })"
								data-knop="opslaan"
								@click="opslaan = b.id">
								<IconFolderDownload :size="18" />
							</button>
						</li>
					</ul>
				</section>
			</template>
		</div>

		<BestandKiezer
			v-if="opslaan !== null"
			:titel="t('Opslaan in Nextcloud Bestanden')"
			kiesMap
			@sluit="opslaan = null"
			@kies="slaOp" />

		<Dialoog
			v-if="voorbeeld"
			:titel="voorbeeld.naam"
			breed
			@sluit="sluitVoorbeeld">
			<div class="bk__voorbeeldvenster">
				<img v-if="voorbeeld.soort === 'beeld'" :src="voorbeeld.url" :alt="voorbeeld.naam">
				<iframe v-else-if="voorbeeld.soort === 'pdf'" :src="voorbeeld.url" :title="voorbeeld.naam" />
				<pre v-else>{{ voorbeeld.tekst }}</pre>
			</div>
			<template #knoppen>
				<a class="mp-knop" :href="bijlageUrl(e.databaseId, voorbeeld.id)" :download="voorbeeld.naam">{{ t('Downloaden') }}</a>
				<button type="button" class="mp-knop mp-knop--primair" @click="sluitVoorbeeld">
					{{ t('Sluiten') }}
				</button>
			</template>
		</Dialoog>
	</article>
</template>

<script>
import axios from '@nextcloud/axios'
import IconCalendarPlus from 'vue-material-design-icons/CalendarPlusOutline.vue'
import IconOmlaag from 'vue-material-design-icons/ChevronDown.vue'
import IconClock from 'vue-material-design-icons/ClockOutline.vue'
import IconDots from 'vue-material-design-icons/DotsHorizontal.vue'
import IconEmail from 'vue-material-design-icons/EmailOutline.vue'
import IconEye from 'vue-material-design-icons/EyeOutline.vue'
import IconImage from 'vue-material-design-icons/FileImageOutline.vue'
import IconFile from 'vue-material-design-icons/FileOutline.vue'
import IconPdf from 'vue-material-design-icons/FilePdfBox.vue'
import IconFlag from 'vue-material-design-icons/FlagOutline.vue'
import IconFolderDownload from 'vue-material-design-icons/FolderDownloadOutline.vue'
import IconImageOff from 'vue-material-design-icons/ImageOffOutline.vue'
import IconPaperclip from 'vue-material-design-icons/Paperclip.vue'
import IconReplyAll from 'vue-material-design-icons/ReplyAllOutline.vue'
import IconReply from 'vue-material-design-icons/ReplyOutline.vue'
import IconForward from 'vue-material-design-icons/ShareOutline.vue'
import IconStarOff from 'vue-material-design-icons/StarOffOutline.vue'
import IconStar from 'vue-material-design-icons/StarOutline.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import IconDownload from 'vue-material-design-icons/TrayArrowDown.vue'
import BestandKiezer from './BestandKiezer.vue'
import Dialoog from './Dialoog.vue'
import HtmlKader from './HtmlKader.vue'
import Uitklap from './Uitklap.vue'
import Uitnodiging from './Uitnodiging.vue'
import { altijdVanAfzender, markeerDitOngelezen, ontwaak, vasteAfzender, verwijder, zetVlag } from '../acties.js'
import { beantwoord, nieuwBericht, stuurDoor } from '../opstellen.js'
import * as api from '../services/api.js'
import { markeerBericht } from '../services/berichtmarkering.js'
import { korteDatum, volleDatum } from '../services/datum.js'
import { LOCALE } from '../services/l10n.js'
import { grootte, initialen, kleurVan, mailTekst, ontleedMailto, tekstNaarHtml } from '../services/tekst.js'
import { APPS, meld, meldFout, rolVan, staat } from '../store.js'

export default {
	name: 'BerichtKaart',
	components: {
		BestandKiezer,
		Dialoog,
		HtmlKader,
		IconCalendarPlus,
		IconClock,
		IconDelete,
		IconDots,
		IconDownload,
		IconEmail,
		IconEye,
		IconFile,
		IconFlag,
		IconFolderDownload,
		IconForward,
		IconImage,
		IconImageOff,
		IconOmlaag,
		IconPaperclip,
		IconPdf,
		IconReply,
		IconReplyAll,
		IconStar,
		IconStarOff,
		Uitklap,
		Uitnodiging,
	},

	props: {
		e: { type: Object, required: true },
		inhoud: { type: Object, default: null },
		open: { type: Boolean, required: true },
		inklapbaar: { type: Boolean, default: false },
		termen: { type: Array, default: () => [] },
	},

	emits: ['klap', 'afzender', 'afspraak'],
	data() {
		return { alleOntvangers: false, geblokkeerd: 0, handmatig: false, opslaan: null, voorbeeld: null, agendaActief: Boolean(APPS.calendar), treffers: 0, huidig: -1 }
	},

	computed: {
		/** Kan er voor deze afzender een vaste keuze Prioriteit/Overige gemaakt worden? */
		kanVasteAfzender() {
			return staat.vk.prioriteit && Boolean(vasteAfzender([this.e]))
		},

		/** Korte datum met tijd voor een smal leesvenster ("do 19 nov 08:47"; GE6) */
		smalleDatum() {
			const d = new Date(this.e.dateInt * 1000)
			return `${d.toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' })} ${d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}`
		},

		ontvangers() {
			return [...(this.e.to || []), ...(this.e.cc || []), ...(this.e.bcc || [])]
		},

		teVeelOntvangers() {
			return this.ontvangers.length > 3
		},

		kortOntvangers() {
			return this.ontvangers.slice(0, 2).map((a) => a.label || a.email).join(', ')
		},

		van() {
			return this.e.from?.[0] || { label: this.t('(onbekende afzender)'), email: '' }
		},

		toonAfbeeldingen() {
			return this.handmatig || staat.vk.afbeeldingenAltijd || Boolean(this.inhoud?.isSenderTrusted) || staat.vertrouwd.includes(this.van.email)
		},

		gesluimerd() {
			return rolVan(staat.mappen[this.e.mailboxId] || {}) === 'snooze'
		},

		/** From en Reply-To (Mail geeft geen Sender-kop door) */
		afzenderAdressen() {
			return [...(this.e.from || []), ...(this.inhoud?.replyTo || [])].map((a) => a.email).filter(Boolean)
		},

		tekstHtml() {
			return tekstNaarHtml(mailTekst(this.inhoud?.body))
		},

		bijlagen() {
			return (this.inhoud?.attachments || []).filter((b) => !b.isCalendarEvent || !(this.inhoud.scheduling || []).length)
		},
	},

	watch: {
		inhoud: 'markeerStraks',
		open: 'markeerStraks',
		termen: 'markeerStraks',
	},

	mounted() {
		this.markeerStraks()
	},

	beforeUnmount() {
		this.markering?.wis()
	},

	methods: {
		markeerStraks() {
			if (this.termen.length || this.markering) {
				this.$nextTick(() => this.markeer(this.$refs.tekst || this.$refs.html?.hul))
			}
		},

		markeer(wortel) {
			this.markering?.wis()
			this.markering = wortel && this.open ? markeerBericht(wortel, this.termen) : null
			this.treffers = this.markering?.plekken.length || 0
			this.huidig = -1
		},

		naarWoord() {
			const rol = this.$el.closest('.lees__rol')
			if (!this.treffers || !rol) {
				return
			}
			this.huidig = (this.huidig + 1) % this.treffers
			const rect = this.markering.plekken[this.huidig].getBoundingClientRect()
			const kader = this.$refs.html?.$el.getBoundingClientRect().top || 0
			rol.scrollTop += kader + rect.top - rol.getBoundingClientRect().top - rol.clientHeight / 3
		},

		initialen,
		kleurVan,
		volleDatum,
		korteDatum,
		grootte,
		beantwoord,
		stuurDoor,
		altijdVanAfzender,
		vasteAfzender,
		markeerDitOngelezen,
		zetVlag,
		verwijder,
		ontwaak,
		nieuwBericht,
		bronUrl: api.bronUrl,
		bijlageUrl: api.bijlageUrl,
		alleBijlagenUrl: api.alleBijlagenUrl,
		namen(lijst) {
			return (lijst || []).map((a) => a.label || a.email).join(', ') || this.t('(geen)')
		},

		async altijd() {
			this.handmatig = true
			try {
				await api.vertrouw(this.van.email)
				staat.vertrouwd.push(this.van.email)
				meld(this.t('Afbeeldingen van {afzender} worden voortaan direct getoond', { afzender: this.van.email }), { soort: 'goed' })
			} catch (e) {
				meldFout(this.t('De afzender vertrouwen is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
		},

		/**
		 * Een mailto-link in platte tekst opent een nieuw bericht in OneSpace Mail (LI9).
		 *
		 * @param {MouseEvent} e de klik
		 */
		klikMailto(e) {
			const mailto = ontleedMailto(e.target.closest('a[href]')?.getAttribute('href'))
			if (mailto) {
				e.preventDefault()
				nieuwBericht(mailto)
			}
		},

		kanBekijken(b) {
			return b.isImage || b.mime === 'application/pdf' || b.mime === 'text/plain'
		},

		download(b) {
			const a = document.createElement('a')
			a.href = api.bijlageUrl(this.e.databaseId, b.id)
			a.download = b.fileName || 'bijlage'
			a.click()
		},

		/**
		 * Voorbeeld van een bijlage. Alleen afbeeldingen (als <img>), pdf (als pdf-blob) en platte tekst
		 * (als tekst); andere soorten worden nooit in de pagina geopend.
		 *
		 * @param {object} b de bijlage
		 */
		async bekijk(b) {
			try {
				const r = await axios.get(api.bijlageUrl(this.e.databaseId, b.id), { responseType: 'blob' })
				if (b.mime === 'text/plain') {
					this.voorbeeld = { id: b.id, naam: b.fileName, soort: 'tekst', tekst: (await r.data.text()).slice(0, 200000) }
					return
				}
				const pdf = b.mime === 'application/pdf'
				const blob = new Blob([r.data], { type: pdf ? 'application/pdf' : (/^image\/(png|jpe?g|gif|webp|bmp)$/.test(b.mime) ? b.mime : 'image/png') })
				this.voorbeeld = { id: b.id, naam: b.fileName, soort: pdf ? 'pdf' : 'beeld', url: URL.createObjectURL(blob) }
			} catch (e) {
				meldFout(this.t('De bijlage kon niet geopend worden: {fout}', { fout: api.foutTekst(e) }))
			}
		},

		sluitVoorbeeld() {
			if (this.voorbeeld?.url) {
				URL.revokeObjectURL(this.voorbeeld.url)
			}
			this.voorbeeld = null
		},

		async slaOp(pad) {
			const id = this.opslaan
			this.opslaan = null
			try {
				await api.bewaarBijlage(this.e.databaseId, id, pad)
				meld(id === '0' ? this.t('Alle bijlagen opgeslagen in {map}', { map: pad === '/' ? this.t('Bestanden') : pad }) : this.t('Bijlage opgeslagen in {map}', { map: pad === '/' ? this.t('Bestanden') : pad }), { soort: 'goed' })
			} catch (e) {
				meldFout(this.t('Opslaan in Bestanden is mislukt: {fout}', { fout: api.foutTekst(e) }))
			}
		},
	},
}
</script>

<style scoped>
.bk {
	container-type: inline-size;
	border-radius: 12px;
	background: var(--mp-papier);
	margin-bottom: 6px;
}

.bk--dicht {
	background: var(--mp-zij);
	border: 1px solid var(--mp-lijn);
}

.bk__kop {
	display: grid;
	align-items: start;
	grid-template-columns: auto minmax(0, 1fr) auto;
	gap: 6px 12px;
	padding: 14px 4px;
}

.bk--dicht .bk__kop {
	padding: 12px;
}

.bk__kop[role="button"] {
	cursor: pointer;
}

.bk__kop:focus-visible {
	outline: 2px solid var(--color-primary-element);
	outline-offset: -2px;
	border-radius: var(--border-radius-large, 10px);
}

.bk .bk__avatar {
	flex: none;
	width: 40px;
	height: 40px;
	min-height: 0;
	margin: 0;
	padding: 0;
	border: 0;
	border-radius: 50%;
	background: color-mix(in srgb, var(--persoon) 17%, var(--mp-papier));
	color: color-mix(in srgb, var(--persoon) 50%, var(--mp-inkt));
	font-size: 15px;
	font-weight: 700;
	cursor: pointer;
}

.bk .bk__avatar:hover {
	box-shadow: 0 0 0 2px var(--persoon);
}

.bk--dicht .bk__avatar {
	width: 32px;
	height: 32px;
	font-size: 12px;
}

.bk__avatar:focus-visible {
	outline: 2px solid var(--color-primary-element);
	outline-offset: 2px;
}

.bk__wie {
	min-width: 0;
	overflow-wrap: anywhere;
	font-size: 15px;
}

.bk__van {
	display: flex;
	flex-wrap: wrap;
	gap: 0 8px;
	align-items: baseline;
}

.bk--ongelezen .bk__van strong {
	color: var(--color-primary-element);
}

.bk__adres,
.bk__aan,
.bk__voorbeeld {
	color: var(--mp-neven);
	font-size: 13px;
}

.bk__voorbeeld {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.bk__rechts {
	flex: none;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: 2px;
}

.bk__datum {
	color: var(--mp-neven);
	font-size: 12px;
	white-space: nowrap;
}

.bk__datum-kort {
	display: none;
}

.bk__acties {
	display: flex;
}

/* UX-10: smal leesvenster: datum en knoppen op een eigen regel, naam en ontvangers de volle breedte */
@container (max-width: 600px) {
	.bk__kop {
		grid-template-columns: auto minmax(0, 1fr);
	}

	.bk:not(.bk--dicht) .bk__kop {
		padding-bottom: 8px;
	}

	.bk__rechts {
		grid-column: 1 / -1;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 4px 8px;
	}

	.bk--dicht .bk__rechts { grid-column: 2; }

	.bk__acties {
		flex-wrap: wrap;
	}
}

/* GE6: heel smal leesvenster (laptop): een korte datum, anders vallen de knoppen buiten beeld */
@container (max-width: 480px) {
	.bk__datum-lang {
		display: none;
	}

	.bk__datum-kort {
		display: inline;
	}
}

.bk__meer {
	min-height: 0;
	padding: 0 4px;
	font-size: 13px;
}

.bk__aan--kort {
	cursor: pointer;
}

.bk__link {
	text-decoration: none;
	box-sizing: border-box;
}

.bk__lijf {
	padding: 4px 4px 12px;
}

.bk__zoek .mp-linkknop {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	min-height: 34px;
	padding: 2px 6px;
	font-size: 13px;
	font-variant-numeric: tabular-nums;
}

.bk__tekst {
	padding: 12px 0;
	white-space: normal;
	font-size: 15px;
	line-height: 1.65;
}

.bk__laden {
	display: grid;
	gap: 8px;
	padding: 8px 0 16px;
}

.bk__laden span {
	height: 12px;
	border-radius: 6px;
	background: var(--color-background-dark);
	animation: mp-puls 1.2s ease-in-out infinite;
}

.bk__laden span:nth-child(1) { width: 85%; }
.bk__laden span:nth-child(2) { width: 70%; }
.bk__laden span:nth-child(3) { width: 45%; }

.bk__fout {
	color: var(--mp-rood);
}

.bk__balk {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px 12px;
	margin: 0 0 10px;
	padding: 6px 12px;
	border-radius: var(--border-radius, 6px);
	background: var(--color-background-dark);
	font-size: 13px;
}

.bk__balk span {
	flex: 1;
	min-width: 180px;
}

.bk__bijlagen {
	margin-top: 16px;
	padding-top: 12px;
	border-top: 1px solid var(--mp-lijn);
}

.bk__bijlagenkop {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px 10px;
	font-size: 13px;
	margin-bottom: 10px;
}

.bk__bijlagenkop strong { margin-inline-end: auto; }

.bk__bijlagenlijst {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
	gap: 8px;
	margin: 0;
	padding: 0;
	list-style: none;
}

.bijl {
	display: flex;
	align-items: center;
	min-width: 0;
	max-width: 100%;
	border: 1px solid var(--mp-lijn);
	border-radius: var(--mp-hoek);
	padding: 2px 6px 2px 2px;
	background: var(--mp-zij);
}

.bijl__beeld { color: var(--mp-groen); }
.bijl__pdf { color: var(--mp-rood); }
.bijl__bestand { color: var(--mp-accent); }
.bijl .mp-icoonknop { color: var(--mp-neven); }

.bijl__hoofd {
	display: flex;
	flex: 1;
	align-items: center;
	gap: 8px;
	min-width: 0;
	min-height: 44px;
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

.bijl__hoofd:hover {
	background: var(--color-background-hover);
}

.bijl__tekst {
	display: flex;
	flex-direction: column;
	min-width: 0;
	line-height: 1.25;
}

.bijl__naam {
	max-width: 100%;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-weight: 600;
}

.bijl__grootte {
	color: var(--color-text-maxcontrast);
	font-size: 12px;
}

.bk__voorbeeldvenster {
	display: flex;
	justify-content: center;
	min-height: 200px;
}

.bk__voorbeeldvenster img {
	max-width: 100%;
	max-height: 68vh;
	object-fit: contain;
}

.bk__voorbeeldvenster iframe {
	width: 100%;
	height: 68vh;
	border: 0;
}

.bk__voorbeeldvenster pre {
	width: 100%;
	max-height: 68vh;
	overflow: auto;
	white-space: pre-wrap;
	margin: 0;
}

@container (max-width: 320px) {
	.bk__kop { column-gap: 8px; }
	.bk__acties { margin-inline-start: auto; }
	.bijl { flex-wrap: wrap; }
	.bijl__hoofd { flex-basis: 100%; }
	.bijl .mp-icoonknop:first-of-type { margin-inline-start: auto; }
}
</style>
