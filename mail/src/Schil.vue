<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Buitenste laag: smalle navigatiebalk (Mail / Agenda) en de twee weergaven. -->
<template>
	<div class="schil">
		<nav v-show="knoppen.length > 1" class="schil__rail" :aria-label="t('Weergave kiezen')">
			<button
				v-for="w in knoppen"
				:key="w.id"
				type="button"
				class="schil__knop"
				:class="{ 'schil__knop--aan': schil.actief === w.id }"
				:aria-current="schil.actief === w.id ? 'page' : null"
				:aria-description="w.teller ? n('%n ongelezen', '%n ongelezen', w.teller) : null"
				:title="w.naam + ' (' + w.toets + ')'"
				:data-rail="w.id"
				@click="kies(w.id)">
				<component :is="w.icoon" :size="24" />
				<span
					v-if="w.teller"
					class="schil__teller"
					data-rail-teller
					aria-hidden="true">{{ w.teller > 99 ? '99+' : w.teller }}</span>
				<span class="schil__label">{{ w.naam }}</span>
			</button>
		</nav>
		<div class="schil__vlak">
			<div v-if="schil.mailGeladen" v-show="schil.actief === 'mail'" class="schil__weergave" data-weergave="mail">
				<MailApp />
			</div>
			<div
				v-if="schil.agendaGeladen"
				v-show="schil.actief === 'agenda'"
				class="schil__weergave schil__weergave--agenda"
				data-weergave="agenda">
				<component :is="agenda" v-if="agenda" />
				<div v-else-if="agendaFout" class="schil__laden" role="alert">
					{{ t('De agenda kon niet geladen worden.') }}
					<button type="button" class="mp-knop" @click="laadAgenda">
						{{ t('Opnieuw proberen') }}
					</button>
				</div>
				<div v-else class="schil__laden" role="status">
					{{ t('Agenda laden…') }}
				</div>
			</div>
		</div>
		<!-- Buiten de weergaven, zodat meldingen van Mail ook in de agenda in beeld zijn (OR9) -->
		<Meldingen />
	</div>
</template>

<script>
import { markRaw } from 'vue'
import IconAgenda from 'vue-material-design-icons/CalendarMonthOutline.vue'
import IconMail from 'vue-material-design-icons/EmailOutline.vue'
import MailApp from './App.vue'
import Meldingen from './components/Meldingen.vue'
import { ongelezenPostvakken } from './store.js'
import { beginWeergave, hashDelen, kies, schil, WEERGAVEN } from './weergave.js'

export default {
	name: 'Schil',
	components: { MailApp, Meldingen },
	data() {
		return { schil, agenda: null, agendaFout: false }
	},

	computed: {
		knoppen() {
			return [
				{ id: 'mail', naam: this.t('Mail'), icoon: IconMail, toets: 'Ctrl+1', teller: ongelezenPostvakken() },
				{ id: 'agenda', naam: this.t('Agenda'), icoon: IconAgenda, toets: 'Ctrl+2' },
			].filter((w) => WEERGAVEN.includes(w.id))
		},
	},

	watch: {
		'schil.agendaGeladen': {
			immediate: true,
			handler(aan) {
				if (aan) {
					this.laadAgenda()
				}
			},
		},

		'schil.actief': function(w) {
			document.body.dataset.mpWeergave = w
		},
	},

	created() {
		beginWeergave()
		document.body.dataset.mpWeergave = schil.actief
		// Vangt Ctrl+1 / Ctrl+2 vóór de sneltoetsen van Mail en Agenda
		window.addEventListener('keydown', this.toets, true)
		window.addEventListener('hashchange', this.bijHash)
	},

	beforeUnmount() {
		window.removeEventListener('keydown', this.toets, true)
		window.removeEventListener('hashchange', this.bijHash)
	},

	methods: {
		kies,
		async laadAgenda() {
			this.agendaFout = false
			try {
				this.agenda = markRaw((await import('./agenda/App.vue')).default)
			} catch {
				this.agendaFout = true
			}
		},

		toets(e) {
			if (!(e.ctrlKey || e.metaKey) || e.altKey) {
				return
			}
			// e.code werkt ook met Shift (Ctrl+Shift+1 als de browser Ctrl+1 zelf houdt)
			const nr = { Digit1: 'mail', Digit2: 'agenda', Numpad1: 'mail', Numpad2: 'agenda' }[e.code]
			if (WEERGAVEN.includes(nr)) {
				e.preventDefault()
				e.stopPropagation()
				kies(nr)
			}
		},

		bijHash() {
			const w = hashDelen()[0]
			if (WEERGAVEN.includes(w) && w !== schil.actief) {
				kies(w, false)
			}
		},
	},
}
</script>

<style>
#onespace-mail .schil {
	flex: 1;
	min-width: 0;
	height: 100%;
	display: flex;
	background: var(--color-main-background);
}

.schil__rail {
	flex: none;
	width: 68px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	padding: 14px 0;
	box-sizing: border-box;
	border-inline-end: 1px solid var(--mp-lijn);
	background: var(--mp-grond);
}

.schil__laden {
	display: flex;
	flex: 1;
	align-items: center;
	justify-content: center;
	flex-direction: column;
	gap: 12px;
	color: var(--mp-neven);
}

.schil__teller {
	position: absolute;
	top: -5px;
	inset-inline-end: -3px;
	min-width: 18px;
	padding: 0 4px;
	box-sizing: border-box;
	border-radius: 9px;
	background: var(--mp-papier);
	color: var(--mp-accent);
	box-shadow: 0 0 0 1px var(--mp-lijn);
	font-size: 11px;
	font-weight: 700;
	line-height: 18px;
	text-align: center;
}

/* In de agenda niet over de melding van de agenda zelf (die staat onderaan in het midden) */
body[data-mp-weergave="agenda"] #onespace-mail .meldingen {
	bottom: 76px;
}

#onespace-mail .schil__knop {
	position: relative;
	width: 52px;
	min-height: 54px;
	margin: 0;
	padding: 7px 0 6px;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 4px;
	border: 0;
	border-radius: 12px;
	background: transparent;
	color: var(--mp-neven);
	font-weight: 600;
	cursor: pointer;
}

#onespace-mail .schil__knop:hover {
	background: var(--mp-papier);
}

#onespace-mail .schil__knop--aan,
#onespace-mail .schil__knop--aan:hover {
	background: var(--color-primary-element);
	color: var(--color-primary-element-text);
	box-shadow: 0 3px 8px color-mix(in srgb, var(--color-primary-element) 22%, transparent);
}

#onespace-mail .schil__knop:focus-visible {
	outline: 2px solid var(--mp-inkt);
	outline-offset: 2px;
}

.schil__label {
	font-size: 11px;
	line-height: 1.2;
}

.schil__vlak {
	flex: 1;
	min-width: 0;
	position: relative;
	display: flex;
}

.schil__weergave {
	flex: 1;
	min-width: 0;
	height: 100%;
	display: flex;
}

/* NcContent van de agenda vult hier alleen het vlak naast de navigatiebalk */
.schil__weergave--agenda #content-vue {
	position: relative;
	margin: 0 !important;
	width: 100% !important;
	height: 100% !important;
	border-radius: 0;
	box-shadow: none;
}

@media (max-width: 600px) {
	/* Het schermvullende bewerkformulier heeft hier zijn eigen sluitknop. */
	.schil__weergave--agenda:has(.bewerk) .app-navigation-toggle-wrapper {
		display: none !important;
	}

	.schil {
		flex-direction: column-reverse;
	}

	.schil__rail {
		width: 100%;
		flex-direction: row;
		justify-content: center;
		padding: 6px 0 max(6px, env(safe-area-inset-bottom));
		gap: 20px;
		border-inline-end: 0;
		border-top: 1px solid var(--color-border);
	}

	#onespace-mail .schil__knop {
		min-height: 44px;
		width: min(36%, 150px);
		flex-direction: row;
		gap: 7px;
	}

	.schil__label {
		font-size: 13px;
	}

	.schil__vlak {
		min-height: 0;
	}
}
</style>
