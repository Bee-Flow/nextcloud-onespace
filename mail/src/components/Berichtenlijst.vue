<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Middenpaneel: de berichtenlijst met tabbladen, filters, groepen op datum en virtueel scrollen. -->
<template>
	<section class="lijst" :class="['lijst--' + staat.vk.dichtheid, breed ? 'lijst--breed' : 'lijst--smal']" :aria-label="t('Berichten')">
		<header class="lijst__kop">
			<div
				v-if="toontTabbladen"
				class="lijst__tabs"
				role="tablist"
				:aria-label="t('Prioriteit of overige berichten')">
				<button
					v-for="tab in tabs"
					:key="tab.id"
					type="button"
					role="tab"
					class="lijst__tab"
					:class="{ 'lijst__tab--actief': staat.tabblad === tab.id }"
					:aria-selected="staat.tabblad === tab.id"
					:data-tab="tab.id"
					@click="kiesTab(tab.id)">
					{{ tab.naam }}
					<span
						v-if="staat.tabblad !== tab.id && staat.nieuwInTab[tab.id]"
						class="lijst__tabteller"
						data-tabteller
						:aria-label="n('%n nieuw', '%n nieuwe', staat.nieuwInTab[tab.id])">{{ staat.nieuwInTab[tab.id] }}</span>
				</button>
			</div>
			<h2 v-else class="lijst__titel">
				{{ titel }}
			</h2>
			<div class="lijst__knoppen">
				<Uitklap :label="t('Filteren')" rechts blijfOpen>
					<template #knop>
						<button
							type="button"
							class="mp-tekstknop"
							:class="{ 'mp-tekstknop--aan': filterAantal > 0 }"
							data-knop="filter"
							:aria-label="filterAantal ? t('Filter ({aantal})', { aantal: filterAantal }) : t('Filter')"
							aria-haspopup="menu">
							<IconFilter :size="18" />
							<span class="lijst__knoptekst">{{ filterAantal ? t('Filter ({aantal})', { aantal: filterAantal }) : t('Filter') }}</span>
						</button>
					</template>
					<button
						v-for="f in filters"
						:key="f.id"
						type="button"
						class="keuze"
						role="menuitemcheckbox"
						:aria-checked="staat.snel[f.id]"
						:data-filter="f.id"
						data-blijf
						@click="wisselFilter(f.id)">
						<IconCheck v-if="staat.snel[f.id]" :size="18" />
						<span v-else class="lijst__leeg-icoon" />
						<span class="keuze__tekst">{{ f.naam }}</span>
					</button>
					<template v-if="categorieen.length">
						<hr>
						<div class="keuze__kop">
							{{ t('Categorie') }}
						</div>
						<button
							v-for="l in categorieen"
							:key="l.imapLabel"
							type="button"
							class="keuze"
							role="menuitemradio"
							:aria-checked="staat.snel.label === l.imapLabel"
							:data-filter-label="l.displayName"
							data-blijf
							@click="wisselLabel(l.imapLabel)">
							<IconCheck v-if="staat.snel.label === l.imapLabel" :size="18" />
							<span v-else class="lijst__leeg-icoon" />
							<span class="lijst__kleur" :style="{ background: l.color }" />
							<span class="keuze__tekst">{{ l.displayName }}</span>
						</button>
					</template>
					<hr>
					<button
						type="button"
						class="keuze"
						:disabled="!filterAantal"
						@click="wisFilters">
						<IconFilterOff :size="18" />
						<span class="keuze__tekst">{{ t('Filters wissen') }}</span>
					</button>
				</Uitklap>
				<Uitklap :label="t('Sorteren en weergave')" rechts>
					<template #knop>
						<button
							type="button"
							class="mp-tekstknop"
							data-knop="sorteer"
							:aria-label="t('Sorteren en weergave')"
							aria-haspopup="menu">
							<IconSort :size="18" />
							<span class="lijst__knoptekst">{{ sorteerNaam }}</span>
						</button>
					</template>
					<div class="keuze__kop">
						{{ t('Sorteren op') }}
					</div>
					<button
						v-for="s in sorteringen"
						:key="s.id"
						type="button"
						class="keuze"
						role="menuitemradio"
						:aria-checked="sorteerId === s.id"
						:data-sorteer="s.id"
						@click="sorteer(s.id)">
						<IconCheck v-if="sorteerId === s.id" :size="18" />
						<span v-else class="lijst__leeg-icoon" />
						<span class="keuze__tekst">{{ s.naam }}</span>
					</button>
					<hr>
					<button
						type="button"
						class="keuze"
						role="menuitemcheckbox"
						:aria-checked="staat.vk.gesprekken"
						data-keuze="gesprekken"
						@click="wisselGesprekken">
						<IconCheck v-if="staat.vk.gesprekken" :size="18" />
						<span v-else class="lijst__leeg-icoon" />
						<span class="keuze__tekst">{{ t('Weergeven als gesprekken') }}</span>
					</button>
					<button
						type="button"
						class="keuze"
						role="menuitemcheckbox"
						:aria-checked="staat.vk.groeperen"
						data-keuze="groeperen"
						@click="zetVoorkeur('groeperen', !staat.vk.groeperen)">
						<IconCheck v-if="staat.vk.groeperen" :size="18" />
						<span v-else class="lijst__leeg-icoon" />
						<span class="keuze__tekst">{{ t('Groeperen op datum') }}</span>
					</button>
				</Uitklap>
			</div>
		</header>

		<!-- Waar is gezocht en met welke filters (ZO1, ZO12) -->
		<div v-if="zoekt && (!overal || filterAantal)" class="lijst__bereik" data-zoek="bereik">
			<span v-if="!overal">
				{{ t('Alleen gezocht in {map}.', { map: hierNaam }) }}
				<button
					type="button"
					class="lijst__ookdaar"
					data-zoek="balk-overal"
					@click="zoekOok('overal')">{{ t('Ook zoeken in alle mappen') }}</button>
			</span>
			<span v-if="filterAantal">
				{{ t('Met filter: {filters}.', { filters: filterNamen }) }}
				<button
					type="button"
					class="lijst__ookdaar"
					data-zoek="balk-filters"
					@click="wisFilters">{{ t('Filters wissen') }}</button>
			</span>
		</div>

		<div v-if="staat.selectie.size > 1" class="lijst__selectie">
			<span>{{ n('%n bericht geselecteerd', '%n berichten geselecteerd', staat.selectie.size) }}</span>
			<button type="button" class="mp-linkknop" @click="staat.selectie.clear()">
				{{ t('Selectie opheffen') }}
			</button>
		</div>

		<div
			ref="rol"
			class="lijst__rol"
			role="listbox"
			tabindex="0"
			aria-multiselectable="true"
			:aria-label="titel"
			:aria-activedescendant="staat.actiefId ? 'bericht-' + staat.actiefId : null"
			:aria-busy="String(Boolean(staat.sorteerDoel) || staat.lijst.laden || staat.lijst.vernieuwen || staat.lijst.tekstBezig || staat.lijst.meer)"
			@scroll.passive="bijScroll"
			@keydown="toets">
			<div
				v-if="staat.lijst.vernieuwen || staat.sorteerDoel"
				class="lijst__balk"
				aria-hidden="true"
				data-lijst="vernieuwen" />
			<p
				v-if="staat.lijst.bezet && staat.lijst.laden"
				class="lijst__bezet"
				role="status"
				data-lijst="bezet">
				{{ t('De mailserver werkt deze map nog bij. Even geduld, de berichten verschijnen vanzelf.') }}
			</p>
			<div v-if="staat.lijst.laden || (!rijen.length && (staat.lijst.bezigMappen > 0 || staat.lijst.tekstBezig))" class="lijst__laden" aria-hidden="true">
				<div v-for="i in 8" :key="i" class="lijst__skelet">
					<span /><span /><span />
				</div>
			</div>
			<div v-else-if="staat.lijst.fout" class="lijst__leeg" role="alert">
				<IconAlert :size="40" />
				<p><strong>{{ t('De berichten konden niet geladen worden') }}</strong></p>
				<p>{{ staat.lijst.fout }}</p>
				<button type="button" class="mp-knop" @click="laadLijst()">
					{{ t('Opnieuw proberen') }}
				</button>
			</div>
			<div v-else-if="!rijen.length" class="lijst__leeg">
				<component :is="filterAantal || zoekt ? IconZoekLeeg : IconLeeg" :size="48" />
				<p><strong>{{ leegTitel }}</strong></p>
				<p>{{ leegTekst }}</p>
				<button
					v-if="filterAantal"
					type="button"
					class="mp-knop"
					@click="wisFilters">
					{{ t('Filters wissen') }}
				</button>
				<button
					v-if="zoekt && !zoektInTekstNu"
					type="button"
					class="mp-knop"
					data-zoek="leeg-intekst"
					@click="zoekOok('inTekst')">
					{{ t('Zoek ook in de berichttekst') }}
				</button>
				<button
					v-if="zoekt && !staat.lijst.einde"
					type="button"
					class="mp-knop"
					data-zoek="leeg-meer"
					:disabled="staat.lijst.meer"
					@click="laadMeer(true)">
					{{ t('Verder zoeken in oudere berichten') }}
				</button>
				<button
					v-else-if="zoekt && overal && !staat.zoek.ookPrullenbak"
					type="button"
					class="mp-knop"
					data-zoek="leeg-prullenbak"
					@click="zoekOok('ookPrullenbak')">
					{{ t('Ook zoeken in Prullenbak, Ongewenst en Concepten') }}
				</button>
			</div>
			<div v-else class="lijst__ruimte" :style="{ height: totaal + 'px' }">
				<template v-for="r in zichtbaar" :key="r.sleutel">
					<div
						v-if="r.soort === 'kop'"
						class="lijst__groep"
						role="presentation"
						:style="{ transform: `translateY(${r.y}px)`, height: r.h + 'px' }">
						{{ r.titel }}
					</div>
					<div
						v-else
						:id="'bericht-' + r.e.databaseId"
						class="rij"
						:class="{
							'rij--ongelezen': !r.e.flags.seen,
							'rij--gekozen': staat.selectie.has(r.e.databaseId),
							'rij--actief': staat.actiefId === r.e.databaseId,
							'rij--open': staat.open.id === r.e.databaseId,
						}"
						role="option"
						:aria-selected="staat.selectie.has(r.e.databaseId)"
						:aria-description="ariaStatus(r.e)"
						:data-id="r.e.databaseId"
						:data-onderwerp="r.e.subject"
						draggable="true"
						:style="{ transform: `translateY(${r.y}px)`, height: r.h + 'px' }"
						@click="klik($event, r.e)"
						@dblclick="dubbelklik(r.e)"
						@dragstart="sleepStart($event, r.e)"
						@dragend="sleepEinde">
						<span class="rij__vink" @click.stop="wisselSelectie(r.e)">
							<span class="rij__vakje" :class="{ 'rij__vakje--aan': staat.selectie.has(r.e.databaseId) && staat.selectie.size > 0 && (staat.selectie.size > 1 || vinkModus) }">
								<IconCheckBold :size="14" />
							</span>
							<span
								v-if="!breed && staat.vk.dichtheid !== 'compact'"
								aria-hidden="true"
								class="rij__avatar"
								:style="{ '--persoon': kleurVan(persoon(r.e)?.email) }">
								{{ initialen(persoon(r.e)?.label || persoon(r.e)?.email) }}
							</span>
							<span class="rij__stip" :title="r.e.flags.seen ? '' : t('Ongelezen')" />
						</span>
						<span class="rij__van">
							<ZoekTekst v-if="zoekt" :tekst="wie(r.e)" :termen="termen" />
							<template v-else>{{ wie(r.e) }}</template>
						</span>
						<span class="rij__onderwerp">
							<span class="rij__titel">
								<ZoekTekst v-if="zoekt" :tekst="r.e.subject || t('(geen onderwerp)')" :termen="termen" />
								<template v-else>{{ r.e.subject || t('(geen onderwerp)') }}</template>
							</span>
							<span v-if="breed" class="rij__voorbeeld"> –
								<ZoekTekst v-if="zoekt" :tekst="r.e.previewText" :termen="termen" />
								<template v-else>{{ r.e.previewText }}</template>
							</span>
						</span>
						<span v-if="!breed" class="rij__voorbeeld rij__voorbeeld--regel">
							<ZoekTekst v-if="zoekt" :tekst="r.e.previewText" :termen="termen" />
							<template v-else>{{ r.e.previewText }}</template>
						</span>
						<span class="rij__tekens">
							<span
								v-if="toonMap"
								class="rij__map"
								:title="mapLabel(r.e, true)"
								data-rij="map">{{ mapLabel(r.e) }}</span>
							<span
								v-for="l in labelsVan(r.e).filter((x) => x.imapLabel !== '$label1')"
								:key="l.imapLabel"
								class="rij__label"
								:style="{ background: l.color }"
								:title="l.displayName">{{ breed ? l.displayName : '' }}</span>
							<span v-if="opvolg(r.e)" class="rij__opvolg" :class="{ 'rij__opvolg--telaat': opvolg(r.e).telaat }">{{ opvolg(r.e).tekst }}</span>
							<IconCalendar v-if="r.e.imipMessage" :size="16" :title="t('Uitnodiging')" />
							<IconReply v-if="r.e.flags.answered" :size="16" :title="t('Beantwoord')" />
							<IconPaperclip v-if="r.e.flags.hasAttachments" :size="16" :title="t('Heeft een bijlage')" />
							<IconFlag
								v-if="r.e.flags.flagged"
								:size="16"
								class="rij__vlag"
								:title="t('Met vlag')" />
						</span>
						<span class="rij__datum">{{ datum(r.e) }}</span>
						<span class="rij__snel">
							<button
								type="button"
								class="mp-icoonknop"
								tabindex="-1"
								data-snel="verwijder"
								:title="t('Verwijderen')"
								:aria-label="t('Verwijderen')"
								@click.stop="verwijder([r.e])">
								<IconDelete :size="18" />
							</button>
							<button
								type="button"
								class="mp-icoonknop"
								tabindex="-1"
								data-snel="gelezen"
								:title="r.e.flags.seen ? t('Markeren als ongelezen') : t('Markeren als gelezen')"
								:aria-label="r.e.flags.seen ? t('Markeren als ongelezen') : t('Markeren als gelezen')"
								@click.stop="markeerGelezen(!r.e.flags.seen, [r.e])">
								<IconEmail v-if="r.e.flags.seen" :size="18" />
								<IconEmailOpen v-else :size="18" />
							</button>
							<button
								type="button"
								class="mp-icoonknop"
								tabindex="-1"
								data-snel="vlag"
								:title="r.e.flags.flagged ? t('Vlag wissen') : t('Vlag zetten')"
								:aria-label="r.e.flags.flagged ? t('Vlag wissen') : t('Vlag zetten')"
								@click.stop="zetVlag(!r.e.flags.flagged, [r.e])">
								<IconFlag v-if="r.e.flags.flagged" :size="18" class="rij__vlag" />
								<IconFlagOutline v-else :size="18" />
							</button>
						</span>
					</div>
				</template>
			</div>
		</div>

		<footer class="lijst__voet" aria-live="polite">
			<span v-if="staat.lijst.bezigMappen > 0" class="lijst__bezig" data-lijst="bezig">{{ n('%n map wordt nog doorzocht…', '%n mappen worden nog doorzocht…', staat.lijst.bezigMappen) }}</span>
			<span v-else-if="staat.lijst.tekstBezig" class="lijst__bezig" data-lijst="tekstbezig">{{ t('Ook in de berichttekst zoeken…') }}</span>
			<span v-else-if="staat.lijst.meer" class="lijst__bezig">{{ t('Meer berichten laden…') }}</span>
			<span v-else-if="!staat.lijst.laden && staat.lijst.items.length">
				<template v-if="staat.lijst.einde || staat.lijst.pauze">{{ n('%n bericht', '%n berichten', staat.lijst.items.length) }}</template>
				<template v-else-if="staat.vk.sorteerOp !== 'datum'">{{ t('{aantal} berichten gesorteerd, scrol voor meer', { aantal: staat.lijst.items.length }) }}</template>
				<template v-else>{{ t('{aantal} berichten geladen, scrol voor meer', { aantal: staat.lijst.items.length }) }}</template>
				<template v-if="staat.lijst.pauze">
					· {{ t('Nog niet alles doorzocht.') }}
					<button
						type="button"
						class="lijst__ookdaar"
						data-zoek="meer"
						@click="laadMeer(true)">{{ t('Meer zoeken') }}</button>
				</template>
				<template v-if="zoekt && (staat.lijst.tekstTreffers || (!staat.smart.remote && staat.smart.bodySearched))">
					· <span data-lijst="intekst">{{ t('Inclusief berichttekst') }}</span>
				</template>
				<template v-if="zoekt && overal && !staat.zoek.ookPrullenbak">
					· {{ t('Niet gezocht in Prullenbak, Ongewenst en Concepten.') }}
					<button
						type="button"
						class="lijst__ookdaar"
						data-zoek="ookprullenbak"
						@click="zoekOok('ookPrullenbak')">{{ t('Ook daar zoeken') }}</button>
				</template>
			</span>
			<span v-if="staat.lijst.bijwerken > 0" class="lijst__bezig" data-lijst="bijwerken"> · {{ t('Mappen worden bijgewerkt…') }}</span>
			<button
				v-if="zoekt && staat.lijst.tekstMeer"
				class="lijst__ookdaar"
				type="button"
				data-zoek="meer-tekst"
				:disabled="staat.lijst.tekstBezig || staat.lijst.bijwerken > 0"
				@click="zoekTekstVerder()">
				{{ t('Meer in berichtteksten zoeken') }}
			</button>
			<span
				v-if="tekstFouten.length"
				class="lijst__mislukt"
				data-lijst="tekstfout"
				:title="tekstFouten.join(', ')">
				{{ n('Berichttekst in {map} niet doorzocht.', 'Berichttekst in %n mappen niet doorzocht.', tekstFouten.length, { map: tekstFouten[0] }) }}
				<button
					type="button"
					class="lijst__ookdaar"
					data-lijst="tekst-opnieuw"
					:disabled="staat.lijst.tekstBezig || staat.lijst.bijwerken > 0"
					@click="zoekTekstVerder(true)">{{ t('Opnieuw') }}</button>
			</span>
			<span
				v-if="mislukteMappen.length"
				class="lijst__mislukt"
				data-lijst="mislukt"
				:title="mislukteMappen.map((x) => x.naam).join(', ')">
				· <template v-if="mislukteMappen.every((x) => x.voorlopig)">{{ t('Mail werkt je postvak bij…') }}</template>
				<template v-else-if="mislukteMappen.every((x) => x.onvolledig)">{{ n('Map {mappen} wordt nog binnengehaald; probeer het zo opnieuw.', '%n mappen worden nog binnengehaald; probeer het zo opnieuw.', mislukteMappen.length, { mappen: mislukteMappen[0].naam }) }}</template>
				<template v-else>{{ n('Map {mappen} kon niet doorzocht worden.', '%n mappen konden niet doorzocht worden.', mislukteMappen.length, { mappen: mislukteMappen[0].naam }) }}</template>
				<button
					v-if="!mislukteMappen.some((x) => x.voorlopig)"
					type="button"
					class="lijst__ookdaar"
					data-lijst="opnieuw"
					@click="probeerMislukteOpnieuw">{{ t('Opnieuw') }}</button>
			</span>
		</footer>
	</section>
</template>

<script>
import { markRaw } from 'vue'
import IconAlert from 'vue-material-design-icons/AlertCircleOutline.vue'
import IconCalendar from 'vue-material-design-icons/CalendarOutline.vue'
import IconCheck from 'vue-material-design-icons/Check.vue'
import IconCheckBold from 'vue-material-design-icons/CheckBold.vue'
import IconLeeg from 'vue-material-design-icons/EmailOpenMultipleOutline.vue'
import IconEmailOpen from 'vue-material-design-icons/EmailOpenOutline.vue'
import IconEmail from 'vue-material-design-icons/EmailOutline.vue'
import IconZoekLeeg from 'vue-material-design-icons/EmailSearchOutline.vue'
import IconFilterOff from 'vue-material-design-icons/FilterOffOutline.vue'
import IconFilter from 'vue-material-design-icons/FilterVariant.vue'
import IconFlag from 'vue-material-design-icons/Flag.vue'
import IconFlagOutline from 'vue-material-design-icons/FlagOutline.vue'
import IconPaperclip from 'vue-material-design-icons/Paperclip.vue'
import IconReply from 'vue-material-design-icons/ReplyOutline.vue'
import IconSort from 'vue-material-design-icons/SortVariant.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import Uitklap from './Uitklap.vue'
import ZoekTekst from './ZoekTekst.vue'
import { labelsVan, markeerGelezen, verwijder, zetVlag } from '../acties.js'
import { openConcept } from '../opstellen.js'
import { datumGroep, korteDatum, opvolgTekst } from '../services/datum.js'
import { opvolgVan } from '../services/opvolg.js'
import { sleep } from '../services/sleep.js'
import { initialen, kleurVan } from '../services/tekst.js'
import { woorden } from '../services/zoek.js'
import {
	accountVan,
	bronMappen,
	laadLijst,
	laadMeer,
	mapNaam,
	mapPad,
	openBericht,
	probeerMislukteOpnieuw,
	rolVan,
	sorteer,
	staat,
	toontTabbladen,
	zetVoorkeur,
	zoekTekstVerder,
	zoektInTekst,
	zoektNu,
	zoektOveral,
} from '../store.js'

const HOOGTES = { smal: { compact: 52, normaal: 82, ruim: 98 }, breed: { compact: 32, normaal: 44, ruim: 56 } }
const KOP = 32

export default {
	name: 'Berichtenlijst',
	components: {
		ZoekTekst,
		IconAlert,
		IconCalendar,
		IconCheck,
		IconCheckBold,
		IconDelete,
		IconEmail,
		IconEmailOpen,
		IconFilter,
		IconFilterOff,
		IconFlag,
		IconFlagOutline,
		IconPaperclip,
		IconReply,
		IconSort,
		Uitklap,
	},

	data() {
		return {
			staat,
			IconLeeg: markRaw(IconLeeg),
			IconZoekLeeg: markRaw(IconZoekLeeg),
			scrollTop: 0,
			hoogte: 600,
			breed: false,
			vinkModus: false,
		}
	},

	computed: {
		toontTabbladen,
		zoekt: zoektNu,
		termen() {
			const { tekst, van, aan, onderwerp } = staat.zoek
			return [...staat.smart.terms, ...woorden(tekst), van, aan, onderwerp].filter(Boolean)
		},

		overal: zoektOveral,
		/** Bij zoeken in meer mappen: per rij de map tonen (ZO1, GE5). */
		toonMap() {
			return this.zoekt && bronMappen().length > 1
		},

		/** Naam van de map of de Postvakken IN waarin gezocht wordt als het niet overal is. */
		hierNaam() {
			const w = staat.weergave
			return w.soort === 'map' ? mapNaam(staat.mappen[w.mapId]) : this.t('Postvak IN')
		},

		filterNamen() {
			const namen = this.filters.filter((f) => staat.snel[f.id]).map((f) => f.naam)
			const label = staat.snel.label && staat.labels.find((l) => l.imapLabel === staat.snel.label)
			if (label) {
				namen.push(this.t('Categorie {naam}', { naam: label.displayName }))
			}
			return namen.join(', ')
		},

		mislukteMappen() {
			return staat.lijst.mislukt.map((x) => ({ ...x, naam: mapPad(staat.mappen[x.mapId]) || '?' }))
		},

		tekstFouten() {
			return staat.lijst.tekstFouten.map((id) => mapPad(staat.mappen[id]) || '?')
		},

		tabs() {
			return [{ id: 'prioriteit', naam: this.t('Prioriteit') }, { id: 'overige', naam: this.t('Overige') }]
		},

		filters() {
			return [
				{ id: 'ongelezen', naam: this.t('Ongelezen') },
				{ id: 'vlag', naam: this.t('Met vlag') },
				{ id: 'bijlage', naam: this.t('Met bijlage') },
				{ id: 'aanMij', naam: this.t('Aan mij gericht') },
			]
		},

		categorieen() {
			return staat.labels.filter((l) => l.imapLabel !== '$label1')
		},

		filterAantal() {
			return Object.values(staat.snel).filter(Boolean).length
		},

		sorteringen() {
			return [
				{ id: 'nieuw', naam: this.t('Datum (nieuwste eerst)') },
				{ id: 'oud', naam: this.t('Datum (oudste eerst)') },
				{ id: 'afzender', naam: this.t('Afzender (A–Z)') },
				{ id: 'onderwerp', naam: this.t('Onderwerp (A–Z)') },
			]
		},

		sorteerId() {
			if (staat.sorteerDoel) {
				return staat.sorteerDoel
			}
			return staat.vk.sorteerOp !== 'datum' ? staat.vk.sorteerOp : (staat.sortering === 'oldest' ? 'oud' : 'nieuw')
		},

		sorteerNaam() {
			return { nieuw: this.t('Nieuwste eerst'), oud: this.t('Oudste eerst'), afzender: this.t('Op afzender'), onderwerp: this.t('Op onderwerp') }[this.sorteerId]
		},

		titel() {
			const w = staat.weergave
			if (this.zoekt) {
				return this.overal ? this.t('Zoekresultaten in alle mappen') : this.t('Zoekresultaten in {map}', { map: this.hierNaam })
			}
			if (w.soort === 'gecombineerd') {
				return this.t('Alle postvakken')
			}
			if (w.soort === 'opvolgen') {
				return this.t('Opvolgen')
			}
			return mapNaam(staat.mappen[w.mapId])
		},

		leegTitel() {
			if (this.zoekt && (this.tekstFouten.length || this.mislukteMappen.length || staat.lijst.tekstMeer || !staat.lijst.einde)) {
				return this.t('Zoekopdracht nog niet volledig')
			}
			if (this.zoekt) {
				return this.t('Niets gevonden')
			}
			if (this.filterAantal) {
				return this.t('Geen berichten met dit filter')
			}
			if (staat.weergave.soort === 'opvolgen') {
				return this.t('Niets om op te volgen')
			}
			return this.toontTabbladen && staat.tabblad === 'prioriteit' ? this.t('Geen berichten met prioriteit') : this.t('Deze map is leeg')
		},

		zoektInTekstNu() {
			const w = staat.weergave
			return zoektInTekst(w.soort === 'map' ? w.mapId : undefined)
		},

		leegTekst() {
			if (this.zoekt && (this.tekstFouten.length || this.mislukteMappen.length)) {
				return this.t('Probeer onderaan de lijst de ontbrekende mappen opnieuw.')
			}
			if (this.zoekt) {
				return this.overal ? this.t('Probeer een ander woord of minder filters.') : this.t('Probeer een ander woord, minder filters of zoek in alle mappen.')
			}
			if (this.filterAantal) {
				return this.t('Wis het filter om alle berichten weer te zien.')
			}
			if (staat.weergave.soort === 'opvolgen') {
				return this.t('Zet een vlag op een bericht (Markeren → Opvolgen); het verschijnt dan hier.')
			}
			return this.toontTabbladen ? this.t('Kijk ook op het andere tabblad.') : this.t('Hier staan nog geen berichten.')
		},

		rijHoogte() {
			return HOOGTES[this.breed ? 'breed' : 'smal'][staat.vk.dichtheid] || 68
		},

		rijen() {
			const uit = []
			let y = 0
			let vorige = null
			const nu = new Date(staat.nuTik)
			const groepeer = !(this.zoekt && staat.smart.terms.length && staat.smart.sort === 'relevance') && staat.vk.groeperen && staat.vk.sorteerOp === 'datum' && staat.weergave.soort !== 'opvolgen'
			for (const e of staat.lijst.items) {
				if (groepeer) {
					const g = datumGroep(e.dateInt * 1000, nu)
					if (g.sleutel !== vorige) {
						uit.push({ soort: 'kop', sleutel: 'kop-' + g.sleutel, titel: g.titel, y, h: KOP })
						y += KOP
						vorige = g.sleutel
					}
				}
				uit.push({ soort: 'bericht', sleutel: e.databaseId, e, y, h: this.rijHoogte })
				y += this.rijHoogte
			}
			return uit
		},

		totaal() {
			const l = this.rijen[this.rijen.length - 1]
			return l ? l.y + l.h : 0
		},

		zichtbaar() {
			const rijen = this.rijen
			const boven = this.scrollTop - 400
			const onder = this.scrollTop + this.hoogte + 400
			// Binair zoeken naar de eerste rij in beeld
			let a = 0
			let b = rijen.length - 1
			while (a < b) {
				const m = (a + b) >> 1
				if (rijen[m].y + rijen[m].h < boven) {
					a = m + 1
				} else {
					b = m
				}
			}
			const uit = []
			for (let i = a; i < rijen.length && rijen[i].y < onder; i++) {
				uit.push(rijen[i])
			}
			return uit
		},
	},

	watch: {
		'staat.lijst.sleutel': function() {
			this.naarBoven()
		},

		'staat.weergave': function() {
			this.naarBoven()
		},

		zichtbaar(nieuw) {
			const laatste = nieuw[nieuw.length - 1]
			if (laatste && this.rijen.length - this.rijen.indexOf(laatste) < 20) {
				laadMeer()
			}
		},
	},

	mounted() {
		this.meter = new ResizeObserver(() => this.meet())
		this.meter.observe(this.$el)
		this.meet()
	},

	beforeUnmount() {
		this.meter?.disconnect()
	},

	methods: {
		laadLijst,
		sorteer,
		laadMeer,
		probeerMislukteOpnieuw,
		zoekTekstVerder,
		verwijder,
		markeerGelezen,
		zetVlag,
		labelsVan,
		zetVoorkeur,
		/**
		 * @param {object} e bericht
		 * @param {boolean} [volledig] met bovenliggende mappen (voor de tooltip)
		 * @return {string} map (en bij meer accounts het account) waarin het bericht staat
		 */
		mapLabel(e, volledig = false) {
			const map = staat.mappen[e.mailboxId]
			const naam = volledig ? mapPad(map) : mapNaam(map)
			return staat.accounts.length > 1 ? `${naam} · ${accountVan(e.mailboxId)?.name || ''}` : naam
		},

		/**
		 * Zoek ruimer: ook in de berichttekst, in alle mappen of ook in Prullenbak enz. (UX-07, Z8)
		 *
		 * @param {string} soort naam van het aanvullende zoekfilter
		 */
		zoekOok(soort) {
			if (soort === 'overal') {
				staat.smart.scope = 'default'
			}
			if (soort === 'inTekst') {
				staat.zoek.inTekst = true
			} else {
				staat.zoek[soort] = true
			}
			staat.selectie.clear()
			laadLijst()
		},

		meet() {
			this.hoogte = this.$refs.rol?.clientHeight || 600
			this.breed = this.$el.clientWidth >= 620
		},

		bijScroll(e) {
			this.scrollTop = e.target.scrollTop
		},

		naarBoven() {
			if (this.$refs.rol) {
				this.$refs.rol.scrollTop = 0
			}
			this.scrollTop = 0
		},

		kleurVan,
		initialen,
		persoon(e) {
			const rol = rolVan(staat.mappen[e.mailboxId] || {})
			return ['sent', 'drafts'].includes(rol) ? e.to?.[0] : e.from?.[0]
		},

		wie(e) {
			const rol = rolVan(staat.mappen[e.mailboxId] || {})
			if (rol === 'sent' || rol === 'drafts') {
				const aan = (e.to || []).map((a) => a.label || a.email).join(', ')
				return aan ? this.t('Aan: {namen}', { namen: aan }) : this.t('(geen ontvanger)')
			}
			return e.from?.[0]?.label || e.from?.[0]?.email || this.t('(onbekende afzender)')
		},

		datum(e) {
			return korteDatum(e.dateInt * 1000, new Date(staat.nuTik))
		},

		opvolg(e) {
			const o = opvolgVan(staat.vk, e)
			return o && e.flags.flagged ? opvolgTekst(o.dag, new Date(staat.nuTik)) : null
		},

		ariaStatus(e) {
			return [
				e.flags.seen ? '' : this.t('Ongelezen'),
				this.toonMap ? this.t('in map {map}', { map: this.mapLabel(e) }) : '',
				e.flags.hasAttachments ? this.t('Heeft een bijlage') : '',
				e.flags.flagged ? this.t('Met vlag') : '',
			].filter(Boolean).join(', ') || null
		},

		kiesTab(id) {
			staat.tabblad = id
			staat.nieuwInTab[id] = 0
			staat.selectie.clear()
			laadLijst()
		},

		wisselFilter(id) {
			staat.snel[id] = !staat.snel[id]
			laadLijst()
		},

		wisselLabel(imapLabel) {
			staat.snel.label = staat.snel.label === imapLabel ? '' : imapLabel
			laadLijst()
		},

		wisFilters() {
			Object.keys(staat.snel).forEach((k) => {
				staat.snel[k] = k === 'label' ? '' : false
			})
			laadLijst()
		},

		wisselGesprekken() {
			zetVoorkeur('gesprekken', !staat.vk.gesprekken)
			laadLijst()
		},

		// ---------- Selecteren en openen ----------

		index(id) {
			return staat.lijst.items.findIndex((e) => e.databaseId === id)
		},

		gaNaar(e, inLeesvenster = false) {
			if (e && this.index(e.databaseId) !== -1) {
				this.kiesAlleen(e, !inLeesvenster)
				if (inLeesvenster) {
					this.open(e, true)
				}
				this.inBeeld(e.databaseId)
				if (!inLeesvenster) {
					this.$refs.rol?.focus({ preventScroll: true })
				}
			}
		},

		kiesAlleen(e, open = true) {
			staat.selectie.clear()
			staat.selectie.add(e.databaseId)
			staat.actiefId = e.databaseId
			staat.ankerId = e.databaseId
			this.vinkModus = false
			if (open) {
				this.open(e)
			}
		},

		open(e, volledig = false) {
			if (rolVan(staat.mappen[e.mailboxId] || {}) === 'drafts') {
				if (volledig || staat.smal) {
					openConcept(e)
				} else {
					openBericht(e)
				}
				return
			}
			if (staat.vk.leesvenster === 'uit' && !volledig && !staat.smal) {
				return
			}
			openBericht(e)
			if (staat.smal || staat.vk.leesvenster === 'uit') {
				staat.paneel = 'lezen'
			}
		},

		wisselSelectie(e) {
			if (staat.selectie.has(e.databaseId)) {
				staat.selectie.delete(e.databaseId)
			} else {
				staat.selectie.add(e.databaseId)
			}
			this.vinkModus = true
			staat.actiefId = e.databaseId
			staat.ankerId = e.databaseId
		},

		kiesBereik(e) {
			const a = this.index(staat.ankerId ?? e.databaseId)
			const b = this.index(e.databaseId)
			if (a < 0 || b < 0) {
				return this.kiesAlleen(e)
			}
			staat.selectie.clear()
			for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
				staat.selectie.add(staat.lijst.items[i].databaseId)
			}
			staat.actiefId = e.databaseId
		},

		klik(ev, e) {
			this.$refs.rol.focus({ preventScroll: true })
			if (ev.shiftKey) {
				ev.preventDefault()
				this.kiesBereik(e)
			} else if (ev.ctrlKey || ev.metaKey) {
				this.wisselSelectie(e)
			} else {
				this.kiesAlleen(e)
			}
		},

		dubbelklik(e) {
			this.open(e, true)
		},

		toets(ev) {
			const items = staat.lijst.items
			if (!items.length || ev.altKey) {
				return
			}
			const i = this.index(staat.actiefId)
			const ga = (j, bereik) => {
				ev.preventDefault()
				const doel = items[Math.max(0, Math.min(items.length - 1, j))]
				if (bereik) {
					this.kiesBereik(doel)
				} else {
					this.kiesAlleen(doel, false)
					clearTimeout(this.openTimer)
					this.openTimer = setTimeout(() => this.open(doel), 180)
				}
				this.inBeeld(doel.databaseId)
			}
			const perPagina = Math.max(1, Math.floor(this.hoogte / this.rijHoogte) - 1)
			if (ev.key === 'ArrowDown') {
				ga(i + 1, ev.shiftKey)
			} else if (ev.key === 'ArrowUp') {
				ga(i < 0 ? 0 : i - 1, ev.shiftKey)
			} else if (ev.key === 'PageDown') {
				ga(i + perPagina, ev.shiftKey)
			} else if (ev.key === 'PageUp') {
				ga(i - perPagina, ev.shiftKey)
			} else if (ev.key === 'Home') {
				ga(0, ev.shiftKey)
			} else if (ev.key === 'End') {
				ga(items.length - 1, ev.shiftKey)
			} else if (ev.key === 'Enter' && i >= 0) {
				ev.preventDefault()
				this.open(items[i], true)
			} else if (ev.key === ' ' && i >= 0) {
				ev.preventDefault()
				this.wisselSelectie(items[i])
			} else if (ev.key.toLowerCase() === 'a' && (ev.ctrlKey || ev.metaKey)) {
				ev.preventDefault()
				items.forEach((e) => staat.selectie.add(e.databaseId))
				this.vinkModus = true
			} else if (ev.key === 'Escape' && staat.selectie.size > 1) {
				staat.selectie.clear()
			}
		},

		inBeeld(id) {
			const r = this.rijen.find((x) => x.soort === 'bericht' && x.e.databaseId === id)
			const rol = this.$refs.rol
			if (!r || !rol) {
				return
			}
			if (r.y < rol.scrollTop + KOP) {
				rol.scrollTop = Math.max(0, r.y - KOP)
			} else if (r.y + r.h > rol.scrollTop + rol.clientHeight) {
				rol.scrollTop = r.y + r.h - rol.clientHeight
			}
		},

		// ---------- Slepen naar een map ----------

		sleepStart(ev, e) {
			if (!staat.selectie.has(e.databaseId)) {
				this.kiesAlleen(e, false)
			}
			sleep.rijen = staat.lijst.items.filter((x) => staat.selectie.has(x.databaseId))
			ev.dataTransfer.effectAllowed = 'move'
			ev.dataTransfer.setData('text/plain', sleep.rijen.map((x) => x.subject).join('\n'))
			const beeld = document.createElement('div')
			beeld.className = 'mp-sleepbeeld'
			beeld.textContent = this.n('%n bericht', '%n berichten', sleep.rijen.length)
			document.body.appendChild(beeld)
			ev.dataTransfer.setDragImage(beeld, 10, 10)
			setTimeout(() => beeld.remove(), 0)
		},

		sleepEinde() {
			setTimeout(() => {
				sleep.rijen = []
			}, 50)
		},
	},
}
</script>

<style scoped>
.lijst {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-width: 0;
	min-height: 0;
	background: var(--color-main-background);
}

.lijst__kop {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 4px 10px 0 14px;
	min-height: 52px;
	border-bottom: 1px solid var(--mp-lijn);
}

.lijst__titel {
	margin: 0;
	font-size: 16px;
	font-weight: 700;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.lijst__tabs {
	display: flex;
	gap: 4px;
	align-self: flex-end;
}

.lijst__tab {
	border: 0;
	border-bottom: 3px solid transparent;
	border-radius: 0;
	background: transparent;
	color: var(--mp-neven);
	font: inherit;
	font-size: 15px;
	font-weight: 600;
	margin: 0;
	padding: 8px 9px 10px;
	min-height: 40px;
	cursor: pointer;
}

.lijst__tabteller {
	display: inline-block;
	min-width: 18px;
	margin-inline-start: 6px;
	padding: 0 5px;
	border-radius: 9px;
	background: var(--color-primary-element);
	color: var(--color-primary-element-text);
	font-size: 11px;
	font-weight: 600;
	line-height: 18px;
	text-align: center;
}

.lijst__tab:hover {
	color: var(--color-main-text);
}

.lijst__tab--actief {
	color: var(--mp-accent);
	font-weight: 700;
	border-bottom-color: var(--color-primary-element);
}

.lijst__tab:focus-visible {
	outline: 2px solid var(--color-primary-element);
	outline-offset: -2px;
}

.lijst__knoppen {
	display: flex;
	gap: 2px;
	flex: none;
}

.lijst--smal .lijst__knoptekst {
	display: none;
}

.lijst__leeg-icoon {
	width: 18px;
	flex: none;
}

.lijst__selectie {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 4px 12px;
	background: var(--color-primary-element-light);
	font-size: 13px;
}

.lijst__rol {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	position: relative;
	outline: none;
}

.lijst__rol:focus-visible {
	box-shadow: inset 0 0 0 2px var(--color-primary-element);
}

.lijst__ruimte {
	position: relative;
}

.lijst__groep {
	position: absolute;
	inset-inline: 0;
	top: 0;
	display: flex;
	align-items: center;
	padding: 0 16px;
	font-size: 12px;
	font-weight: 600;
	color: var(--mp-neven);
	background: var(--mp-zij);
	border-bottom: 1px solid var(--mp-lijn);
}

.lijst__voet {
	min-height: 30px;
	max-height: 32%;
	overflow-y: auto;
	padding: 6px 14px;
	font-size: 12px;
	color: var(--mp-neven);
	border-top: 1px solid var(--mp-lijn);
	line-height: 1.55;
}

.lijst__leeg {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 4px;
	height: 100%;
	overflow-y: auto;
	justify-content: safe center;
	padding: 24px;
	text-align: center;
	color: var(--color-text-maxcontrast);
}

.lijst__leeg p {
	margin: 0;
	max-width: 320px;
}

.lijst__leeg strong {
	color: var(--color-main-text);
	font-size: 16px;
}

.lijst__leeg .mp-knop {
	margin-top: 12px;
}

.lijst__bezet {
	margin: 12px 16px 0;
	color: var(--color-text-maxcontrast);
	font-size: 0.9em;
}

.lijst__balk {
	position: sticky;
	top: 0;
	z-index: 2;
	height: 2px;
	margin-bottom: -2px;
	background: linear-gradient(90deg, transparent, var(--color-primary-element), transparent);
	background-size: 50% 100%;
	background-repeat: no-repeat;
	animation: lijst-balk 1s linear infinite;
}

@keyframes lijst-balk {
	from { background-position: -50% 0; }
	to { background-position: 150% 0; }
}

@media (prefers-reduced-motion: reduce) {
	.lijst__balk { animation: none; background-size: 100% 100%; }
}

.lijst__bereik {
	display: flex;
	flex-wrap: wrap;
	gap: 2px 12px;
	padding: 4px 12px;
	background: var(--color-background-hover);
	border-bottom: 1px solid var(--color-border);
	font-size: 13px;
}

.lijst__mislukt {
	display: block;
	color: var(--mp-inkt);
	font-weight: 600;
}

.rij__map {
	max-width: 110px;
	padding: 0 6px;
	border-radius: 8px;
	background: var(--mp-grond);
	color: var(--mp-accent);
	font-size: 11px;
	line-height: 16px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.lijst__ookdaar {
	min-height: 0;
	margin: 0;
	padding: 0 4px;
	border: 0;
	background: transparent;
	color: var(--color-primary-element);
	text-decoration: underline;
	cursor: pointer;
}

.lijst__skelet {
	display: grid;
	gap: 6px;
	padding: 12px;
	border-bottom: 1px solid var(--color-border);
}

.lijst__skelet span {
	height: 10px;
	border-radius: 5px;
	background: var(--color-background-dark);
	animation: mp-puls 1.2s ease-in-out infinite;
}

.lijst__skelet span:nth-child(1) { width: 40%; }
.lijst__skelet span:nth-child(2) { width: 75%; }
.lijst__skelet span:nth-child(3) { width: 60%; }

/* ---------- Rij ---------- */
.rij {
	position: absolute;
	inset-inline: 0;
	top: 0;
	display: grid;
	align-items: center;
	column-gap: 10px;
	padding: 0 14px 0 12px;
	border-bottom: 1px solid var(--mp-lijn);
	cursor: pointer;
	user-select: none;
	color: var(--mp-inkt);
	box-sizing: border-box;
	overflow: hidden;
}

.rij:hover {
	background: var(--mp-zij);
}

.rij--gekozen,
.rij--gekozen:hover {
	background: var(--mp-keuze);
}

.rij--open {
	box-shadow: inset 3px 0 0 var(--color-primary-element);
}

.lijst__rol:focus-visible .rij--actief {
	outline: 2px solid var(--color-primary-element);
	outline-offset: -2px;
}

.rij__vink {
	grid-area: vink;
	width: 26px;
	height: 26px;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	cursor: pointer;
}

.rij__vakje {
	width: 18px;
	height: 18px;
	border: 2px solid var(--color-text-maxcontrast);
	border-radius: 4px;
	display: none;
	align-items: center;
	justify-content: center;
	color: transparent;
	background: var(--color-main-background);
}

.rij__vakje--aan {
	display: flex;
	background: var(--color-primary-element);
	border-color: var(--color-primary-element);
	color: var(--color-primary-element-text);
}

.rij:hover .rij__vakje {
	display: flex;
}

.rij__stip {
	width: 10px;
	height: 10px;
	border-radius: 50%;
	background: transparent;
}

.rij--ongelezen .rij__stip {
	background: var(--color-primary-element);
}

.rij:hover .rij__stip,
.rij__vakje--aan ~ .rij__stip,
.rij__vakje--aan ~ .rij__avatar {
	display: none;
}

.rij__avatar {
	flex: none;
	display: grid;
	place-items: center;
	width: 36px;
	height: 36px;
	border-radius: 50%;
	background: color-mix(in srgb, var(--persoon) 17%, var(--mp-papier));
	color: color-mix(in srgb, var(--persoon) 50%, var(--mp-inkt));
	font-size: 12px;
	font-weight: 700;
}

.lijst--smal:not(.lijst--compact) .rij__vink {
	width: 38px;
	height: 40px;
	align-self: start;
}

.lijst--smal:not(.lijst--compact) .rij__stip {
	position: absolute;
	top: 2px;
	inset-inline-start: 0;
	width: 9px;
	height: 9px;
}

.lijst--smal:not(.lijst--compact) .rij--ongelezen .rij__stip {
	box-shadow: 0 0 0 2px var(--mp-papier);
}

@media (hover: hover) {
	.rij:hover .rij__avatar { display: none; }
}

.rij__van {
	grid-area: van;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-weight: 600;
}

.rij__onderwerp {
	grid-area: onderwerp;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	min-width: 0;
}

.rij__voorbeeld {
	color: var(--mp-neven);
	font-weight: normal;
}

.rij__voorbeeld--regel {
	grid-area: voorbeeld;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 13px;
}

.rij__tekens {
	grid-area: tekens;
	display: flex;
	align-items: center;
	gap: 4px;
	color: var(--color-text-maxcontrast);
	justify-self: end;
}

.rij__vlag {
	color: var(--mp-rood);
}

.rij__label {
	display: inline-block;
	min-width: 10px;
	height: 10px;
	border-radius: 5px;
	font-size: 11px;
	line-height: 16px;
	color: #fff;
	text-shadow: 0 0 2px rgba(0, 0, 0, .6);
}

.lijst--breed .rij__label {
	height: 16px;
	padding: 0 6px;
	border-radius: 8px;
	max-width: 90px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.rij__opvolg {
	font-size: 11px;
	font-weight: 600;
	padding: 0 6px;
	border-radius: 8px;
	line-height: 16px;
	background: var(--color-background-dark);
	color: var(--color-main-text);
	white-space: nowrap;
}

.rij__opvolg--telaat {
	background: var(--mp-rood);
	color: #fff;
}

.rij__datum {
	grid-area: datum;
	font-size: 12px;
	color: var(--mp-neven);
	white-space: nowrap;
	justify-self: end;
}

.rij--ongelezen .rij__van,
.rij--ongelezen .rij__titel {
	font-weight: 700;
}

.rij--ongelezen .rij__datum {
	color: var(--color-primary-element);
	font-weight: 700;
}

.lijst__kleur {
	flex: none;
	width: 12px;
	height: 12px;
	border-radius: 50%;
}

.rij__snel {
	position: absolute;
	inset-inline-end: 6px;
	top: 3px;
	display: none;
	gap: 0;
	background: var(--mp-zij);
	border-radius: var(--border-radius, 6px);
}

.rij--gekozen .rij__snel {
	background: var(--mp-keuze);
}

.rij:hover .rij__snel {
	display: flex;
}

.rij:hover .rij__datum {
	visibility: hidden;
}

/* Smalle lijst: twee of drie regels */
.lijst--smal .rij {
	grid-template-columns: 38px minmax(0, 1fr) auto;
	grid-template-areas:
		"vink van datum"
		"vink onderwerp tekens"
		"vink voorbeeld voorbeeld";
	align-content: center;
	row-gap: 2px;
}

.lijst--smal.lijst--compact .rij {
	grid-template-columns: 26px minmax(0, 1fr) auto;
	grid-template-areas:
		"vink van datum"
		"vink onderwerp tekens";
}

.lijst--smal.lijst--compact .rij__voorbeeld--regel {
	display: none;
}

.lijst--smal .rij__van {
	font-size: 15px;
}

.lijst--smal .rij__onderwerp {
	font-size: 14px;
}

.lijst--smal .rij--ongelezen .rij__titel {
	color: var(--mp-accent);
}

.lijst--smal.lijst--ruim .rij {
	row-gap: 4px;
}

/* Brede lijst (leesvenster onder of uit): één regel met kolommen */
.lijst--breed .rij {
	grid-template-columns: 26px minmax(120px, 220px) minmax(0, 1fr) auto 84px;
	grid-template-areas: "vink van onderwerp tekens datum";
}

.lijst--breed .rij__snel {
	top: 50%;
	transform: translateY(-50%);
}

@media (hover: none) {
	.rij:hover .rij__snel { display: none; }
	.rij:hover .rij__datum { visibility: visible; }
	.rij:hover .rij__vakje { display: none; }
	.rij:hover .rij__vakje:not(.rij__vakje--aan) ~ .rij__stip { display: block; }
	.rij:hover .rij__vakje--aan { display: flex; }
}
</style>
