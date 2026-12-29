<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Zoekbalk bovenaan, met filterchips (van, aan, onderwerp, bijlage, datum, map of alle mappen). -->
<template>
	<div ref="wortel" class="zoek" role="search">
		<div class="zoek__balk" :class="{ 'zoek__balk--actief': actief }">
			<IconMagnify :size="20" class="zoek__icoon" />
			<input
				ref="invoer"
				v-model="tekst"
				type="text"
				class="zoek__invoer"
				:placeholder="chips.length ? t('Voeg zoekwoorden toe') : plaatshouder"
				:aria-label="t('Zoeken in berichten')"
				:role="lokaal ? 'combobox' : undefined"
				:aria-expanded="lokaal ? String(toonAdressen) : undefined"
				:aria-controls="toonAdressen ? 'zoek-adressen' : undefined"
				:aria-autocomplete="lokaal ? 'list' : undefined"
				:aria-activedescendant="toonAdressen && keuze >= 0 ? 'zoek-adres-' + keuze : undefined"
				autocomplete="off"
				enterkeyhint="search"
				spellcheck="false"
				data-zoek="invoer"
				@input="straks"
				@blur="sluitAdressen"
				@keydown="zoekToets">
			<kbd v-if="!staat.smal && !actief" class="zoek__toets" aria-hidden="true">F3</kbd>
			<button
				v-if="veldOpdracht && !open"
				type="button"
				class="mp-tekstknop zoek__voer"
				data-zoek="uitvoeren"
				@click="nu()">
				{{ t('Zoeken') }} ↵
			</button>
			<button
				v-if="actief"
				type="button"
				class="mp-icoonknop"
				:title="t('Zoekopdracht wissen (Esc)')"
				:aria-label="t('Zoekopdracht wissen')"
				data-zoek="wis"
				@click="wisAlles">
				<IconClose :size="18" />
			</button>
			<button
				type="button"
				class="mp-tekstknop zoek__filterknop"
				:aria-label="t('Filters')"
				:class="{ 'mp-tekstknop--aan': open }"
				:aria-expanded="String(open)"
				aria-controls="zoek-paneel"
				data-zoek="filters"
				@click="open ? sluitPaneel() : openPaneel()">
				<IconTune :size="18" />
				<span>{{ t('Filters') }}</span>
			</button>
			<ul
				v-if="toonAdressen"
				id="zoek-adressen"
				class="zoek__adressen"
				role="listbox"
				:aria-label="t('Voorgestelde adressen')">
				<li
					v-for="(adres, i) in adressen"
					:id="'zoek-adres-' + i"
					:key="adres"
					role="option"
					:aria-selected="String(keuze === i)"
					@mousedown.prevent
					@click="kiesAdres(adres)">
					{{ adres }}
				</li>
			</ul>
		</div>
		<div v-if="chips.length || (lokaal && actief)" class="zoek__chips">
			<template v-if="lokaal && actief">
				<select
					:value="zoekBereik"
					:aria-label="t('Zoeken in')"
					data-zoek="scope"
					@change="wijzig('scope', $event.target.value)">
					<option value="all">
						{{ t('Alle accounts') }}
					</option>
					<option value="account" :disabled="staat.weergave.soort !== 'map'">
						{{ t('Dit account') }}
					</option>
					<option value="folder">
						{{ dezeMapTekst }}
					</option>
				</select>
				<select
					:value="staat.smart.sort"
					:aria-label="t('Sorteren op')"
					data-zoek="sort"
					@change="wijzig('sort', $event.target.value)">
					<option value="relevance">
						{{ t('Relevantie') }}
					</option>
					<option value="date">
						{{ t('Datum') }}
					</option>
				</select>
			</template>
			<span
				v-for="c in chips"
				:key="c.sleutel"
				class="zoek__chip"
				:data-chip="c.sleutel"
				:title="c.tekst">
				<span>{{ c.tekst }}</span>
				<button type="button" :aria-label="c.wisLabel || t('Filter {naam} weghalen', { naam: c.tekst })" @click="c.deel ? wisDeel(c.deel) : wis(c.sleutel)">
					<IconClose :size="14" />
				</button>
			</span>
		</div>
		<div v-if="lokaal && actief && staat.smart.partial && tekst === z.tekst" class="zoek__gedeeltelijk">
			<span role="status">{{ t('Sommige berichten ontbreken mogelijk.') }}</span>
			<button
				type="button"
				class="mp-tekstknop"
				data-zoek="remote"
				@click="wijzig('remote', true)">
				{{ t('Op de mailserver zoeken') }}
			</button>
		</div>
		<!-- ZO9: de velden werken op een kopie; pas "Zoeken" zet ze in de zoekopdracht -->
		<form
			v-if="open"
			id="zoek-paneel"
			class="zoek__paneel"
			@submit.prevent="pasToe"
			@keydown.esc.prevent.stop="sluitPaneel">
			<div class="zoek__breed zoek__snel">
				<strong>{{ t('Periode') }}</strong>
				<button
					v-for="periode in periodes"
					:key="periode.dagen"
					type="button"
					class="mp-tekstknop"
					:data-periode="periode.dagen"
					@click="kiesPeriode(periode.dagen)">
					{{ periode.naam }}
				</button>
			</div>
			<label class="mp-veld">
				<span>{{ t('Van') }}</span>
				<input
					v-model="concept.van"
					type="text"
					:placeholder="t('naam of adres')"
					data-zoek="van">
			</label>
			<label class="mp-veld">
				<span>{{ t('Aan') }}</span>
				<input
					v-model="concept.aan"
					type="text"
					:placeholder="t('naam of adres')"
					data-zoek="aan">
			</label>
			<label class="mp-veld zoek__breed">
				<span>{{ t('Onderwerp') }}</span>
				<input v-model="concept.onderwerp" type="text" data-zoek="onderwerp">
			</label>
			<label class="mp-veld">
				<span>{{ t('Vanaf datum') }}</span>
				<input
					v-model="concept.vanaf"
					type="date"
					:max="concept.tot || null"
					data-zoek="vanaf">
			</label>
			<label class="mp-veld">
				<span>{{ t('Tot en met datum') }}</span>
				<input
					v-model="concept.tot"
					type="date"
					:min="concept.vanaf || null"
					data-zoek="tot">
			</label>
			<label class="zoek__vink">
				<input v-model="concept.bijlage" type="checkbox" data-zoek="bijlage">
				<span>{{ t('Alleen met bijlage') }}</span>
			</label>
			<fieldset class="zoek__waar zoek__breed">
				<legend>{{ t('Zoeken in') }}</legend>
				<label><input
					v-model="conceptBereik"
					type="radio"
					name="zoekbereik"
					value="map"
					data-zoek="dezemap"> {{ dezeMapTekst }}</label>
				<label><input
					v-model="conceptBereik"
					type="radio"
					name="zoekbereik"
					value="overal"
					data-zoek="overal"> {{ alleMappenTekst }}</label>
			</fieldset>
			<label class="zoek__vink zoek__breed">
				<input v-model="conceptTekst" type="checkbox" data-zoek="intekst">
				<span>{{ t('Ook in de berichttekst zoeken') }}</span>
			</label>
			<p class="zoek__breed zoek__tip">
				{{ t('Je kunt filters ook direct typen en op Enter drukken.') }}
				<code>{{ t('van:piet onderwerp:"nieuw ontwerp" heeft:bijlage') }}</code>
			</p>
			<p v-if="datumFout" class="zoek__fout" role="alert">
				{{ t('De begindatum ligt na de einddatum.') }}
			</p>
			<div class="zoek__knoppen">
				<button type="button" class="mp-knop" @click="wisAlles(); open = false">
					{{ t('Wissen') }}
				</button>
				<button
					type="submit"
					class="mp-knop mp-knop--primair"
					data-zoek="zoek"
					:disabled="datumFout">
					{{ t('Zoeken') }}
				</button>
			</div>
		</form>
	</div>
</template>

<script>
import IconClose from 'vue-material-design-icons/Close.vue'
import IconMagnify from 'vue-material-design-icons/Magnify.vue'
import IconTune from 'vue-material-design-icons/TuneVariant.vue'
import { isoDag } from '../services/datum.js'
import { leesZoekregel, zoektIets } from '../services/zoek.js'
import {
	APPS,
	herstelNaZoeken,
	laadLijst,
	lijstIsZoekresultaat,
	mapNaam,
	sluitBericht,
	staat,
	startZoeken,
	wisZoek,
	zelfdeZoekopdracht,
	zetVoorkeur,
	zoekDirect,
	zoekInvoer,
	zoektInTekst,
	zoektOveral,
} from '../store.js'

const VELDEN = ['van', 'aan', 'onderwerp', 'vanaf', 'tot', 'bijlage']

export default {
	name: 'Zoekbalk',
	components: { IconClose, IconMagnify, IconTune },
	data() {
		// De getypte tekst staat hier en gaat pas bij het zoeken naar staat.zoek, zodat titel, tabbladen en
		// chips niet al veranderen voordat er gezocht is
		return { slim: APPS.localSearch === true, aanvullen: false, keuze: -1, staat, z: staat.zoek, tekst: staat.zoek.tekst, open: false, concept: {}, conceptBereik: '', conceptTekst: false }
	},

	computed: {
		actief() {
			return zoektIets(this.z) || Boolean(this.tekst.trim())
		},

		lokaal() {
			return this.slim && !staat.smart.remote
		},

		zoekBereik() {
			if (staat.smart.scope !== 'default') {
				return staat.smart.scope
			}
			return !zoektOveral() ? 'folder' : staat.weergave.soort === 'map' ? 'account' : 'all'
		},

		fragment() {
			// Only complete the last, unquoted address. Leave all operators and spacing intact.
			if (this.tekst.split('"').length % 2 === 0) {
				return undefined
			}
			return this.tekst.match(/(?:^|\s)(?:(?:from|van|to|aan|cc|bcc):([^"\s:]*)|([^"\s:]+@[^"\s:]*))$/i)?.slice(1).find((v) => v !== undefined)
		},

		adressen() {
			if (!this.lokaal || this.tekst !== this.z.tekst || this.fragment === undefined) {
				return []
			}
			const deel = this.fragment.toLowerCase()
			return staat.smart.suggestions.filter((adres) => adres.toLowerCase().includes(deel) && adres.toLowerCase() !== deel).slice(0, 5)
		},

		toonAdressen() {
			return this.aanvullen && this.adressen.length > 0 && !this.open
		},

		veldOpdracht() {
			return !this.lokaal && Object.keys(leesZoekregel(this.tekst).velden).length > 0
		},

		periodes() {
			return [
				{ dagen: 1, naam: this.t('Vandaag') },
				{ dagen: 7, naam: this.t('Laatste 7 dagen') },
				{ dagen: 30, naam: this.t('Laatste 30 dagen') },
				{ dagen: 0, naam: this.t('Altijd') },
			]
		},

		/** Naam van "deze map" (of de Postvakken IN). */
		hierNaam() {
			const w = staat.weergave
			if (w.soort === 'map') {
				return mapNaam(staat.mappen[w.mapId])
			}
			return this.t('Postvak IN')
		},

		dezeMapTekst() {
			return staat.weergave.soort === 'map' ? this.t('Deze map') : this.t('Postvak IN')
		},

		/** Met een gewone map open zoekt 'Alle mappen' alleen in het account van die map (Z8). */
		alleMappenTekst() {
			return staat.weergave.soort === 'map' && staat.accounts.length > 1 ? this.t('Alle mappen van dit account') : this.t('Alle mappen')
		},

		/** Zoeken in: 'map' of 'overal'. Een keuze hier wordt de nieuwe standaard (ZO1). */
		bereik() {
			return zoektOveral() ? 'overal' : 'map'
		},

		inTekst() {
			const w = staat.weergave
			return zoektInTekst(w.soort === 'map' ? w.mapId : undefined)
		},

		plaatshouder() {
			const waar = zoektOveral() ? this.t('alle mappen') : this.hierNaam
			// Op een telefoon zeggen sneltoetsen niets en kapt de tekst af (ZO11)
			return staat.smal ? this.t('Zoeken in mail') : this.t('Zoeken in {map}', { map: waar })
		},

		datumFout() {
			return Boolean(this.concept.vanaf && this.concept.tot && this.concept.vanaf > this.concept.tot)
		},

		chips() {
			const z = this.z
			const d = (iso) => iso.split('-').reverse().join('-')
			return [
				z.van && { sleutel: 'van', tekst: this.t('Van: {waarde}', { waarde: z.van }) },
				z.aan && { sleutel: 'aan', tekst: this.t('Aan: {waarde}', { waarde: z.aan }) },
				z.onderwerp && { sleutel: 'onderwerp', tekst: this.t('Onderwerp: {waarde}', { waarde: z.onderwerp }) },
				z.bijlage && { sleutel: 'bijlage', tekst: this.t('Met bijlage') },
				z.vanaf && { sleutel: 'vanaf', tekst: this.t('Vanaf {datum}', { datum: d(z.vanaf) }) },
				z.tot && { sleutel: 'tot', tekst: this.t('Tot en met {datum}', { datum: d(z.tot) }) },
				// Alleen een chip als het zoeken beperkt is; × zoekt weer overal (ZO1)
				zoektIets(z) && !zoektOveral() && { sleutel: 'beperkt', tekst: this.t('In: {map}', { map: this.hierNaam }), wisLabel: this.t('Ook in alle mappen zoeken') },
				...this.lokaal && this.tekst === z.tekst
					? staat.smart.chips.map((deel) => ({
							sleutel: 'deel-' + deel.start,
							tekst: deel.text,
							deel,
						}))
					: [],
			].filter(Boolean)
		},
	},

	watch: {
		// Van buitenaf gewist of gezet (map gekozen, afzenderkaartje): het invoerveld volgt
		'staat.zoek.tekst': function(v) {
			if (v !== this.tekst) {
				this.tekst = v
			}
		},

		// Een andere map gekozen: wat net getypt is maar nog niet gezocht, vervalt ook (ZO8)
		'staat.weergave': function() {
			clearTimeout(this.timer)
			this.tekst = staat.zoek.tekst
		},
	},

	mounted() {
		this._buiten = (e) => {
			if (this.open && !this.$refs.wortel.contains(e.target)) {
				this.sluitPaneel()
			}
		}
		document.addEventListener('mousedown', this._buiten)
	},

	beforeUnmount() {
		document.removeEventListener('mousedown', this._buiten)
		clearTimeout(this.timer)
	},

	methods: {
		sluitAdressen() {
			this.aanvullen = false
			this.keuze = -1
		},

		zoekToets(e) {
			if (e.isComposing) {
				return
			}
			if (e.key === 'Escape') {
				e.preventDefault()
				e.stopPropagation()
				if (this.toonAdressen) {
					this.sluitAdressen()
				} else {
					this.wisAlles()
				}
			} else if (e.key === 'Enter') {
				e.preventDefault()
				if (this.toonAdressen && this.adressen[this.keuze]) {
					this.kiesAdres(this.adressen[this.keuze])
				} else {
					this.sluitAdressen()
					this.nu()
				}
			} else if (['ArrowDown', 'ArrowUp'].includes(e.key) && this.adressen.length) {
				e.preventDefault()
				this.aanvullen = true
				const n = this.adressen.length
				this.keuze = e.key === 'ArrowDown' ? (this.keuze + 1) % n : (this.keuze <= 0 ? n : this.keuze) - 1
			}
		},

		kiesAdres(adres) {
			this.tekst = this.tekst.slice(0, this.tekst.length - this.fragment.length) + adres
			this.sluitAdressen()
			this.nu()
		},

		wisDeel({ start, end }) {
			this.tekst = this.tekst.slice(0, start) + this.tekst.slice(end)
			this.nu()
			this.$refs.invoer.focus()
		},

		wijzig(veld, waarde) {
			clearTimeout(this.timer)
			staat.smart[veld] = waarde
			if (this.z.tekst !== this.tekst || (veld === 'remote' && waarde && this.veldOpdracht)) {
				this.nu()
			} else if (zoektIets(this.z)) {
				startZoeken()
			}
		},

		focus() {
			this.$refs.invoer.focus()
			this.$refs.invoer.select()
		},

		/**
		 * Geef veldopdrachten pas bij Enter door. Onderbreek geen lopende tekstcompositie.
		 *
		 * @param {InputEvent} e wijziging in het zoekveld
		 */
		straks(e) {
			clearTimeout(this.timer)
			zoekInvoer()
			if (this.slim) {
				staat.smart.remote = false
				this.keuze = -1
				this.aanvullen = !e.isComposing
				if (!e.isComposing) {
					// A full query or paste does not need a typing delay. Coalesce
					// successive keystrokes, especially for broad one-letter searches.
					const delay = this.tekst.length < 3 ? (this.tekst ? 140 : 0) : (e.data?.length > 1 ? 0 : 18)
					this.timer = setTimeout(() => this.nu(true), delay)
				}
				return
			}
			if (e.isComposing || this.veldOpdracht) {
				return
			}
			const tekst = this.tekst.trim()
			if (tekst.length === 1 && !zoektIets({ ...this.z, tekst: '' })) {
				if (lijstIsZoekresultaat()) {
					const invoer = this.tekst
					this.wisAlles()
					this.$nextTick(() => {
						this.tekst = invoer
					})
				}
				return
			}
			this.timer = setTimeout(() => this.nu(true), tekst ? 165 : 0)
		},

		nu(typen = false) {
			clearTimeout(this.timer)
			if (!typen && this.veldOpdracht) {
				const { tekst, velden } = leesZoekregel(this.tekst)
				const voorstel = { ...this.z, ...velden }
				if (voorstel.vanaf && voorstel.tot && voorstel.vanaf > voorstel.tot) {
					this.openPaneel()
					return
				}
				Object.assign(this.z, velden)
				this.tekst = tekst
			}
			if (this.lokaal && this.z.tekst !== this.tekst) {
				// Chip offsets and suggestions belong to the previous input.
				Object.assign(staat.smart, { chips: [], suggestions: [], partial: false })
			}
			this.z.tekst = this.tekst
			// Dezelfde zoekopdracht niet nog een keer versturen (Z7)
			if (zelfdeZoekopdracht()) {
				if (!typen) {
					zoekDirect()
				}
				return
			}
			if (!zoektIets(this.z)) {
				// Niets (meer) om op te zoeken. Was er ook niet gezocht (bijv. net een map gekozen), dan niets doen (ZO8)
				if (!lijstIsZoekresultaat()) {
					return
				}
				wisZoek()
				staat.selectie.clear()
				sluitBericht()
				// De lijst van vóór het zoeken terugzetten, zonder opnieuw te laden (Z4)
				if (!herstelNaZoeken()) {
					laadLijst()
				}
				return
			}
			startZoeken(typen)
		},

		openPaneel() {
			clearTimeout(this.timer)
			this.conceptBereik = this.bereik
			this.conceptTekst = this.inTekst
			this.concept = Object.fromEntries(VELDEN.map((k) => [k, this.z[k]]))
			if (!this.slim) {
				Object.assign(this.concept, leesZoekregel(this.tekst).velden)
			}
			this.open = true
		},

		kiesPeriode(dagen) {
			const d = new Date()
			this.concept.tot = dagen ? isoDag(d) : ''
			d.setDate(d.getDate() - dagen + 1)
			this.concept.vanaf = dagen ? isoDag(d) : ''
		},

		/** Sluiten zonder te zoeken: wat in het paneel getypt is, vervalt (ZO9). */
		sluitPaneel() {
			this.open = false
		},

		pasToe() {
			if (this.datumFout) {
				return
			}
			if (this.bereik !== this.conceptBereik) {
				zetVoorkeur('zoekBereik', this.conceptBereik)
				this.z.overal = null
				if (this.slim) {
					staat.smart.scope = 'default'
				}
			}
			if (this.inTekst !== this.conceptTekst) {
				this.z.inTekst = this.conceptTekst
				zetVoorkeur('zoekInTekst', this.conceptTekst)
			}
			Object.assign(this.z, this.concept)
			if (this.slim) {
				staat.smart.remote = false
			} else {
				this.tekst = leesZoekregel(this.tekst).tekst
			}
			this.open = false
			this.nu()
		},

		wis(sleutel) {
			if (sleutel === 'beperkt') {
				this.z.overal = true
				if (this.slim) {
					staat.smart.scope = 'all'
				}
			} else {
				this.z[sleutel] = sleutel === 'bijlage' ? false : ''
			}
			this.nu()
		},

		wisAlles() {
			this.sluitAdressen()
			clearTimeout(this.timer)
			const was = zoektIets(this.z) || lijstIsZoekresultaat()
			wisZoek()
			this.tekst = ''
			if (was) {
				this.nu()
			} else {
				this.$refs.invoer.blur()
			}
		},
	},
}
</script>

<style scoped>
.zoek {
	position: relative;
	flex: 1 1 680px;
	max-width: 800px;
	min-width: 0;
}

.zoek__balk {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 42px;
	padding: 0 5px 0 14px;
	border: 1px solid var(--mp-lijn);
	border-radius: 11px;
	background: var(--mp-papier);
	box-shadow: 0 1px 3px rgb(0 0 0 / 4%);
}

.zoek__balk:focus-within,
.zoek__balk--actief {
	border-color: var(--color-primary-element);
	box-shadow: 0 0 0 2px var(--mp-keuze);
}

.zoek__icoon {
	color: var(--color-text-maxcontrast);
	flex: none;
}

.zoek__invoer,
.zoek__invoer:hover,
.zoek__invoer:focus {
	flex: 1;
	min-width: 30px;
	height: 32px;
	min-height: 0;
	margin: 0;
	padding: 0;
	border: 0 !important;
	outline: none !important;
	box-shadow: none !important;
	background: transparent;
	color: var(--color-main-text);
	font: inherit;
}

.zoek__toets {
	padding: 1px 7px;
	font: inherit;
	font-size: 12px;
	border: 1px solid var(--mp-lijn);
	border-radius: 5px;
	color: var(--mp-neven);
	background: var(--mp-zij);
}

.zoek__balk {
	position: relative;
}

.zoek__adressen {
	position: absolute;
	z-index: 1500;
	inset-inline: 0;
	top: calc(100% + 4px);
	margin: 0;
	padding: 4px;
	list-style: none;
	border: 1px solid var(--mp-lijn);
	border-radius: var(--mp-hoek);
	box-shadow: var(--mp-schaduw);
	background: var(--mp-papier);
}

.zoek__adressen li {
	padding: 8px 10px;
	cursor: pointer;
	overflow-wrap: anywhere;
	border-radius: 6px;
}

.zoek__adressen li:hover,
.zoek__adressen li[aria-selected="true"] {
	background: var(--mp-keuze);
}

.zoek__gedeeltelijk {
	display: flex;
	align-items: center;
	gap: 0 6px;
	flex-wrap: wrap;
	font-size: 13px;
	color: var(--mp-neven);
}

.zoek__gedeeltelijk button {
	color: var(--mp-accent);
	font-size: inherit;
	min-height: 28px;
	padding: 2px 4px;
}

.zoek__chips select {
	min-width: 0;
	max-width: calc(50% - 2px);
	min-height: 28px;
	padding-block: 2px;
	padding-inline-start: 6px;
	margin: 0;
	color: var(--mp-inkt);
	background-color: var(--mp-zij);
	border: 1px solid var(--mp-lijn);
	border-radius: 7px;
	font-size: 13px;
	cursor: pointer;
}

.zoek__chips {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	margin-top: 6px;
}

.zoek__chip {
	display: inline-flex;
	align-items: center;
	gap: 2px;
	flex: none;
	max-width: 220px;
	height: 28px;
	padding: 0 2px 0 10px;
	border-radius: 7px;
	background: var(--mp-keuze);
	color: var(--mp-inkt);
	font-size: 13px;
	white-space: nowrap;
}

.zoek__chip span {
	overflow: hidden;
	text-overflow: ellipsis;
}

.zoek__chip button {
	flex: none;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 22px;
	height: 22px;
	min-height: 0;
	margin: 0;
	padding: 0;
	border: 0;
	border-radius: 50%;
	background: transparent;
	color: inherit;
	cursor: pointer;
}

.zoek__filterknop {
	flex: none;
	border-radius: 7px;
}

.zoek__chip button:hover,
.zoek .zoek__voer,
.zoek__snel .mp-tekstknop {
	background: var(--mp-grond);
	color: var(--mp-accent);
}

.zoek__snel {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6px;
	font-size: 13px;
}

.zoek__snel strong {
	margin-inline-end: 4px;
}

.zoek__tip {
	margin: 0;
	padding-block: 10px;
	color: var(--mp-neven);
	font-size: 13px;
	border-block: 1px solid var(--mp-lijn);
}

.zoek__tip code {
	display: block;
	margin-top: 4px;
	overflow-wrap: anywhere;
	background: transparent;
	color: var(--mp-inkt);
	white-space: normal;
}

.zoek__paneel {
	position: absolute;
	top: calc(100% + 6px);
	inset-inline: 0;
	z-index: 1500;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	max-height: min(68dvh, 650px);
	overflow-y: auto;
	gap: 10px 14px;
	padding: 16px;
	background: var(--color-main-background);
	border: 1px solid var(--mp-lijn);
	border-radius: var(--border-radius-large, 12px);
	box-shadow: var(--mp-schaduw);
}

.zoek__breed,
.zoek__knoppen {
	grid-column: 1 / -1;
}

.zoek__vink {
	display: flex;
	align-items: center;
	gap: 8px;
	align-self: end;
	min-height: 34px;
}

.zoek__waar {
	display: flex;
	flex-wrap: wrap;
	gap: 8px 16px;
	align-items: center;
	margin: 0;
	padding: 0;
	border: 0;
}

.zoek__waar legend {
	float: inline-start;
	padding: 0;
	margin-inline-end: 12px;
	font-size: 13px;
	color: var(--color-text-maxcontrast);
}

.zoek__waar label {
	display: inline-flex;
	align-items: center;
	gap: 4px;
}

.zoek__fout {
	grid-column: 1 / -1;
	margin: 0;
	color: var(--color-element-error, var(--color-error-text));
}

.zoek__knoppen {
	display: flex;
	justify-content: flex-end;
	gap: 8px;
}

@media (max-width: 900px) {
	.zoek {
		max-width: none;
	}

	.zoek__paneel {
		grid-template-columns: minmax(0, 1fr);
		position: fixed;
		inset-inline: 8px;
		top: 106px;
		max-height: calc(100dvh - 128px);
	}

	.zoek__filterknop span:last-child {
		display: none;
	}

	.zoek__chips {
		flex-wrap: nowrap;
		overflow-x: auto;
	}

	.zoek__chips:has(select) {
		flex-wrap: wrap;
		max-height: 88px;
		align-items: center;
	}

	.zoek__chips select,
	.zoek__chips:has(select) .zoek__chip {
		min-height: 36px;
	}

	.zoek__chip {
		max-width: 145px;
	}

	.zoek__chips:has(select) .zoek__chip {
		max-width: 100%;
	}

	.zoek__chips:has(select) .zoek__chip button {
		width: 32px;
		height: 32px;
	}

	.zoek__balk {
		padding-inline: 8px 2px;
		gap: 2px;
	}

	.zoek .zoek__voer { padding-inline: 5px; font-size: 12px; }
	.zoek__invoer { font-size: 16px; }
}

@media (max-width: 430px) {
	.zoek__balk--actief .zoek__icoon { display: none; }
}
</style>
