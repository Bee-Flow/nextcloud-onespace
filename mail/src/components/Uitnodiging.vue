<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Uitnodiging (iMIP) in een bericht, met Accepteren / Voorlopig / Weigeren. -->
<template>
	<aside v-if="u" class="uitn" :aria-label="t('Uitnodiging voor een afspraak')">
		<IconCalendar :size="28" class="uitn__icoon" />
		<div class="uitn__tekst">
			<strong class="uitn__titel">{{ u.titel || t('(geen titel)') }}</strong>
			<span data-uitn="wanneer">{{ wanneer }}</span>
			<span v-if="u.plek">{{ u.plek }}</span>
			<span v-if="u.organisator" class="uitn__zacht" data-uitn="organisator">{{ organisatorTekst }}</span>
			<span
				v-if="u.methode === 'REQUEST' && blokkade"
				class="uitn__status uitn__status--nee"
				data-uitn="vals"
				:data-reden="blokkade.reden">{{ blokkade.tekst }}</span>
			<span
				v-else-if="andereAfzender"
				class="uitn__status uitn__status--misschien"
				data-uitn="afzender">{{ t('Let op: de organisator ({adres}) is niet de afzender van deze mail.', { adres: u.organisator.email }) }}</span>
			<span v-if="u.herhaalt && !u.regel" class="uitn__zacht">{{ t('Deze afspraak herhaalt zich.') }}</span>
			<span v-if="u.methode === 'CANCEL'" class="uitn__status uitn__status--nee">{{ t('Deze afspraak is geannuleerd.') }}</span>
			<span v-else-if="u.methode === 'REPLY'" class="uitn__zacht">{{ antwoordTekst }}</span>
			<span
				v-else-if="bijgewerkt && !voorbij && !botsing"
				class="uitn__status uitn__status--misschien"
				data-uitn="bijgewerkt">{{ t('Bijgewerkte uitnodiging: de tijd of plaats is gewijzigd.') }}</span>
			<span
				v-else-if="voorbij && !beantwoord && !botsing"
				class="uitn__zacht"
				data-uitn="voorbij">{{ t('Deze afspraak is al voorbij.') }}</span>
			<span
				v-else-if="status && !botsing"
				class="uitn__status"
				:class="'uitn__status--' + statusKlasse"
				data-uitn="status">{{ statusTekst }}</span>
			<span v-if="versie === 'ouder' && !botsing" class="uitn__zacht" data-uitn="ouder">{{ t('Je agenda heeft al een nieuwere versie van deze afspraak.') }}</span>
			<span v-if="u.methode === 'CANCEL' && verwijderd" class="uitn__status uitn__status--ja" data-uitn="verwijderd">{{ t('Verwijderd uit je agenda.') }}</span>
			<span v-if="fout" class="uitn__status uitn__status--nee" role="alert">{{ fout }}</span>
			<button
				v-if="u.begin && u.methode !== 'CANCEL'"
				type="button"
				class="mp-linkknop uitn__agenda"
				data-uitn="agenda"
				@click="bekijkInAgenda">
				{{ t('Bekijk in agenda') }}
			</button>
		</div>
		<div v-if="u.methode === 'REQUEST' && kanAntwoorden && !voorbij" class="uitn__knoppen">
			<button
				v-for="k in keuzes"
				:key="k.status"
				type="button"
				class="mp-knop"
				:class="{ 'mp-knop--primair': status === k.status }"
				:disabled="bezig"
				:aria-pressed="String(status === k.status)"
				:data-uitn="k.status"
				@click="antwoord(k.status)">
				<component :is="k.icoon" :size="18" />
				{{ k.naam }}
			</button>
			<span v-if="andereAfzender" class="uitn__zacht" data-uitn="naar">{{ t('Je antwoord gaat naar {adres}', { adres: u.organisator.email }) }}</span>
		</div>
		<div v-else-if="u.methode === 'REQUEST' && nietGericht && !voorbij" class="uitn__los" data-uitn="niet-gericht">
			<p v-if="aliasAdres" class="uitn__zacht" data-uitn="alias">
				{{ t('Nextcloud kan vanaf {adres} geen antwoord naar de organisator sturen. Voeg dit adres toe als extra e-mailadres in Persoonlijke instellingen.', { adres: aliasAdres }) }}
			</p>
			<p v-else class="uitn__zacht">
				{{ t('Deze uitnodiging is niet aan jouw Nextcloud-adres gericht. Je kunt hem in je agenda zetten, maar de organisator krijgt geen antwoord.') }}
			</p>
			<div class="uitn__knoppen">
				<span v-if="inAgenda" class="uitn__status uitn__status--ja" data-uitn="in-agenda">{{ t('Staat in je agenda') }}</span>
				<button
					v-else
					type="button"
					class="mp-knop"
					:disabled="bezig"
					data-uitn="in-agenda-zetten"
					@click="zetInAgenda">
					<IconCalendarPlus :size="18" />
					{{ t('In mijn agenda zetten') }}
				</button>
				<a
					v-if="aliasAdres"
					class="mp-linkknop"
					:href="instellingenUrl"
					target="_blank"
					rel="noopener noreferrer"
					data-uitn="instellingen">{{ t('Persoonlijke instellingen openen') }}</a>
			</div>
		</div>
		<div v-else-if="magVerwijderen" class="uitn__knoppen">
			<button
				type="button"
				class="mp-knop"
				:disabled="bezig"
				data-uitn="uit-agenda"
				@click="verwijderUitAgenda">
				<IconCalendarRemove :size="18" />
				{{ t('Uit agenda verwijderen') }}
			</button>
		</div>
		<p v-else-if="u.methode === 'REQUEST' && !agendaActief" class="uitn__zacht">
			{{ t('Schakel de Agenda-app in om te kunnen antwoorden.') }}
		</p>
	</aside>
</template>

<script>
import { generateUrl } from '@nextcloud/router'
import { markRaw } from 'vue'
import IconCalendar from 'vue-material-design-icons/CalendarOutline.vue'
import IconCalendarPlus from 'vue-material-design-icons/CalendarPlusOutline.vue'
import IconCalendarRemove from 'vue-material-design-icons/CalendarRemoveOutline.vue'
import IconCheck from 'vue-material-design-icons/Check.vue'
import IconClose from 'vue-material-design-icons/Close.vue'
import IconHelp from 'vue-material-design-icons/Help.vue'
import { tijdzone } from '../agenda/basis.js'
import { beschrijfRegel } from '../agenda/services/herhaling.js'
import { isGeldigeZone, utcNaarWand } from '../agenda/services/tz.js'
import { agendaVerversen } from '../services/agendaSein.js'
import * as api from '../services/api.js'
import { dagBegin, dagKortTekst, dagTekst, laatsteDag, tijdTekst, zoneVerschil } from '../services/datum.js'
import { agendas, doelAgenda, eigenAdressen, standaardAgenda, verwijderAfspraak, zetAfspraak, zoekAfspraak } from '../services/dav.js'
import { vraag } from '../services/dialoog.js'
import {
	annuleer,
	antwoordIn,
	leesUitnodiging,
	metHerinnering,
	organisatorGevaarlijk,
	schoonUitnodiging,
	vergelijkVersie,
	voorkomensIn,
	werkBij,
	zelfdeOrganisator,
	zetAntwoord,
} from '../services/ical.js'
import { APPS, GEBRUIKER, meld, mijnAdressen } from '../store.js'
import { naarAgenda } from '../weergave.js'

export default {
	name: 'Uitnodiging',
	components: { IconCalendar, IconCalendarPlus, IconCalendarRemove },
	props: {
		ics: { type: String, required: true },
		/** From-adres van de mail */
		afzender: { type: String, default: '' },
		/** Alle adressen waarmee de mail zegt verstuurd te zijn (From, Sender, Reply-To) */
		afzenders: { type: Array, default: () => [] },
	},

	emits: ['beantwoord'],
	data() {
		return {
			u: null,
			status: null,
			bezig: false,
			fout: '',
			agendaActief: Boolean(APPS.calendar),
			serverAdressen: null,
			adressenLaden: true,
			botsing: false,
			/** De afspraak staat al (van dezelfde organisator) in een eigen agenda */
			inAgenda: false,
			/** Uitnodiging t.o.v. de agenda: 'nieuwer' | 'gelijk' | 'ouder' | 'onbekend' | null (niet in de agenda) */
			versie: null,
			/** Een nieuwere uitnodiging verandert tijd, plaats of herhaling */
			gewijzigd: false,
			/** Geannuleerde afspraak is hier uit de agenda gehaald */
			verwijderd: false,
		}
	},

	computed: {
		/** Eigen adressen: profiel en Mail-accounts, plus wat de agendaserver als "jij" ziet (calendar-user-address-set). */
		ik() {
			return [...new Set([...mijnAdressen(), ...(this.serverAdressen || [])])]
		},

		/** Een organisator is een eigen adres: antwoorden zou Nextcloud uitnodigingen laten versturen uit jouw naam. */
		vanMijzelf() {
			return this.u.organisatoren.some((o) => this.ik.includes(o))
		},

		/** Waarom antwoorden niet mag (of null). */
		blokkade() {
			const u = this.u
			const niet = (reden, tekst) => ({ reden, tekst })
			if (this.vanMijzelf) {
				return niet('eigen', this.t('Deze uitnodiging lijkt van jezelf te komen, maar is verstuurd door {adres}. Antwoorden kan daarom niet.', { adres: this.afzender || this.t('(onbekende afzender)') }))
			}
			if (!u.organisator) {
				return niet('geen', this.t('Deze uitnodiging heeft geen organisator. Antwoorden kan daarom niet.'))
			}
			if (u.organisatorConflict) {
				return niet('conflict', this.t('Deze uitnodiging noemt verschillende organisatoren. Antwoorden kan daarom niet.'))
			}
			if (u.organisatorVerdacht) {
				return niet('adres', this.t('De organisator van deze uitnodiging heeft geen gewoon e-mailadres. Antwoorden kan daarom niet.'))
			}
			if (u.uidVerdacht) {
				return niet('uid', this.t('Deze uitnodiging heeft een ongeldig of te kort kenmerk (UID). Antwoorden kan daarom niet.'))
			}
			if (this.botsing) {
				return niet('botsing', this.t('Deze uitnodiging lijkt op een bestaande afspraak van een andere organisator en is daarom geblokkeerd.'))
			}
			if (!this.adressenLaden && this.serverAdressen === null && this.agendaActief) {
				return niet('adressen', this.t('Je eigen adressen konden niet worden gecontroleerd. Antwoorden kan daarom nu niet.'))
			}
			return null
		},

		andereAfzender() {
			const org = this.u.organisator?.email
			const van = [this.afzender, ...this.afzenders].filter(Boolean).map((a) => a.toLowerCase())
			return Boolean(org && van.length && !this.vanMijzelf && !van.includes(org))
		},

		organisatorTekst() {
			const { naam, email } = this.u.organisator
			return naam && naam.toLowerCase() !== email
				? this.t('Organisator: {naam} ({adres})', { naam, adres: email })
				: this.t('Organisator: {naam}', { naam: email || naam })
		},

		/** Alleen een adres dat de agendaserver kent, levert een antwoord aan de organisator op (AG3). */
		kanAntwoorden() {
			return Boolean(this.agendaActief && this.serverAdressen !== null && this.u.mijnAdres
				&& this.serverAdressen.includes(this.u.mijnAdres) && !this.blokkade)
		},

		/** Uitnodiging aan een adres dat Nextcloud niet als het jouwe kent, of waar je niet in staat (AG3, AG7). */
		nietGericht() {
			return Boolean(this.agendaActief && this.serverAdressen !== null && !this.blokkade
				&& (!this.u.mijnAdres || !this.serverAdressen.includes(this.u.mijnAdres)))
		},

		/** Eigen adres (bijv. van een tweede Mail-account) dat de agendaserver niet kent. */
		aliasAdres() {
			return this.nietGericht && this.u.mijnAdres ? this.u.mijnAdres : ''
		},

		instellingenUrl() {
			return generateUrl('/settings/user')
		},

		/** Een losse afspraak die al voorbij is: niet meer beantwoorden (GE10). */
		voorbij() {
			const { begin, einde, heleDag, herhaalt } = this.u
			if (herhaalt || !begin) {
				return false
			}
			if (heleDag) {
				return laatsteDag(begin, einde) < dagBegin(new Date())
			}
			return (einde || begin) < new Date()
		},

		beantwoord() {
			return ['ACCEPTED', 'TENTATIVE', 'DECLINED'].includes(this.status)
		},

		bijgewerkt() {
			return this.u.methode === 'REQUEST' && this.versie === 'nieuwer' && this.gewijzigd
		},

		/** Een annulering mag de afspraak uit de eigen agenda halen, met dezelfde controles als antwoorden. */
		magVerwijderen() {
			const u = this.u
			return Boolean(u.methode === 'CANCEL' && this.agendaActief && this.serverAdressen !== null
				&& this.inAgenda && !this.verwijderd && !this.botsing && this.versie !== 'ouder'
				&& u.organisator && !this.vanMijzelf && !u.organisatorConflict && !u.organisatorVerdacht
				&& !u.uidVerdacht && !this.andereAfzender)
		},

		keuzes() {
			return [
				{ status: 'ACCEPTED', naam: this.t('Accepteren'), icoon: markRaw(IconCheck) },
				{ status: 'TENTATIVE', naam: this.t('Voorlopig'), icoon: markRaw(IconHelp) },
				{ status: 'DECLINED', naam: this.t('Weigeren'), icoon: markRaw(IconClose) },
			]
		},

		/** Tijdzone van de agenda (AG9), zodat de kaart dezelfde tijden toont als Calendar. */
		tz() {
			return isGeldigeZone(tijdzone) ? tijdzone : undefined
		},

		wanneer() {
			const { begin, einde, heleDag } = this.u
			if (!begin) {
				return ''
			}
			const tz = this.tz
			if (heleDag) {
				// Een hele dag heeft geen tijdzone: in de eigen kalenderdatum tonen
				const laatste = laatsteDag(begin, einde)
				const meer = dagBegin(laatste) > dagBegin(begin)
				if (this.regelTekst) {
					return this.t('{regel}, hele dag, vanaf {dag}', { regel: this.regelTekst, dag: dagKortTekst(begin) })
				}
				return meer
					? this.t('{van} t/m {tot}, hele dag', { van: dagKortTekst(begin), tot: dagKortTekst(laatste) })
					: this.t('{dag}, hele dag', { dag: dagTekst(begin) })
			}
			const zone = zoneVerschil(begin, tz)
			const achter = zone ? ' ' + zone : ''
			if (this.regelTekst) {
				return this.t('{regel}, {tijd}, vanaf {dag}', {
					regel: this.regelTekst,
					tijd: tijdTekst(begin, tz) + (einde ? '–' + tijdTekst(einde, tz) : '') + achter,
					dag: dagKortTekst(begin, tz),
				})
			}
			if (einde && dagTekst(einde, tz) !== dagTekst(begin, tz)) {
				return `${dagTekst(begin, tz)}, ${tijdTekst(begin, tz)} – ${dagTekst(einde, tz)}, ${tijdTekst(einde, tz)}${achter}`
			}
			return `${dagTekst(begin, tz)}, ${tijdTekst(begin, tz)}${einde ? ' – ' + tijdTekst(einde, tz) : ''}${achter}`
		},

		/** Herhalingsregel in gewone taal (AG10), of leeg. */
		regelTekst() {
			const { regel, begin, heleDag } = this.u
			if (!regel || !begin) {
				return ''
			}
			try {
				const wand = heleDag || !this.tz
					? new Date(Date.UTC(begin.getFullYear(), begin.getMonth(), begin.getDate(), begin.getHours(), begin.getMinutes()))
					: utcNaarWand(begin.getTime(), this.tz)
				return beschrijfRegel(regel, wand)
			} catch {
				return ''
			}
		},

		statusKlasse() {
			return { ACCEPTED: 'ja', TENTATIVE: 'misschien', DECLINED: 'nee' }[this.status] || 'open'
		},

		statusTekst() {
			return {
				ACCEPTED: this.t('Je hebt geaccepteerd.'),
				TENTATIVE: this.t('Je hebt voorlopig geaccepteerd.'),
				DECLINED: this.t('Je hebt geweigerd.'),
				'NEEDS-ACTION': this.t('Je hebt nog niet geantwoord.'),
			}[this.status] || ''
		},

		antwoordTekst() {
			const d = this.u.deelnemers[0]
			if (!d) {
				return ''
			}
			const wat = { ACCEPTED: this.t('heeft geaccepteerd'), TENTATIVE: this.t('heeft voorlopig geaccepteerd'), DECLINED: this.t('heeft geweigerd') }[d.status] || this.t('heeft geantwoord')
			return `${d.naam} ${wat}`
		},
	},

	async mounted() {
		this.u = leesUitnodiging(this.ics, this.ik)
		if (!this.u) {
			return
		}
		this.status = this.u.mijnStatus
		if (!['REQUEST', 'CANCEL'].includes(this.u.methode) || !this.agendaActief) {
			this.adressenLaden = false
			return
		}
		this.serverAdressen = await eigenAdressen(GEBRUIKER.uid)
		this.adressenLaden = false
		this.u = leesUitnodiging(this.ics, this.ik, this.serverAdressen || [])
		this.status = this.u.mijnStatus
		if (this.u.uidVerdacht) {
			return
		}
		// Staat de afspraak al in de agenda, dan telt het antwoord dat daar staat
		try {
			this.lijst = await this.schrijfbareAgendas()
			this.leesBestaand(await zoekAfspraak(this.lijst, this.u.uid))
		} catch {
			// de knoppen blijven bruikbaar; bij antwoorden volgt zo nodig een foutmelding
		}
	},

	methods: {
		/** Schrijfbare agenda's, eigen agenda's eerst (een bestaande afspraak wordt ook in gedeelde gevonden). */
		async schrijfbareAgendas() {
			const lijst = (await agendas(GEBRUIKER.uid)).filter((a) => a.schrijfbaar)
			return [...lijst.filter((a) => a.eigen), ...lijst.filter((a) => !a.eigen)]
		},

		/**
		 * Een bestaande afspraak telt alleen als hij in een eigen agenda staat en van dezelfde organisator is.
		 *
		 * @param {object} bestaand afspraak uit zoekAfspraak
		 */
		hoortBij(bestaand) {
			return Boolean(bestaand.agenda?.eigen && this.u.organisator && zelfdeOrganisator(bestaand.ics, this.u.organisator.email))
		},

		/**
		 * Vergelijk de uitnodiging met wat al in de agenda staat (AG6).
		 *
		 * @param {object|null} bestaand afspraak uit zoekAfspraak
		 */
		leesBestaand(bestaand) {
			this.inAgenda = false
			this.versie = null
			this.gewijzigd = false
			if (!bestaand) {
				return
			}
			if (!this.hoortBij(bestaand)) {
				// Zelfde UID, maar een andere afspraak: niets daaruit tonen en niet antwoorden
				this.botsing = true
				return
			}
			this.inAgenda = true
			const { versie, gewijzigd } = vergelijkVersie(this.ics, bestaand.ics)
			this.versie = versie
			this.gewijzigd = gewijzigd
			const inAgenda = antwoordIn(bestaand.ics, this.ics, this.ik)
			// Bij een bijgewerkte uitnodiging hoort het oude antwoord niet meer bij de nieuwe tijd
			if (inAgenda && !this.bijgewerkt) {
				this.status = inAgenda
			}
		},

		/** @return {string} bestandsnaam voor een nieuwe afspraak */
		bestandsnaam() {
			return encodeURIComponent(this.u.uid.replace(/[^\w.@-]/g, '_')) + '.ics'
		},

		seintje() {
			// Vandaag-paneel en agenda meteen bijwerken
			agendaVerversen.bron = 'mail'
			agendaVerversen.teller++
		},

		bekijkInAgenda() {
			naarAgenda({ dag: this.u.begin, weergave: 'dag' })
		},

		/** Organisator en afzender verschillen: nooit stil verwerken, ook niet als de UID al in de agenda staat. */
		bevestigAfzender() {
			return vraag({
				titel: this.t('De afzender is niet de organisator'),
				tekst: this.t('Deze mail komt van {afzender}, maar de afspraak is van {organisator}. Je antwoord wijzigt je agenda en gaat naar {organisator}. Ga alleen door als je dit verwacht.', { afzender: this.afzender || this.t('(onbekende afzender)'), organisator: this.u.organisator.email }),
				knop: this.t('Toch antwoorden'),
				gevaar: true,
				standaard: 'nee',
			})
		},

		async antwoord(status) {
			if (this.bezig || (this.andereAfzender && !await this.bevestigAfzender())) {
				return
			}
			this.bezig = true
			this.fout = ''
			try {
				const ik = this.ik
				if (!this.kanAntwoorden || this.voorbij) {
					throw new Error(this.t('deze uitnodiging kun je niet beantwoorden'))
				}
				this.lijst ||= await this.schrijfbareAgendas()
				const bestaand = await zoekAfspraak(this.lijst, this.u.uid)
				if (bestaand && !this.hoortBij(bestaand)) {
					this.botsing = true
					throw new Error(this.t('deze uitnodiging hoort bij een andere afspraak'))
				}
				if (bestaand) {
					// Nooit een afspraak waarvan je zelf organisator bent
					const inAgenda = leesUitnodiging(bestaand.ics, ik)
					if (inAgenda?.organisator && ik.includes(inAgenda.organisator.email)) {
						throw new Error(this.t('je bent zelf de organisator van deze afspraak'))
					}
					// Nieuwere uitnodiging (andere tijd of plaats): de afspraak opnieuw opbouwen, eigen herinneringen blijven.
					// Anders alleen de eigen PARTSTAT wijzigen.
					const { versie } = vergelijkVersie(this.ics, bestaand.ics)
					const basis = versie === 'nieuwer' ? werkBij(bestaand.ics, this.ics) : bestaand.ics
					if (!basis) {
						throw new Error(this.t('deze uitnodiging hoort bij een andere afspraak'))
					}
					// Alleen vanaf adressen die de server kent; een uitnodiging voor losse voorkomens beantwoordt niet de hele reeks
					const nieuw = zetAntwoord(basis, this.serverAdressen, status, voorkomensIn(this.ics))
					if (!nieuw) {
						throw new Error(this.t('je staat niet als deelnemer in deze afspraak'))
					}
					if (organisatorGevaarlijk(nieuw, ik)) {
						throw new Error(this.t('de organisator van deze afspraak is niet te vertrouwen'))
					}
					await zetAfspraak(bestaand.href, nieuw, bestaand.etag)
					this.versie = versie === 'ouder' ? 'ouder' : 'gelijk'
				} else {
					// Nooit in een agenda die een collega met je deelt
					const doel = doelAgenda(this.lijst, await standaardAgenda(GEBRUIKER.uid))
					if (!doel) {
						throw new Error(this.t('geen agenda gevonden waarin je mag schrijven'))
					}
					let nieuw = zetAntwoord(schoonUitnodiging(this.ics), this.serverAdressen, status)
					if (!nieuw) {
						throw new Error(this.t('je staat niet als deelnemer in deze afspraak'))
					}
					// Een geaccepteerde vergadering krijgt, net als een eigen afspraak, een herinnering (AG5)
					if (status !== 'DECLINED') {
						nieuw = metHerinnering(nieuw)
					}
					// Laatste controle op wat er echt opgeslagen wordt
					if (organisatorGevaarlijk(nieuw, ik)) {
						throw new Error(this.t('de organisator van deze afspraak is niet te vertrouwen'))
					}
					await zetAfspraak(doel.url + this.bestandsnaam(), nieuw)
					this.versie = 'gelijk'
				}
				this.inAgenda = true
				this.gewijzigd = false
				this.status = status
				this.seintje()
				meld({ ACCEPTED: this.t('Uitnodiging geaccepteerd; de afspraak staat in je agenda'), TENTATIVE: this.t('Voorlopig geaccepteerd; de afspraak staat in je agenda'), DECLINED: this.t('Uitnodiging geweigerd') }[status], { soort: 'goed' })
				this.$emit('beantwoord', status)
			} catch (e) {
				this.fout = this.t('Antwoorden is mislukt: {fout}', { fout: e.response ? api.foutTekst(e) : e.message })
			} finally {
				this.bezig = false
			}
		},

		/** Uitnodiging die niet (of niet via de server) aan jou gericht is: alleen in de eigen agenda zetten (AG7). */
		async zetInAgenda() {
			this.bezig = true
			this.fout = ''
			try {
				const ik = this.ik
				if (!this.nietGericht || this.voorbij) {
					throw new Error(this.t('deze uitnodiging kun je niet in je agenda zetten'))
				}
				this.lijst ||= await this.schrijfbareAgendas()
				const bestaand = await zoekAfspraak(this.lijst, this.u.uid)
				if (bestaand) {
					if (!this.hoortBij(bestaand)) {
						this.botsing = true
						throw new Error(this.t('deze uitnodiging hoort bij een andere afspraak'))
					}
					this.inAgenda = true
					return
				}
				const doel = doelAgenda(this.lijst, await standaardAgenda(GEBRUIKER.uid))
				if (!doel) {
					throw new Error(this.t('geen agenda gevonden waarin je mag schrijven'))
				}
				const schoon = schoonUitnodiging(this.ics)
				const nieuw = schoon && metHerinnering(schoon)
				if (!nieuw || organisatorGevaarlijk(nieuw, ik)) {
					throw new Error(this.t('de organisator van deze afspraak is niet te vertrouwen'))
				}
				// Stil: hier is niet geantwoord, dus mag er ook niets naar de organisator
				await zetAfspraak(doel.url + this.bestandsnaam(), nieuw, undefined, { stil: true })
				this.inAgenda = true
				this.versie = 'gelijk'
				this.seintje()
				meld(this.t('De afspraak staat in je agenda'), { soort: 'goed' })
			} catch (e) {
				this.fout = this.t('In de agenda zetten is mislukt: {fout}', { fout: e.response ? api.foutTekst(e) : e.message })
			} finally {
				this.bezig = false
			}
		},

		/** Annulering: de afspraak (of de geannuleerde voorkomens) uit de eigen agenda halen, zonder bericht (AG6). */
		async verwijderUitAgenda() {
			this.bezig = true
			this.fout = ''
			try {
				const ik = this.ik
				if (!this.magVerwijderen) {
					throw new Error(this.t('deze afspraak kun je hier niet verwijderen'))
				}
				this.lijst ||= await this.schrijfbareAgendas()
				const bestaand = await zoekAfspraak(this.lijst, this.u.uid)
				if (!bestaand) {
					this.inAgenda = false
					return
				}
				if (!this.hoortBij(bestaand)) {
					this.botsing = true
					throw new Error(this.t('deze annulering hoort bij een andere afspraak'))
				}
				if (leesUitnodiging(bestaand.ics, ik)?.organisatoren.some((o) => ik.includes(o))) {
					throw new Error(this.t('je bent zelf de organisator van deze afspraak'))
				}
				if (vergelijkVersie(this.ics, bestaand.ics).versie === 'ouder') {
					this.versie = 'ouder'
					throw new Error(this.t('je agenda heeft al een nieuwere versie van deze afspraak'))
				}
				const rest = annuleer(bestaand.ics, this.ics)
				if (rest === null) {
					await verwijderAfspraak(bestaand.href, bestaand.etag)
				} else {
					if (organisatorGevaarlijk(rest, ik)) {
						throw new Error(this.t('de organisator van deze afspraak is niet te vertrouwen'))
					}
					await zetAfspraak(bestaand.href, rest, bestaand.etag, { stil: true })
				}
				this.verwijderd = true
				this.inAgenda = false
				this.seintje()
				meld(this.t('De geannuleerde afspraak is uit je agenda verwijderd'), { soort: 'goed' })
			} catch (e) {
				this.fout = this.t('Verwijderen is mislukt: {fout}', { fout: e.response ? api.foutTekst(e) : e.message })
			} finally {
				this.bezig = false
			}
		},
	},
}
</script>

<style scoped>
.uitn {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	align-items: flex-start;
	margin: 8px 0 12px;
	padding: 12px 14px;
	border: 1px solid var(--color-border-dark);
	border-inline-start: 4px solid var(--color-primary-element);
	border-radius: var(--border-radius-large, 10px);
	background: var(--color-background-hover);
}

.uitn__icoon {
	color: var(--color-primary-element);
	flex: none;
}

.uitn__tekst {
	flex: 1;
	min-width: 200px;
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.uitn__titel {
	font-size: 16px;
}

.uitn__zacht {
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}

.uitn__status {
	font-weight: 600;
	margin-top: 4px;
}

.uitn__status--ja { color: var(--mp-groen); }
.uitn__status--nee { color: var(--mp-rood); }
.uitn__status--misschien { color: var(--color-main-text); }

.uitn__knoppen {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	align-items: center;
}

.uitn__los {
	display: flex;
	flex-direction: column;
	gap: 6px;
	flex: 1 1 260px;
}

.uitn__los p {
	margin: 0;
}
</style>
