<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Compacte detailkaart van een afspraak. -->
<template>
	<Zweefkaart
		:anker="anker"
		:breedte="440"
		:label="v.titel"
		@sluit="$emit('sluit')">
		<div class="kaart">
			<div class="kaart__acties">
				<NcButton
					v-if="v.bewerkbaar"
					variant="tertiary"
					:aria-label="t('Afspraak bewerken')"
					:title="t('Bewerken (e)')"
					@click="$emit('bewerk')">
					<template #icon>
						<IconBewerk :size="20" />
					</template>
				</NcButton>
				<NcButton
					v-if="v.verwijderbaar"
					variant="tertiary"
					:aria-label="t('Afspraak verwijderen')"
					:title="t('Verwijderen (Delete)')"
					@click="$emit('verwijder')">
					<template #icon>
						<IconVerwijder :size="20" />
					</template>
				</NcButton>
				<NcButton variant="tertiary" :aria-label="t('Sluiten')" @click="$emit('sluit')">
					<template #icon>
						<IconSluit :size="20" />
					</template>
				</NcButton>
			</div>

			<div class="kaart__rij kaart__rij--titel">
				<span class="kaart__kleur" :style="{ background: v.kleurHex }" />
				<div>
					<h3 class="kaart__titel">
						{{ v.titel || t('(Geen titel)') }}
					</h3>
					<div class="kaart__tijd">
						{{ periodeTekst(v.wandStart, v.wandEind, v.heleDag) }}
					</div>
					<div v-if="v.herhalend && v.reeksRegel" class="kaart__sub">
						{{ beschrijfRegel(v.reeksRegel, v.wandStart, v.reeksZone) }}
					</div>
				</div>
			</div>

			<div v-if="gesprek" class="kaart__meeting">
				<NcButton
					variant="primary"
					wide
					:href="gesprek"
					target="_blank"
					rel="noopener">
					<template #icon>
						<IconVideo :size="20" />
					</template>
					{{ t('Deelnemen aan online meeting') }}
				</NcButton>
				<NcButton :aria-label="t('Link van de online meeting kopiëren')" :title="t('Kopieer link')" @click="kopieer(gesprek)">
					<template #icon>
						<IconKopieer :size="20" />
					</template>
				</NcButton>
			</div>

			<div v-if="v.locatie && v.locatie.trim() !== gesprek" class="kaart__rij">
				<IconPlek :size="20" class="kaart__icoon" />
				<div class="kaart__tekst">
					<template v-for="(deel, i) in metLinks(v.locatie)" :key="i">
						<a
							v-if="deel.url"
							:href="deel.url"
							target="_blank"
							rel="noopener noreferrer">{{ deel.tekst }}</a><template v-else>
								{{ deel.tekst }}
							</template>
					</template>
				</div>
			</div>

			<div v-if="v.deelnemers.length" class="kaart__rij">
				<IconMensen :size="20" class="kaart__icoon" />
				<div class="kaart__deelnemers">
					<div class="kaart__telling">
						{{ v.deelnemers.length }} {{ v.deelnemers.length === 1 ? t('deelnemer') : t('deelnemers') }}
						<span class="kaart__sub">· {{ telling }}</span>
					</div>
					<ul>
						<li v-if="v.organisator">
							<span class="status status--ACCEPTED" :title="t('Organisator')"><IconJa :size="12" /></span>
							<span class="kaart__naam">{{ v.organisator.naam || v.organisator.email }}</span>
							<span class="kaart__sub">{{ t('Organisator') }}</span>
						</li>
						<li v-for="d in v.deelnemers.filter((x) => x.email !== v.organisator?.email)" :key="d.email" :title="d.email">
							<span class="status" :class="'status--' + d.status" :title="STATUS[d.status] || STATUS['NEEDS-ACTION']">
								<IconJa v-if="d.status === 'ACCEPTED'" :size="12" />
								<IconNee v-else-if="d.status === 'DECLINED'" :size="12" />
								<IconVraag v-else :size="12" />
							</span>
							<span class="kaart__naam">{{ d.naam || d.email }}</span>
							<span class="kaart__sub">{{ STATUS[d.status] || STATUS['NEEDS-ACTION'] }}</span>
						</li>
					</ul>
				</div>
			</div>

			<div v-if="beschrijving" class="kaart__rij">
				<IconTekst :size="20" class="kaart__icoon" />
				<div class="kaart__tekst kaart__tekst--lang">
					<template v-for="(deel, i) in metLinks(beschrijving)" :key="i">
						<a
							v-if="deel.url"
							:href="deel.url"
							target="_blank"
							rel="noopener noreferrer">{{ deel.tekst }}</a><template v-else>
								{{ deel.tekst }}
							</template>
					</template>
				</div>
			</div>

			<div v-if="v.herinneringen.length" class="kaart__rij">
				<IconBel :size="20" class="kaart__icoon" />
				<div class="kaart__tekst">
					{{ v.herinneringen.map(herinneringTekst).join(', ') }}
				</div>
			</div>

			<div class="kaart__rij">
				<IconAgenda :size="20" class="kaart__icoon" />
				<div class="kaart__tekst">
					{{ v.agenda.naam }}
					<span v-if="v.agenda.gedeeld" class="kaart__sub">{{ t('· gedeeld door') }} {{ v.agenda.eigenaar }}</span>
					<span v-if="!v.agenda.schrijfbaar" class="kaart__sub">{{ t('· alleen-lezen') }}</span>
					<span v-if="v.transp === 'TRANSPARENT'" class="kaart__sub">{{ t('· beschikbaar') }}</span>
				</div>
			</div>

			<div v-if="v.mijnStatus && v.agenda.schrijfbaar" class="kaart__antwoord">
				<span>{{ t('Neem je deel?') }}</span>
				<NcButton
					v-for="a in ANTWOORDEN"
					:key="a.status"
					:variant="v.mijnStatus === a.status ? 'primary' : 'secondary'"
					:disabled="bezig"
					@click="$emit('antwoord', a.status)">
					{{ a.label }}
				</NcButton>
			</div>
		</div>
	</Zweefkaart>
</template>

<script setup>
import { computed } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import IconMensen from 'vue-material-design-icons/AccountMultipleOutline.vue'
import IconBel from 'vue-material-design-icons/BellOutline.vue'
import IconAgenda from 'vue-material-design-icons/CalendarBlankOutline.vue'
import IconJa from 'vue-material-design-icons/Check.vue'
import IconNee from 'vue-material-design-icons/Close.vue'
import IconSluit from 'vue-material-design-icons/Close.vue'
import IconKopieer from 'vue-material-design-icons/ContentCopy.vue'
import IconVraag from 'vue-material-design-icons/Help.vue'
import IconPlek from 'vue-material-design-icons/MapMarkerOutline.vue'
import IconBewerk from 'vue-material-design-icons/PencilOutline.vue'
import IconTekst from 'vue-material-design-icons/Text.vue'
import IconVerwijder from 'vue-material-design-icons/TrashCanOutline.vue'
import IconVideo from 'vue-material-design-icons/VideoOutline.vue'
import Zweefkaart from './Zweefkaart.vue'
import { t } from '../../services/l10n.js'
import { periodeTekst } from '../services/datum.js'
import { beschrijfRegel } from '../services/herhaling.js'
import { herinneringTekst } from '../services/herinnering.js'
import { MEETING_AANHEF, metLinks, platteTekst, talkLink } from '../services/tekst.js'
import { kopieer } from '../store.js'

const props = defineProps({
	v: { type: Object, required: true },
	anker: { type: Object, required: true },
	bezig: { type: Boolean, default: false },
})
defineEmits(['sluit', 'bewerk', 'verwijder', 'antwoord'])

const STATUS = {
	ACCEPTED: t('Geaccepteerd'),
	DECLINED: t('Afgewezen'),
	TENTATIVE: t('Misschien'),
	'NEEDS-ACTION': t('Nog niet gereageerd'),
}
const ANTWOORDEN = [
	{ status: 'ACCEPTED', label: t('Ja') },
	{ status: 'TENTATIVE', label: t('Misschien') },
	{ status: 'DECLINED', label: t('Nee') },
]

const gesprek = computed(() => talkLink(window.location.origin, props.v.locatie, props.v.beschrijving))
// de regel met de meetinglink staat al als knop bovenaan
const beschrijving = computed(() => platteTekst(props.v.beschrijving)
	.split('\n')
	.filter((regel) => !gesprek.value || regel.trim() !== MEETING_AANHEF + gesprek.value)
	.join('\n')
	.trim())
const telling = computed(() => {
	const n = (s) => props.v.deelnemers.filter((d) => d.status === s).length
	const delen = []
	if (n('ACCEPTED')) {
		delen.push(t('{aantal} ja', { aantal: n('ACCEPTED') }))
	}
	if (n('DECLINED')) {
		delen.push(t('{aantal} nee', { aantal: n('DECLINED') }))
	}
	if (n('TENTATIVE')) {
		delen.push(t('{aantal} misschien', { aantal: n('TENTATIVE') }))
	}
	const open = props.v.deelnemers.length - n('ACCEPTED') - n('DECLINED') - n('TENTATIVE')
	if (open) {
		delen.push(t('{aantal} wacht op antwoord', { aantal: open }))
	}
	return delen.join(', ')
})
</script>

<style scoped lang="scss">
.kaart {
	padding: 6px 8px 16px 16px;

	&__acties {
		display: flex;
		justify-content: flex-end;
		gap: 2px;
	}

	&__rij {
		display: flex;
		align-items: flex-start;
		gap: 14px;
		margin: 0 8px 12px 0;

		&--titel {
			margin-bottom: 16px;
		}
	}

	&__meeting {
		display: flex;
		gap: 6px;
		margin: 0 8px 16px 0;
	}

	&__kleur {
		flex: none;
		width: 14px;
		height: 14px;
		margin: 7px 3px 0;
		border-radius: 4px;
	}

	&__icoon {
		flex: none;
		margin-top: 1px;
		color: var(--color-text-maxcontrast);
	}

	&__titel {
		margin: 0 0 2px;
		font-size: 20px;
		font-weight: 500;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}

	&__tijd::first-letter {
		text-transform: uppercase;
	}

	&__sub {
		color: var(--color-text-maxcontrast);
		font-size: 13px;
	}

	&__tekst {
		min-width: 0;
		overflow-wrap: anywhere;
		white-space: pre-wrap;

		a {
			color: var(--color-primary-element);
			text-decoration: underline;
		}

		&--lang {
			max-height: 180px;
			overflow-y: auto;
		}
	}

	&__deelnemers {
		min-width: 0;
		flex: 1;

		ul {
			list-style: none;
			margin: 6px 0 0;
			padding: 0;
			max-height: 170px;
			overflow-y: auto;
		}

		li {
			display: flex;
			align-items: center;
			gap: 8px;
			min-height: 28px;
		}
	}

	&__naam {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&__antwoord {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 4px 8px 0 0;
		padding-top: 12px;
		border-top: 1px solid var(--color-border);

		span {
			flex: 1;
			font-weight: 600;
		}
	}
}

.status {
	flex: none;
	width: 18px;
	height: 18px;
	border-radius: 50%;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	background: var(--color-text-maxcontrast);

	&--ACCEPTED {
		background: var(--color-element-success, #2d7b41);
	}

	&--DECLINED {
		background: var(--color-element-error, #db0606);
	}

	&--TENTATIVE {
		background: var(--color-element-warning, #a37200);
	}
}
</style>
