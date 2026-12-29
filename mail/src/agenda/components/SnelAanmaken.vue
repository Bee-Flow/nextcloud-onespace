<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Klein kaartje om snel een afspraak te maken: titel, tijd, "Meer opties". -->
<template>
	<Zweefkaart
		:anker="anker"
		:breedte="420"
		:label="t('Nieuwe afspraak')"
		@sluit="$emit('sluit')">
		<form class="snel" @submit.prevent="bewaar">
			<div class="snel__kop">
				<button
					type="button"
					class="snel__sluit"
					:aria-label="t('Sluiten')"
					@click="$emit('sluit')">
					<IconSluit :size="20" />
				</button>
			</div>
			<input
				ref="titelveld"
				v-model="c.titel"
				type="text"
				class="snel__titel"
				:placeholder="t('Titel toevoegen')"
				:aria-label="t('Titel')"
				maxlength="250">
			<div class="snel__rij">
				<IconKlok :size="20" class="snel__icoon" />
				<div class="snel__tijd">
					<div class="snel__datum">
						{{ datumTekst }}
					</div>
					<div v-if="!c.heleDag" class="snel__tijden">
						<TijdVeld
							:label="t('Begintijd')"
							:modelValue="isoTijd(c.start)"
							@ongeldig="startFout = $event"
							@update:modelValue="zetStart" />
						<span>–</span>
						<TijdVeld
							:label="t('Eindtijd')"
							:modelValue="isoTijd(c.eind)"
							@ongeldig="eindFout = $event"
							@update:modelValue="zetEind" />
					</div>
					<p v-if="tijdFout" class="snel__hint" role="alert">
						{{ t('Voer een geldige tijd in, bijvoorbeeld 14:30.') }}
					</p>
					<TijdAdvies v-else-if="!c.heleDag" :concept="c" @kies="neemAdviesOver" />
					<label class="snel__heledag">
						<input type="checkbox" :checked="c.heleDag" @change="zetHeleDag($event.target.checked)">
						{{ t('Hele dag') }}
					</label>
				</div>
			</div>
			<div v-if="talk" class="snel__rij snel__rij--meeting" :class="{ 'snel__rij--aan': c.onlineMeeting }">
				<IconVideo :size="20" class="snel__icoon" />
				<div>
					<NcCheckboxRadioSwitch v-model="c.onlineMeeting" type="switch" class="snel__schakelaar">
						{{ t('Online meeting toevoegen') }}
					</NcCheckboxRadioSwitch>
					<p v-if="c.onlineMeeting" class="snel__hint">
						{{ t('Er wordt een Talk-link toegevoegd') }}
					</p>
				</div>
			</div>
			<div v-if="agendas.length > 1" class="snel__rij">
				<span class="snel__icoon snel__stip" :style="{ background: agendaKleur }" />
				<select v-model="c.agendaUrl" class="snel__agenda" :aria-label="t('Agenda')">
					<option v-for="a in agendas" :key="a.url" :value="a.url">
						{{ a.naam }}
					</option>
				</select>
			</div>
			<div class="snel__knoppen">
				<NcButton variant="tertiary" :disabled="bezig || tijdFout" @click="$emit('meer', kopie())">
					{{ t('Meer opties') }}
				</NcButton>
				<NcButton variant="primary" type="submit" :disabled="bezig || tijdFout">
					{{ t('Opslaan') }}
				</NcButton>
			</div>
		</form>
	</Zweefkaart>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import IconKlok from 'vue-material-design-icons/ClockOutline.vue'
import IconSluit from 'vue-material-design-icons/Close.vue'
import IconVideo from 'vue-material-design-icons/VideoOutline.vue'
import TijdAdvies from './TijdAdvies.vue'
import TijdVeld from './TijdVeld.vue'
import Zweefkaart from './Zweefkaart.vue'
import { t } from '../../services/l10n.js'
import {
	beginVanDag,
	DAG_MS,
	isoDatum,
	isoTijd,
	leesIsoDatum,
	MINUUT_MS,
	periodeTekst,
} from '../services/datum.js'

const props = defineProps({
	concept: { type: Object, required: true },
	anker: { type: Object, required: true },
	agendas: { type: Array, required: true },
	bezig: { type: Boolean, default: false },
	/** Is Talk beschikbaar? Dan kan er een online meeting bij. */
	talk: { type: Boolean, default: false },
})
const emit = defineEmits(['sluit', 'bewaar', 'meer', 'wijzig'])

const c = reactive({ ...props.concept })
const titelveld = ref(null)
/**
 * @param {string} waarde voorgestelde starttijd
 */
function neemAdviesOver(waarde) {
	zetStart(waarde)
	nextTick(() => titelveld.value?.focus({ preventScroll: true }))
}

const startFout = ref(false)
const eindFout = ref(false)
const tijdFout = computed(() => startFout.value || eindFout.value)

const datumTekst = computed(() => periodeTekst(c.start, c.eind, c.heleDag).split(' · ')[0])
const agendaKleur = computed(() => props.agendas.find((a) => a.url === c.agendaUrl)?.kleur || 'transparent')

const kopie = () => ({ ...c, start: new Date(c.start), eind: new Date(c.eind) })

/**
 * @param {string} waarde begintijd UU:MM; de duur blijft gelijk
 */
function zetStart(waarde) {
	const nieuw = leesIsoDatum(isoDatum(c.start), waarde)
	if (nieuw) {
		const duur = c.eind - c.start
		c.start = nieuw
		c.eind = new Date(nieuw.getTime() + duur)
	}
}

/**
 * @param {string} waarde eindtijd UU:MM
 */
function zetEind(waarde) {
	let nieuw = leesIsoDatum(isoDatum(c.start), waarde)
	if (nieuw) {
		if (nieuw <= c.start) {
			nieuw = new Date(nieuw.getTime() + DAG_MS)
		}
		c.eind = nieuw
	}
}

/**
 * @param {boolean} aan hele dag aan of uit
 */
function zetHeleDag(aan) {
	startFout.value = false
	eindFout.value = false
	if (aan) {
		const dag = beginVanDag(c.start)
		c.start = dag
		c.eind = new Date(dag.getTime() + DAG_MS)
		c.herinneringen = []
	} else {
		c.start = new Date(beginVanDag(c.start).getTime() + 10 * 60 * MINUUT_MS)
		c.eind = new Date(c.start.getTime() + 60 * MINUUT_MS)
		c.herinneringen = [600]
	}
	c.heleDag = aan
}

/**
 * Opslaan (ook via Enter).
 */
function bewaar() {
	if (!props.bezig && !tijdFout.value) {
		emit('bewaar', kopie())
	}
}

watch(c, () => emit('wijzig', kopie()))
onMounted(() => nextTick(() => titelveld.value?.focus()))
</script>

<style scoped lang="scss">
.snel {
	padding: 6px 16px 14px;

	&__kop {
		display: flex;
		justify-content: flex-end;
	}

	&__sluit {
		all: unset;
		cursor: pointer;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;

		&:hover {
			background: var(--color-background-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--color-primary-element);
		}
	}

	&__titel {
		width: calc(100% - 36px);
		margin: 0 0 12px 36px !important;
		font-size: 20px !important;
		height: 44px !important;
		border: 0 !important;
		border-bottom: 2px solid var(--color-border-dark) !important;
		border-radius: 0 !important;
		padding: 0 2px !important;
		background: transparent !important;
		box-shadow: none !important;
		outline: none !important;

		&:focus {
			border-bottom-color: var(--color-primary-element) !important;
		}
	}

	&__rij {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 10px;
	}

	&__icoon {
		flex: none;
		width: 24px;
		margin-top: 2px;
		color: var(--color-text-maxcontrast);
	}

	&__stip {
		width: 14px;
		height: 14px;
		margin: 10px 5px 0;
		border-radius: 50%;
	}

	&__tijd {
		flex: 1;
	}

	&__datum::first-letter {
		text-transform: uppercase;
	}

	&__tijden {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 4px 0;
	}

	&__heledag {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
		color: var(--color-text-maxcontrast);

		input {
			margin: 0;
			cursor: pointer;
		}
	}

	&__rij--meeting {
		align-items: center;
		margin-inline: -8px;
		padding: 2px 8px;
		border-radius: var(--border-radius-large);
		background: var(--color-background-hover);

		.snel__icoon {
			margin-top: 0;
			display: flex;
		}
	}

	&__rij--aan {
		background: var(--color-primary-element-light);
		color: var(--color-primary-element-light-text);

		.snel__icoon {
			color: inherit;
		}
	}

	&__hint {
		margin: -4px 0 6px;
		font-size: 13px;
	}

	&__agenda {
		flex: 1;
		margin: 0;
	}

	&__knoppen {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 14px;
	}
}
</style>
