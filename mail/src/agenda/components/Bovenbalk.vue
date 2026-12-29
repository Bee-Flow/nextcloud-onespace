<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Balk boven de agenda: vandaag, bladeren, titel, zoeken en weergavekeuze. -->
<template>
	<header class="balk" :class="{ 'balk--zoeken': zoekOpen || zoekterm, 'balk--datum': datumOpen }">
		<button
			type="button"
			class="balk__vandaag"
			:title="t('Vandaag')"
			:aria-label="t('Vandaag')"
			@click="$emit('vandaag')">
			<IconVandaag :size="19" />
			<span>{{ t('Vandaag') }}</span>
		</button>
		<div class="balk__bladeren">
			<NcButton
				variant="tertiary"
				:aria-label="t('Vorige periode')"
				:title="t('Vorige (k of ←)')"
				@click="$emit('vorige')">
				<template #icon>
					<IconLinks :size="22" />
				</template>
			</NcButton>
			<NcButton
				variant="tertiary"
				:aria-label="t('Volgende periode')"
				:title="t('Volgende (j of →)')"
				@click="$emit('volgende')">
				<template #icon>
					<IconRechts :size="22" />
				</template>
			</NcButton>
		</div>
		<div class="balk__datum" @focusout="verlaatDatum">
			<h2 v-show="!datumOpen" class="balk__titel">
				<button
					ref="datumKnop"
					type="button"
					class="balk__sprong"
					:title="t('Ga naar datum')"
					:aria-expanded="datumOpen"
					data-agenda="sprong"
					@click="toonDatum">
					<span>{{ titel }}</span><IconDatum :size="17" />
				</button>
			</h2>
			<form
				v-if="datumOpen"
				class="balk__formulier"
				@submit.prevent="ga"
				@keydown.esc.stop.prevent="sluitDatum">
				<input
					ref="datumVeld"
					v-model="dag"
					type="date"
					required
					min="0100-01-01"
					max="9998-12-31"
					data-agenda="datum"
					:aria-label="t('Ga naar datum')">
				<button type="submit" class="mp-icoonknop" :aria-label="t('Dag openen')">
					<IconRechts :size="20" />
				</button>
			</form>
		</div>
		<NcLoadingIcon v-if="laden" :size="20" class="balk__laden" />
		<div class="balk__ruimte" />
		<div class="balk__zoek" :class="{ 'balk__zoek--open': zoekOpen || zoekterm }">
			<IconZoek :size="18" class="balk__zoekicoon" />
			<input
				ref="zoekveld"
				type="search"
				class="balk__zoekveld"
				:placeholder="t('Afspraak zoeken')"
				:aria-label="t('Zoeken in afspraken')"
				:value="zoekterm"
				@focus="zoekOpen = true"
				@blur="zoekOpen = false"
				@input="$emit('update:zoekterm', $event.target.value)"
				@keydown.esc.stop.prevent="wisZoek">
			<button
				v-if="zoekterm"
				type="button"
				class="mp-icoonknop balk__wis"
				:aria-label="t('Zoekopdracht wissen')"
				@click="wisZoek">
				<IconSluit :size="18" />
			</button>
		</div>
		<div class="balk__weergaven" role="group" :aria-label="t('Weergave')">
			<button
				v-for="w in WEERGAVEN"
				:key="w.id"
				type="button"
				class="balk__weergave"
				:class="{ 'balk__weergave--actief': weergave === w.id && !zoekterm }"
				:aria-pressed="weergave === w.id && !zoekterm"
				:data-weergavekeuze="w.id"
				:title="w.label + ' (' + w.toets + ')'"
				@click="$emit('weergave', w.id)">
				{{ w.label }}
			</button>
		</div>
		<NcButton
			variant="tertiary"
			class="balk__hulp"
			:aria-label="t('Sneltoetsen')"
			:title="t('Sneltoetsen (?)')"
			@click="$emit('hulp')">
			<template #icon>
				<IconToetsen :size="20" />
			</template>
		</NcButton>
	</header>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import IconDatum from 'vue-material-design-icons/CalendarMonthOutline.vue'
import IconVandaag from 'vue-material-design-icons/CalendarTodayOutline.vue'
import IconLinks from 'vue-material-design-icons/ChevronLeft.vue'
import IconRechts from 'vue-material-design-icons/ChevronRight.vue'
import IconSluit from 'vue-material-design-icons/Close.vue'
import IconToetsen from 'vue-material-design-icons/KeyboardOutline.vue'
import IconZoek from 'vue-material-design-icons/Magnify.vue'
import { t } from '../../services/l10n.js'

const props = defineProps({
	datum: { type: String, required: true },
	titel: { type: String, required: true },
	weergave: { type: String, required: true },
	zoekterm: { type: String, default: '' },
	laden: { type: Boolean, default: false },
})
const emit = defineEmits(['datum', 'vandaag', 'vorige', 'volgende', 'weergave', 'update:zoekterm', 'hulp'])

const WEERGAVEN = [
	{ id: 'dag', label: t('Dag'), toets: 'd' },
	{ id: 'werkweek', label: t('Werkweek'), toets: 'x' },
	{ id: 'week', label: t('Week'), toets: 'w' },
	{ id: 'maand', label: t('Maand'), toets: 'm' },
	{ id: 'lijst', label: t('Lijst'), toets: 'a' },
]

const datumOpen = ref(false)
const dag = ref('')
const datumVeld = ref(null)
const datumKnop = ref(null)

/** Vul de huidige dag in en zet de focus in het datumveld. */
function toonDatum() {
	dag.value = props.datum
	datumOpen.value = true
	nextTick(() => datumVeld.value?.focus())
}

/** Geef de focus terug aan de knop in de werkbalk. */
function sluitDatum() {
	datumOpen.value = false
	nextTick(() => datumKnop.value?.focus())
}

/**
 * @param {FocusEvent} e verschuiving van focus binnen de datumsprong
 */
function verlaatDatum(e) {
	if (datumOpen.value && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
		datumOpen.value = false
	}
}

/** Open alleen een geldige kalenderdatum. */
function ga() {
	if (datumVeld.value?.checkValidity()) {
		emit('datum', dag.value)
		sluitDatum()
	}
}

const zoekveld = ref(null)
const zoekOpen = ref(false)

/**
 * Leeg het zoekveld en verlaat het.
 */
function wisZoek() {
	emit('update:zoekterm', '')
	zoekveld.value?.blur()
}

defineExpose({ focusZoek: () => zoekveld.value?.focus() })
</script>

<style scoped lang="scss">
.balk {
	display: flex;
	align-items: center;
	gap: 8px;
	flex: none;
	padding: 10px 12px 10px calc(var(--default-clickable-area, 44px) + 10px);
	min-height: 54px;
	position: relative;
	background: var(--mp-zij);
	color: var(--mp-inkt);
	border-bottom: 1px solid var(--mp-lijn);
	container: agendabalk / inline-size;

	&__bladeren,
	&__formulier,
	&__weergaven {
		display: flex;
		align-items: center;
	}

	&__vandaag {
		display: grid;
		place-items: center;
		flex: none;
		margin: 0;
		padding: 0 12px;
		height: 38px;
		color: var(--mp-inkt);
		background: var(--mp-papier);
		border: 1px solid var(--mp-lijn);
		border-radius: var(--mp-hoek);
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;

		&:hover { background: var(--mp-keuze); }
		> span:first-child { display: none; }
	}

	&__datum { min-width: 0; }
	&__titel { margin: 0; line-height: 1.3; }

	&__sprong {
		display: flex;
		align-items: center;
		max-width: 100%;
		gap: 7px;
		border: 0;
		background: transparent;
		margin: 0;
		padding: 4px;
		font-size: 19px;
		font-weight: 700;
		color: var(--mp-inkt);
		letter-spacing: -.025em;
		text-align: start;
	}

	&__sprong > span:first-child { min-width: 0; overflow-wrap: anywhere; }
	&__sprong > span:first-child::first-letter { text-transform: uppercase; }
	&__sprong > span:last-child { color: var(--mp-neven); }
	&__sprong:hover { background: var(--mp-grond); }
	&__formulier input { min-width: 0; margin: 0; }
	&__ruimte { flex: 1; }
	&__laden { position: absolute; inset-inline-start: 22px; bottom: 0; }

	&__zoek {
		position: relative;
		display: flex;
		align-items: center;
		flex: none;
		width: clamp(196px, 18cqi, 300px);
	}

	&__zoekicoon {
		position: absolute;
		inset-inline-start: 10px;
		pointer-events: none;
		color: var(--mp-neven);
	}

	&__zoek &__zoekveld {
		width: 100%;
		margin: 0;
		padding-inline-start: 34px !important;
		padding-inline-end: 10px !important;
		font-size: 14px;
		background: var(--mp-papier);
		border: 1px solid var(--mp-lijn);
		border-radius: var(--mp-hoek);
		min-width: 0;
		min-height: 38px;
		&::-webkit-search-cancel-button { display: none; }
	}

	&--zoeken &__zoek &__zoekveld { padding-inline-end: 36px !important; }
	&__zoek &__wis { position: absolute; inset-inline-end: 2px; }

	&__zoek &__zoekveld:focus {
		border-color: var(--color-primary-element);
		box-shadow: 0 0 0 2px var(--mp-keuze);
	}

	&__weergaven {
		flex: none;
		border: 1px solid var(--mp-lijn);
		border-radius: 10px;
		padding: 3px;
		gap: 1px;
		background: var(--mp-papier);
	}

	&__weergave {
		all: unset;
		cursor: pointer;
		text-align: center;
		padding: 0 10px;
		height: 32px;
		line-height: 32px;
		font-weight: 600;
		color: var(--mp-neven);
		font-size: 13px;
		border-radius: 7px;

		&:hover { background: var(--mp-grond); }
		&:focus-visible { outline: 2px solid var(--mp-inkt); }

		&--actief,
		&--actief:hover,
		&--actief:focus,
		&--actief:active {
			background: var(--color-primary-element);
			color: var(--color-primary-element-text);
		}
	}
}

@container agendabalk (width < 1100px) {
	.balk__sprong { font-size: 17px; }
	.balk__weergave { padding-inline: 8px; }
}

@container agendabalk (width < 965px) {
	.balk .balk__hulp { display: none !important; }
	.balk__weergave { padding-inline: 6px; }
	.balk__sprong { font-size: 16px; }
}

@container agendabalk (width < 856px) {
	.balk__zoek { width: 40px; }
	.balk__zoek:not(.balk__zoek--open) .balk__zoekveld { padding-inline: 0 !important; cursor: pointer; }
	.balk__zoek:not(.balk__zoek--open) .balk__zoekveld::placeholder { color: transparent; }
	.balk__zoek--open { flex: 1 1 200px; }
	.balk--zoeken .balk__weergaven { display: none; }
	.balk--zoeken .balk__ruimte { flex: 0; }
}

@container agendahoofd (width < 756px) {
	.balk {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto 40px;
		gap: 5px;
		padding: 6px 8px 8px;
	}
	.balk .balk__datum { grid-area: 1 / 1; margin-inline-start: 42px; }
	.balk__sprong { font-size: 15px; line-height: 1.25; padding: 2px; }
	.balk__vandaag { grid-area: 1 / 2; }
	.balk__bladeren { grid-area: 1 / 3 / 2 / 5; justify-self: end; }
	.balk__bladeren :deep(button) { min-width: 37px; width: 37px; }
	.balk__ruimte { display: none; }
	.balk__weergaven { grid-area: 2 / 1 / 3 / 4; }
	.balk__weergave { flex: auto; padding-inline: 4px; font-size: 13px; }
	.balk .balk__zoek { grid-area: 2 / 4; }
	.balk--zoeken .balk__zoek { grid-column: 1 / -1; width: 100%; }
	.balk--datum .balk__datum { grid-column: 1 / 3; }
	.balk--datum .balk__vandaag { display: none; }
	.balk__formulier input { flex: 1; width: 100%; }
	.balk__laden { bottom: 42px; inset-inline-start: 18px; }
}

@container agendahoofd (width < 380px) {
	.balk__sprong { font-size: 14px; }
	.balk__sprong > span:last-child, .balk__vandaag > span:last-child { display: none; }
	.balk__vandaag { padding: 0; width: 38px; }
	.balk__vandaag > span:first-child { display: flex; }
	.balk__weergave { padding-inline: 2px; font-size: 12px; }
	.balk--datum .balk__datum { grid-column: 1 / -1; }
	.balk--datum .balk__bladeren { display: none; }
}
</style>
