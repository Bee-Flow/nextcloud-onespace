<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Werkbalk. Op smalle schermen krijgen alleen bruikbare acties ruimte. -->
<template>
	<div
		class="lint"
		:class="{ 'lint--keuze': iets || inlineOp }"
		role="toolbar"
		:aria-label="t('Werkbalk')">
		<button
			type="button"
			class="lintknop lintknop--primair"
			data-lint="nieuw"
			:title="t('Nieuw bericht (Ctrl+N of N)')"
			@click="nieuwBericht()">
			<IconPencil :size="20" />
			<span>{{ staat.smal ? t('Nieuw') : t('Nieuw bericht') }}</span>
		</button>
		<strong v-if="staat.smal && !iets" class="lint__titel">{{ titel }}</strong>
		<span class="lint__streep" />
		<button
			type="button"
			class="lintknop"
			data-lint="antwoord"
			:disabled="!een"
			:title="t('Beantwoorden (Ctrl+R)')"
			@click="beantwoord(doel(), false)">
			<IconReply :size="20" />
			<span>{{ t('Beantwoorden') }}</span>
		</button>
		<button
			type="button"
			class="lintknop"
			data-lint="allen"
			:disabled="!een"
			:title="t('Allen beantwoorden (Ctrl+Shift+R)')"
			@click="beantwoord(doel(), true)">
			<IconReplyAll :size="20" />
			<span>{{ t('Allen beantw.') }}</span>
		</button>
		<button
			type="button"
			class="lintknop"
			data-lint="doorsturen"
			:disabled="!een"
			:title="t('Doorsturen (Ctrl+F)')"
			@click="stuurDoor(doel())">
			<IconForward :size="20" />
			<span>{{ t('Doorsturen') }}</span>
		</button>
		<span class="lint__streep" />
		<button
			type="button"
			class="lintknop"
			data-lint="verwijder"
			:disabled="!iets && !inlineOp"
			:title="inlineOp ? t('Concept weggooien') : t('Verwijderen (Delete)')"
			@click="inlineOp ? gooiInlineWeg() : verwijder()">
			<IconDelete :size="20" />
			<span>{{ t('Verwijderen') }}</span>
		</button>
		<button
			type="button"
			class="lintknop"
			data-lint="archiveer"
			:disabled="!iets"
			:title="t('Archiveren')"
			@click="archiveer()">
			<IconArchive :size="20" />
			<span>{{ t('Archiveren') }}</span>
		</button>
		<button
			type="button"
			class="lintknop"
			data-lint="verplaats"
			:disabled="!iets"
			:title="t('Verplaatsen naar map (Ctrl+Shift+V)')"
			@click="staat.dialoog = { soort: 'verplaats' }">
			<IconFolderMove :size="20" />
			<span>{{ t('Verplaatsen') }}</span>
		</button>
		<span class="lint__streep" />
		<Uitklap :label="t('Markeren')">
			<template #knop>
				<button
					type="button"
					class="lintknop"
					data-lint="markeer"
					:disabled="!iets"
					aria-haspopup="menu"
					:title="t('Markeren')">
					<IconFlag :size="20" />
					<span>{{ t('Markeren') }} <IconMenuDown :size="14" /></span>
				</button>
			</template>
			<button
				type="button"
				class="keuze"
				data-keuze="gelezen"
				@click="markeerGelezen(true)">
				<IconEmailOpen :size="18" /><span class="keuze__tekst">{{ t('Gelezen') }}</span><span class="keuze__sneltoets">Ctrl+Q</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="ongelezen"
				@click="markeerGelezen(false)">
				<IconEmail :size="18" /><span class="keuze__tekst">{{ t('Ongelezen') }}</span><span class="keuze__sneltoets">Ctrl+U</span>
			</button>
			<hr>
			<div class="keuze__kop">
				{{ t('Vlag om op te volgen') }}
			</div>
			<button
				type="button"
				class="keuze"
				data-keuze="vlag-vandaag"
				@click="zetOpvolgen('vandaag')">
				<IconFlag :size="18" class="lint__rood" /><span class="keuze__tekst">{{ t('Vandaag') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="vlag-morgen"
				@click="zetOpvolgen('morgen')">
				<IconFlag :size="18" class="lint__rood" /><span class="keuze__tekst">{{ t('Morgen') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="vlag-volgendeweek"
				@click="zetOpvolgen('volgendeweek')">
				<IconFlag :size="18" class="lint__rood" /><span class="keuze__tekst">{{ t('Volgende week') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="vlag-geen"
				@click="zetOpvolgen('geen')">
				<IconFlagOutline :size="18" /><span class="keuze__tekst">{{ t('Vlag zonder datum') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="vlag-klaar"
				@click="zetOpvolgen('klaar')">
				<IconCheck :size="18" /><span class="keuze__tekst">{{ t('Voltooid (vlag wissen)') }}</span>
			</button>
			<hr>
			<button
				type="button"
				class="keuze"
				data-keuze="belangrijk"
				@click="zetBelangrijk(true)">
				<IconStar :size="18" /><span class="keuze__tekst">{{ t('Belangrijk (naar Prioriteit)') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="onbelangrijk"
				@click="zetBelangrijk(false)">
				<IconStarOff :size="18" /><span class="keuze__tekst">{{ t('Niet belangrijk (naar Overige)') }}</span>
			</button>
			<template v-if="afzender">
				<hr>
				<div class="keuze__kop">
					{{ t('Altijd van {afzender}', { afzender }) }}
				</div>
				<button
					type="button"
					class="keuze"
					data-keuze="altijd-prioriteit"
					@click="altijdVanAfzender(true)">
					<IconStar :size="18" /><span class="keuze__tekst">{{ t('Altijd in Prioriteit') }}</span>
				</button>
				<button
					type="button"
					class="keuze"
					data-keuze="altijd-overige"
					@click="altijdVanAfzender(false)">
					<IconStarOff :size="18" /><span class="keuze__tekst">{{ t('Altijd in Overige') }}</span>
				</button>
			</template>
		</Uitklap>
		<Uitklap :label="t('Categoriseren')">
			<template #knop>
				<button
					type="button"
					class="lintknop"
					data-lint="categorie"
					:disabled="!iets"
					aria-haspopup="menu"
					:title="t('Categoriseren')">
					<IconTag :size="20" />
					<span>{{ t('Categoriseren') }} <IconMenuDown :size="14" /></span>
				</button>
			</template>
			<button
				v-for="l in labels"
				:key="l.imapLabel"
				type="button"
				class="keuze"
				role="menuitemcheckbox"
				:aria-checked="heeft(l)"
				:data-categorie="l.displayName"
				@click="zetCategorie(l)">
				<span class="lint__kleur" :style="{ background: l.color }" />
				<span class="keuze__tekst">{{ l.displayName }}</span>
				<IconCheck v-if="heeft(l)" :size="18" />
			</button>
			<hr>
			<button
				type="button"
				class="keuze"
				data-keuze="categorie-beheer"
				@click="staat.dialoog = { soort: 'categorieen' }">
				<IconCog :size="18" /><span class="keuze__tekst">{{ t('Categorieën beheren…') }}</span>
			</button>
		</Uitklap>
		<Uitklap :label="t('Later herinneren')">
			<template #knop>
				<button
					type="button"
					class="lintknop"
					data-lint="later"
					:disabled="!iets"
					aria-haspopup="menu"
					:title="t('Later herinneren: het bericht komt op het gekozen moment terug in Postvak IN')">
					<IconClock :size="20" />
					<span>{{ t('Later') }} <IconMenuDown :size="14" /></span>
				</button>
			</template>
			<div class="keuze__kop">
				{{ t('Herinner mij') }}
			</div>
			<button
				v-for="k in laterKeuzes"
				:key="k.id"
				type="button"
				class="keuze"
				:data-keuze="'later-' + k.id"
				@click="herinnerLater(k.wanneer)">
				<IconClock :size="18" /><span class="keuze__tekst">{{ k.naam }}</span>
			</button>
		</Uitklap>
		<span class="lint__vul" />
		<button
			type="button"
			class="lintknop"
			data-lint="ververs"
			:title="t('Nieuwe berichten ophalen (F9)')"
			@click="verversAlles()">
			<IconRefresh :size="20" />
			<span>{{ t('Verversen') }}</span>
		</button>
		<Uitklap :label="t('Meer')" rechts>
			<template #knop>
				<button
					type="button"
					class="lintknop"
					data-lint="meer"
					aria-haspopup="menu"
					:title="t('Regels, afwezigheid en meer')">
					<IconDots :size="20" />
					<span>{{ t('Meer') }} <IconMenuDown :size="14" /></span>
				</button>
			</template>
			<template v-if="staat.smal && iets">
				<button
					v-if="een"
					type="button"
					class="keuze"
					data-keuze="antwoord"
					@click="beantwoord(doel(), false)">
					<IconReply :size="18" /><span class="keuze__tekst">{{ t('Beantwoorden') }}</span>
				</button>
				<button
					v-if="een"
					type="button"
					class="keuze"
					data-keuze="allen"
					@click="beantwoord(doel(), true)">
					<IconReplyAll :size="18" /><span class="keuze__tekst">{{ t('Allen beantwoorden') }}</span>
				</button>
				<button
					v-if="een"
					type="button"
					class="keuze"
					data-keuze="doorsturen"
					@click="stuurDoor(doel())">
					<IconForward :size="18" /><span class="keuze__tekst">{{ t('Doorsturen') }}</span>
				</button>
				<button
					type="button"
					class="keuze"
					data-keuze="ververs"
					@click="verversAlles()">
					<IconRefresh :size="18" /><span class="keuze__tekst">{{ t('Verversen') }}</span>
				</button>
				<hr>
			</template>
			<button
				type="button"
				class="keuze"
				data-keuze="regels"
				@click="staat.dialoog = { soort: 'regels' }">
				<IconFilterCog :size="18" /><span class="keuze__tekst">{{ t('Regels…') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="afwezig"
				@click="staat.dialoog = { soort: 'afwezigheid' }">
				<IconBeach :size="18" /><span class="keuze__tekst">{{ afwezig ? t('Afwezigheidsassistent… (aan)') : t('Afwezigheidsassistent…') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="handtekening"
				@click="staat.dialoog = { soort: 'instellingen', tab: 'handtekening' }">
				<IconSignature :size="18" /><span class="keuze__tekst">{{ t('Handtekeningen…') }}</span>
			</button>
			<button
				v-if="agendaActief"
				type="button"
				class="keuze"
				data-keuze="afspraak"
				:disabled="!een"
				@click="staat.dialoog = { soort: 'afspraak', e: doel() }">
				<IconCalendarPlus :size="18" /><span class="keuze__tekst">{{ t('Afspraak maken van deze mail…') }}</span>
			</button>
			<hr>
			<button
				type="button"
				class="keuze"
				data-keuze="instellingen"
				@click="staat.dialoog = { soort: 'instellingen' }">
				<IconCog :size="18" /><span class="keuze__tekst">{{ t('Instellingen…') }}</span>
			</button>
			<button
				type="button"
				class="keuze"
				data-keuze="sneltoetsen"
				@click="staat.dialoog = { soort: 'sneltoetsen' }">
				<IconKeyboard :size="18" /><span class="keuze__tekst">{{ t('Sneltoetsen') }}</span><span class="keuze__sneltoets">?</span>
			</button>
		</Uitklap>
	</div>
</template>

<script>
import IconArchive from 'vue-material-design-icons/ArchiveArrowDownOutline.vue'
import IconBeach from 'vue-material-design-icons/Beach.vue'
import IconCalendarPlus from 'vue-material-design-icons/CalendarPlusOutline.vue'
import IconCheck from 'vue-material-design-icons/Check.vue'
import IconClock from 'vue-material-design-icons/ClockOutline.vue'
import IconCog from 'vue-material-design-icons/CogOutline.vue'
import IconDots from 'vue-material-design-icons/DotsHorizontal.vue'
import IconEmailOpen from 'vue-material-design-icons/EmailOpenOutline.vue'
import IconEmail from 'vue-material-design-icons/EmailOutline.vue'
import IconPencil from 'vue-material-design-icons/EmailPlusOutline.vue'
import IconFilterCog from 'vue-material-design-icons/FilterCogOutline.vue'
import IconFlag from 'vue-material-design-icons/Flag.vue'
import IconFlagOutline from 'vue-material-design-icons/FlagOutline.vue'
import IconFolderMove from 'vue-material-design-icons/FolderMoveOutline.vue'
import IconKeyboard from 'vue-material-design-icons/KeyboardOutline.vue'
import IconMenuDown from 'vue-material-design-icons/MenuDown.vue'
import IconReplyAll from 'vue-material-design-icons/ReplyAllOutline.vue'
import IconReply from 'vue-material-design-icons/ReplyOutline.vue'
import IconForward from 'vue-material-design-icons/ShareOutline.vue'
import IconSignature from 'vue-material-design-icons/SignatureFreehand.vue'
import IconStar from 'vue-material-design-icons/Star.vue'
import IconStarOff from 'vue-material-design-icons/StarOffOutline.vue'
import IconRefresh from 'vue-material-design-icons/Sync.vue'
import IconTag from 'vue-material-design-icons/TagOutline.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Uitklap from './Uitklap.vue'
import {
	altijdVanAfzender,
	archiveer,
	doelwitten,
	herinnerLater,
	labelsVan,
	markeerGelezen,
	vasteAfzender,
	verwijder,
	zetBelangrijk,
	zetCategorie,
	zetOpvolgen,
} from '../acties.js'
import { beantwoord, nieuwBericht, sluitOpsteller, stuurDoor } from '../opstellen.js'
import { keuzeDatum } from '../services/datum.js'
import { vraag } from '../services/dialoog.js'
import { afwezigAan, APPS, doelBericht, staat, verversAlles } from '../store.js'

export default {
	name: 'Lint',
	components: {
		IconArchive,
		IconBeach,
		IconCalendarPlus,
		IconCheck,
		IconClock,
		IconCog,
		IconDelete,
		IconDots,
		IconEmail,
		IconEmailOpen,
		IconFilterCog,
		IconFlag,
		IconFlagOutline,
		IconFolderMove,
		IconForward,
		IconKeyboard,
		IconMenuDown,
		IconPencil,
		IconRefresh,
		IconReply,
		IconReplyAll,
		IconSignature,
		IconStar,
		IconStarOff,
		IconTag,
		Uitklap,
	},

	props: {
		titel: { type: String, required: true },
	},

	data() {
		return { staat, agendaActief: Boolean(APPS.calendar) }
	},

	computed: {
		doelen() {
			// afhankelijk van selectie, geopend bericht en lijst
			return doelwitten()
		},

		/** De opsteller die nu in het leesvenster staat (dan is het geopende bericht niet in beeld). */
		inlineOp() {
			return staat.smal || staat.vk.leesvenster === 'uit' ? null : (staat.opstellers.find((o) => o.plek === 'inline') || null)
		},

		iets() {
			// Tijdens inline opstellen niet op een bericht werken dat niet in beeld is
			return !this.inlineOp && this.doelen.length > 0 && ['map', 'gecombineerd', 'opvolgen'].includes(staat.weergave.soort)
		},

		/** Eén afzender voor alle gekozen berichten: dan kan er een vaste keuze voor die afzender gemaakt worden. */
		afzender() {
			return this.iets && staat.vk.prioriteit ? vasteAfzender(this.doelen) : ''
		},

		een() {
			return this.iets && this.doelen.length === 1
		},

		/** Staat bij een account het automatische antwoord aan (OR8)? */
		afwezig() {
			return afwezigAan().length > 0
		},

		labels() {
			return staat.labels.filter((l) => l.imapLabel !== '$label1')
		},

		laterKeuzes() {
			const nu = new Date(staat.nuTik)
			const tekst = (d) => d.toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })
			const uit = []
			if (nu.getHours() < 17) {
				uit.push({ id: 'vanavond', naam: this.t('Vanavond ({tijd})', { tijd: tekst(keuzeDatum('vanavond', nu)) }), wanneer: keuzeDatum('vanavond', nu) })
			}
			uit.push({ id: 'morgen', naam: this.t('Morgen ({tijd})', { tijd: tekst(keuzeDatum('morgen', nu)) }), wanneer: keuzeDatum('morgen', nu) })
			uit.push({ id: 'weekend', naam: this.t('Dit weekend ({tijd})', { tijd: tekst(keuzeDatum('weekend', nu)) }), wanneer: keuzeDatum('weekend', nu) })
			uit.push({ id: 'volgendeweek', naam: this.t('Volgende week ({tijd})', { tijd: tekst(keuzeDatum('volgendeweek', nu)) }), wanneer: keuzeDatum('volgendeweek', nu) })
			return uit
		},
	},

	methods: {
		nieuwBericht,
		beantwoord,
		stuurDoor,
		altijdVanAfzender,
		verwijder,
		archiveer,
		markeerGelezen,
		zetOpvolgen,
		zetBelangrijk,
		zetCategorie,
		herinnerLater,
		verversAlles,
		doel() {
			return doelBericht(this.doelen)
		},

		async gooiInlineWeg() {
			const o = this.inlineOp
			if (!o) {
				return
			}
			if ((o.gewijzigd || o.conceptId || o.bronConcept || o.uitgaandId)
				&& !await vraag({ titel: this.t('Bericht weggooien?'), tekst: this.t('Het bericht en het bewaarde concept worden verwijderd.'), knop: this.t('Weggooien'), gevaar: true })) {
				return
			}
			await sluitOpsteller(o, o.html, true)
		},

		heeft(label) {
			return this.doelen.length > 0 && this.doelen.every((e) => labelsVan(e).some((l) => l.imapLabel === label.imapLabel))
		},
	},
}
</script>

<style scoped>
.lint {
	display: flex;
	align-items: center;
	gap: 2px;
	padding: 2px 12px 9px;
	border-bottom: 1px solid var(--mp-lijn);
	background: var(--mp-zij);
	overflow-x: auto;
	scrollbar-width: thin;
	flex: none;
	container: opdracht / inline-size;
}

.lintknop {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 7px;
	flex: none;
	min-width: 56px;
	min-height: 44px;
	margin: 0;
	padding: 4px 10px;
	border: 0;
	border-radius: var(--mp-hoek);
	background: transparent;
	color: var(--mp-inkt);
	font: inherit;
	font-size: 13px;
	font-weight: 500;
	line-height: 1.2;
	cursor: pointer;
	white-space: nowrap;
}

.lintknop > span:last-child {
	display: inline-flex;
	align-items: center;
}

.lintknop:hover:not([disabled]) {
	background: var(--mp-keuze);
	color: var(--mp-accent);
}

.lintknop:focus-visible {
	outline: 2px solid var(--mp-accent);
	outline-offset: -2px;
}

.lintknop[disabled] {
	opacity: .48;
	background: transparent;
	cursor: default;
}

.lint .lintknop--primair {
	background: var(--color-primary-element);
	color: var(--color-primary-element-text);
	font-size: 14px;
	font-weight: 700;
	min-width: min(calc(var(--mp-mappen) - 24px), max(180px, 100cqi - 1020px));
	box-shadow: 0 2px 4px color-mix(in srgb, var(--color-primary-element) 15%, transparent);
}

.lint .lintknop--primair:hover:not([disabled]),
.lint .lintknop--primair:focus {
	background: var(--color-primary-element-hover, var(--color-primary-element));
	color: var(--color-primary-element-text);
}

.lint .lintknop--primair:focus-visible {
	outline-color: var(--color-primary-element-text);
	outline-offset: -4px;
}

.lint__streep {
	flex: none;
	width: 1px;
	height: 24px;
	margin: 0 5px;
	background: var(--mp-lijn);
}

.lint__streep:first-of-type {
	visibility: hidden;
	margin: 0 8px;
}

.lint__vul { flex: 1; }

.lint__kleur {
	width: 14px;
	height: 14px;
	border-radius: 50%;
	flex: none;
	margin: 0 2px;
}

.lint__rood { color: var(--mp-rood); }

.lint__titel {
	flex: 1 1 auto;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	padding-inline-start: 10px;
	font-size: 16px;
}

@container opdracht (width < 1760px) {
	.lintknop[data-lint="ververs"] > span:last-child,
	.lintknop[data-lint="meer"] > span:last-child,
	.lintknop[data-lint="later"] > span:last-child {
		display: none;
	}

	.lintknop:not([data-lint="nieuw"], [data-lint="antwoord"]) {
		min-width: 44px;
		padding-inline: 7px;
	}
}

@container opdracht (1160px <= width < 1550px) {
	.lint .lintknop:not(.lintknop--primair) {
		flex-direction: column;
		gap: 3px;
		padding: 4px 7px;
		font-size: 12px;
		font-weight: 600;
		min-width: 52px;
	}

	.lint .lintknop[data-lint="later"] > span:last-child { display: inline-flex; }
	.lint__streep { margin-inline: 2px; height: 28px; }
}

@container opdracht (width < 1160px) {
	.lintknop[data-lint="allen"] > span:last-child,
	.lintknop[data-lint="categorie"] > span:last-child,
	.lintknop[data-lint="markeer"] > span:last-child {
		display: none;
	}
}

@container opdracht (width < 1110px) {
	.lintknop[data-lint="doorsturen"] > span:last-child,
	.lintknop[data-lint="verplaats"] > span:last-child {
		display: none;
	}
}

@container opdracht (width < 1030px) {
	.lintknop:not(.lintknop--primair) > span:last-child {
		display: none;
	}
}

@container opdracht (width < 830px) {
	.lint .lintknop:not(.lintknop--primair) {
		min-width: 38px;
		padding-inline: 5px;
	}
	.lint__streep { margin-inline: 1px; }
}

@container opdracht (width < 360px) {
	.mp--smal .lint .lintknop--primair > span:last-child { display: none; }
	.lint__titel { font-size: 14px; padding-inline-start: 5px; }
}

.mp--smal .lint {
	padding: 0 8px 8px;
}

.mp--smal .lint .lintknop--primair {
	min-width: 44px;
	padding-inline: 12px;
}

.mp--smal .lint .lintknop:disabled,
.mp--smal .lint .lint__streep,
.mp--smal .lint--keuze [data-lint="antwoord"],
.mp--smal .lint--keuze [data-lint="allen"],
.mp--smal .lint--keuze [data-lint="doorsturen"],
.mp--smal .lint--keuze [data-lint="ververs"],
.mp--smal .lint--keuze .lintknop--primair > span:last-child {
	display: none;
}

.mp--smal .lint .lintknop:not([data-lint="nieuw"]) {
	min-width: 44px;
	padding-inline: 7px;
}

.mp--smal .lint--keuze {
	justify-content: space-between;
	gap: 0;
}

.mp--smal .lint--keuze .lint__vul { display: none; }

.mp--smal .lint--keuze .lintknop[data-lint] {
	min-width: 0;
	width: clamp(32px, calc((100vw - 48px) / 8), 52px);
	padding-inline: 0;
}
</style>
