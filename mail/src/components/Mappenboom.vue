<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Linkerpaneel: favorieten, gecombineerd Postvak IN en per account de mappenboom. -->
<template>
	<nav class="mappen" :aria-label="t('Mappen')" @keydown="pijlen">
		<div class="mappen__groep">
			<div class="mappen__kop">
				<span>{{ t('Favorieten') }}</span>
			</div>
			<button
				v-if="staat.accounts.length > 1"
				type="button"
				class="maprij"
				:class="{ 'maprij--actief': staat.weergave.soort === 'gecombineerd' }"
				:aria-current="staat.weergave.soort === 'gecombineerd' ? 'page' : null"
				data-map="gecombineerd"
				@click="kies({ soort: 'gecombineerd', mapId: null })">
				<IconInboxMultiple :size="20" class="maprij__icoon" />
				<span class="maprij__naam">{{ t('Alle postvakken') }}</span>
				<span v-if="ongelezenTotaal" class="maprij__teller" :aria-label="n('%n ongelezen', '%n ongelezen', ongelezenTotaal)">{{ ongelezenTotaal }}</span>
			</button>
			<button
				v-for="rij in favorieten"
				:key="'f' + rij.map.databaseId"
				type="button"
				class="maprij"
				:class="{ 'maprij--actief': isActief(rij.map), 'maprij--doel': sleepDoel === rij.map.databaseId }"
				:aria-current="isActief(rij.map) ? 'page' : null"
				:data-map="'fav-' + rij.map.databaseId"
				:title="rij.account ? rij.account.emailAddress : ''"
				@click="kies({ soort: 'map', mapId: rij.map.databaseId })"
				@contextmenu.prevent="openMenu($event, rij.map)"
				@dragover="sleepOver($event, rij.map)"
				@dragleave="sleepWeg"
				@drop.prevent="laatVallen($event, rij.map)">
				<component :is="icoon(rij.map)" :size="20" class="maprij__icoon" />
				<span class="maprij__naam">{{ mapNaam(rij.map) }}<span v-if="staat.accounts.length > 1" class="maprij__sub"> · {{ rij.account ? rij.account.name : '' }}</span></span>
				<span v-if="rij.map.unread" class="maprij__teller" :aria-label="n('%n ongelezen', '%n ongelezen', rij.map.unread)">{{ rij.map.unread }}</span>
			</button>
			<button
				type="button"
				class="maprij"
				:class="{ 'maprij--actief': staat.weergave.soort === 'opvolgen' }"
				:aria-current="staat.weergave.soort === 'opvolgen' ? 'page' : null"
				data-map="opvolgen"
				@click="kies({ soort: 'opvolgen', mapId: null })">
				<IconFlag :size="20" class="maprij__icoon" />
				<span class="maprij__naam">{{ t('Opvolgen') }}</span>
				<span v-if="opvolgAantal" class="maprij__teller maprij__teller--zacht">{{ opvolgAantal }}</span>
			</button>
			<button
				v-if="zichtbaarUit.length || staat.weergave.soort === 'uitgaand'"
				type="button"
				class="maprij"
				:class="{ 'maprij--actief': staat.weergave.soort === 'uitgaand' }"
				data-map="uitgaand"
				@click="kies({ soort: 'uitgaand', mapId: null })">
				<IconOutbox :size="20" class="maprij__icoon" />
				<span class="maprij__naam">{{ t('Postvak UIT') }}</span>
				<span v-if="zichtbaarUit.length" class="maprij__teller maprij__teller--zacht">{{ zichtbaarUit.length }}</span>
			</button>
		</div>

		<div v-for="account in staat.accounts" :key="account.id" class="mappen__groep">
			<div class="mappen__kop mappen__kop--account">
				<button
					type="button"
					class="mappen__account"
					:aria-expanded="!dicht('a' + account.id)"
					:title="account.emailAddress"
					@click="klap('a' + account.id)"
					@dragover="sleepOverDicht('a' + account.id)"
					@dragleave="sleepWeg">
					<IconChevronDown v-if="!dicht('a' + account.id)" :size="18" />
					<IconChevronRight v-else :size="18" />
					<span class="mappen__accountnaam">{{ account.name || account.emailAddress }}</span>
					<span
						v-if="dicht('a' + account.id) && ongelezenAccount(account.id)"
						class="maprij__teller maprij__teller--zacht"
						data-teller="account"
						:aria-label="n('%n ongelezen', '%n ongelezen', ongelezenAccount(account.id))">{{ ongelezenAccount(account.id) }}</span>
				</button>
				<button
					type="button"
					class="mp-icoonknop mappen__plus"
					:aria-label="t('Nieuwe map in {account}', { account: account.name })"
					:title="t('Nieuwe map')"
					@click="nieuweMap(account.id)">
					<IconFolderPlus :size="18" />
				</button>
			</div>
			<div
				v-if="staat.mapFout[account.id]"
				class="mappen__fout"
				role="alert"
				:data-mapfout="account.id">
				<span>{{ t('De mappen van dit account konden niet worden geladen ({fout}).', { fout: staat.mapFout[account.id] }) }}</span>
				<button
					type="button"
					class="mp-linkknop"
					:disabled="herladen === account.id"
					@click="herlaad(account.id)">
					{{ t('Opnieuw proberen') }}
				</button>
				<a class="mp-linkknop" :href="mailUrl">{{ t('Accountinstellingen in Mail') }}</a>
			</div>
			<template v-if="!dicht('a' + account.id)">
				<div
					v-for="rij in rijen(account.id)"
					:key="rij.map.databaseId"
					class="maprij-wrap">
					<button
						type="button"
						class="maprij"
						:class="{ 'maprij--actief': isActief(rij.map), 'maprij--doel': sleepDoel === rij.map.databaseId }"
						:style="{ paddingInlineStart: (8 + rij.diepte * 16) + 'px' }"
						:aria-current="isActief(rij.map) ? 'page' : null"
						:data-map="rij.map.databaseId"
						:data-mapnaam="rij.map.name"
						@click="kies({ soort: 'map', mapId: rij.map.databaseId })"
						@contextmenu.prevent="openMenu($event, rij.map)"
						@dragover="sleepOver($event, rij.map)"
						@dragleave="sleepWeg"
						@drop.prevent="laatVallen($event, rij.map)">
						<span
							v-if="rij.kinderen"
							class="maprij__klap"
							role="button"
							:aria-label="dicht('m' + rij.map.databaseId) ? t('Submappen tonen') : t('Submappen verbergen')"
							@click.stop="klap('m' + rij.map.databaseId)">
							<IconChevronRight v-if="dicht('m' + rij.map.databaseId)" :size="16" />
							<IconChevronDown v-else :size="16" />
						</span>
						<span v-else class="maprij__klap" />
						<component :is="icoon(rij.map)" :size="20" class="maprij__icoon" />
						<span class="maprij__naam">{{ mapNaam(rij.map) }}</span>
						<IconPin
							v-if="staat.vk.favorieten.includes(rij.map.databaseId)"
							:size="14"
							class="maprij__pin"
							:title="t('Staat bij Favorieten')" />
						<span v-if="rij.map.unread" class="maprij__teller" :aria-label="n('%n ongelezen', '%n ongelezen', rij.map.unread)">{{ rij.map.unread }}</span>
						<span
							v-if="rij.onder"
							class="maprij__teller maprij__teller--zacht"
							data-teller="submappen"
							:title="n('%n ongelezen in submappen', '%n ongelezen in submappen', rij.onder)"
							:aria-label="n('%n ongelezen in submappen', '%n ongelezen in submappen', rij.onder)">{{ rij.onder }}</span>
					</button>
					<button
						type="button"
						class="mp-icoonknop maprij__meer"
						:aria-label="t('Acties voor map {naam}', { naam: mapNaam(rij.map) })"
						:title="t('Mapacties')"
						@click="openMenu($event, rij.map)">
						<IconDots :size="18" />
					</button>
				</div>
			</template>
		</div>

		<Teleport to="body">
			<div
				v-if="menu"
				ref="menu"
				class="uitklap__menu"
				role="menu"
				:style="{ left: menu.x + 'px', top: menu.y + 'px' }"
				@keydown.esc="menu = null">
				<button
					type="button"
					class="keuze"
					role="menuitem"
					@click="doe(() => wisselFavoriet(menu.map.databaseId))">
					<IconPin :size="18" />
					<span class="keuze__tekst">{{ staat.vk.favorieten.includes(menu.map.databaseId) ? t('Losmaken van Favorieten') : t('Vastzetten bij Favorieten') }}</span>
				</button>
				<button
					type="button"
					class="keuze"
					role="menuitem"
					@click="doe(() => allesGelezen(menu.map))">
					<IconEmailOpen :size="18" />
					<span class="keuze__tekst">{{ t('Alles als gelezen markeren') }}</span>
				</button>
				<button
					v-if="['trash', 'junk'].includes(rolVan(menu.map))"
					type="button"
					class="keuze"
					role="menuitem"
					data-keuze="leegmaken"
					@click="doe(() => leegMap(menu.map))">
					<IconDelete :size="18" />
					<span class="keuze__tekst">{{ t('Map leegmaken…') }}</span>
				</button>
				<hr>
				<button
					type="button"
					class="keuze"
					role="menuitem"
					@click="doe(() => nieuweMap(menu.map.accountId, menu.map))">
					<IconFolderPlus :size="18" />
					<span class="keuze__tekst">{{ t('Nieuwe submap') }}</span>
				</button>
				<button
					type="button"
					class="keuze"
					role="menuitem"
					:disabled="Boolean(rolVan(menu.map))"
					@click="doe(() => hernoemMap(menu.map))">
					<IconPencil :size="18" />
					<span class="keuze__tekst">{{ t('Hernoemen') }}</span>
				</button>
				<button
					type="button"
					class="keuze"
					role="menuitem"
					:disabled="Boolean(rolVan(menu.map))"
					@click="doe(() => verwijderMap(menu.map))">
					<IconDelete :size="18" />
					<span class="keuze__tekst">{{ t('Map verwijderen') }}</span>
				</button>
			</div>
		</Teleport>
	</nav>
</template>

<script>
import { generateUrl } from '@nextcloud/router'
import IconJunk from 'vue-material-design-icons/AlertOctagonOutline.vue'
import IconArchive from 'vue-material-design-icons/ArchiveOutline.vue'
import IconChevronDown from 'vue-material-design-icons/ChevronDown.vue'
import IconChevronRight from 'vue-material-design-icons/ChevronRight.vue'
import IconClock from 'vue-material-design-icons/ClockOutline.vue'
import IconDots from 'vue-material-design-icons/DotsHorizontal.vue'
import IconOutbox from 'vue-material-design-icons/EmailFastOutline.vue'
import IconEmailOpen from 'vue-material-design-icons/EmailOpenOutline.vue'
import IconFile from 'vue-material-design-icons/FileDocumentEditOutline.vue'
import IconFlag from 'vue-material-design-icons/FlagOutline.vue'
import IconFolder from 'vue-material-design-icons/FolderOutline.vue'
import IconFolderPlus from 'vue-material-design-icons/FolderPlusOutline.vue'
import IconInboxMultiple from 'vue-material-design-icons/InboxMultipleOutline.vue'
import IconInbox from 'vue-material-design-icons/InboxOutline.vue'
import IconPencil from 'vue-material-design-icons/PencilOutline.vue'
import IconPin from 'vue-material-design-icons/PinOutline.vue'
import IconSend from 'vue-material-design-icons/SendOutline.vue'
import IconDelete from 'vue-material-design-icons/TrashCanOutline.vue'
import { allesGelezen, hernoemMap, leegMap, nieuweMap, verplaats, verwijderMap, wisselFavoriet } from '../acties.js'
import { wachtOpVerzenden } from '../opstellen.js'
import { sleep } from '../services/sleep.js'
import { bewaarVoorkeuren, herlaadMappen, kies, laadLijst, mapNaam, mappenBoom, ongelezenPostvakken, postvakkenIn, rolVan, staat } from '../store.js'

const ICONEN = { inbox: IconInbox, drafts: IconFile, sent: IconSend, archive: IconArchive, junk: IconJunk, trash: IconDelete, snooze: IconClock }

export default {
	name: 'Mappenboom',
	components: {
		IconChevronDown,
		IconChevronRight,
		IconDelete,
		IconDots,
		IconEmailOpen,
		IconFlag,
		IconFolderPlus,
		IconInboxMultiple,
		IconOutbox,
		IconPencil,
		IconPin,
	},

	data() {
		return { staat, menu: null, sleepDoel: null, tijdelijkOpen: new Set(), herladen: null, mailUrl: generateUrl('/apps/mail/') }
	},

	computed: {
		ongelezenTotaal() {
			return ongelezenPostvakken()
		},

		/** Postvak UIT zonder wat nog in de bedenktijd zit: dat verspringt anders 10 tellen lang (GE9). */
		zichtbaarUit() {
			return staat.uitgaand.filter((m) => !wachtOpVerzenden(m.id))
		},

		favorieten() {
			return staat.vk.favorieten
				.map((id) => staat.mappen[id])
				.filter(Boolean)
				.map((map) => ({ map, account: staat.accounts.find((a) => a.id === map.accountId) }))
		},

		opvolgAantal() {
			if (staat.weergave.soort === 'opvolgen' && staat.lijst.einde) {
				return staat.lijst.items.length
			}
			return staat.opvolgAantal ?? Math.max(Object.keys(staat.vk.opvolgen).length, Object.keys(staat.vk.opvolgMail).length)
		},
	},

	mounted() {
		window.addEventListener('dragend', this.sleepKlaar)
	},

	beforeUnmount() {
		window.removeEventListener('dragend', this.sleepKlaar)
		clearTimeout(this.openKlapTimer)
		document.removeEventListener('mousedown', this.sluitMenu, true)
	},

	methods: {
		kies,
		mapNaam,
		rolVan,
		nieuweMap,
		hernoemMap,
		leegMap,
		verwijderMap,
		wisselFavoriet,
		allesGelezen,
		icoon(map) {
			return ICONEN[rolVan(map)] || IconFolder
		},

		isActief(map) {
			return staat.weergave.soort === 'map' && staat.weergave.mapId === map.databaseId
		},

		dicht(sleutel) {
			return staat.vk.ingeklapt.includes(sleutel) && !this.tijdelijkOpen.has(sleutel)
		},

		/**
		 * Ongelezen in een account, zonder Prullenbak, Ongewenst en Concepten (LI5).
		 *
		 * @param {number} accountId nummer van het mailaccount
		 */
		ongelezenAccount(accountId) {
			return Object.values(staat.mappen)
				.filter((m) => m.accountId === accountId && !['trash', 'junk', 'drafts'].includes(rolVan(m)))
				.reduce((som, m) => som + (m.unread || 0), 0)
		},

		/**
		 * Probeer de mappen van een account opnieuw te laden (LI11).
		 *
		 * @param {number} accountId nummer van het mailaccount
		 */
		async herlaad(accountId) {
			this.herladen = accountId
			const gelukt = await herlaadMappen(accountId)
			this.herladen = null
			if (!gelukt) {
				return
			}
			const w = staat.weergave
			if (w.soort === 'map' && !staat.mappen[w.mapId]) {
				const inbox = postvakkenIn().find((m) => m.accountId === accountId)
				if (inbox) {
					kies({ soort: 'map', mapId: inbox.databaseId })
				}
			} else if (w.soort === 'gecombineerd') {
				laadLijst()
			}
		},

		klap(sleutel) {
			const i = staat.vk.ingeklapt.indexOf(sleutel)
			if (i >= 0) {
				staat.vk.ingeklapt.splice(i, 1)
			} else {
				staat.vk.ingeklapt.push(sleutel)
			}
			bewaarVoorkeuren()
		},

		rijen(accountId) {
			const uit = []
			// Ongelezen in alle onderliggende mappen (een ingeklapte map toont die som; LI5)
			const onder = (knopen) => knopen.reduce((som, k) => som
				+ (['trash', 'junk'].includes(rolVan(k.map)) ? 0 : (k.map.unread || 0) + onder(k.kinderen)), 0)
			const loop = (knopen, diepte) => {
				for (const k of knopen) {
					const dicht = k.kinderen.length > 0 && this.dicht('m' + k.map.databaseId)
					uit.push({ map: k.map, diepte, kinderen: k.kinderen.length > 0, onder: dicht ? onder(k.kinderen) : 0 })
					if (k.kinderen.length && !dicht) {
						loop(k.kinderen, diepte + 1)
					}
				}
			}
			loop(mappenBoom(accountId), 0)
			return uit
		},

		openMenu(e, map) {
			const r = e.type === 'contextmenu' ? { left: e.clientX, bottom: e.clientY } : e.currentTarget.getBoundingClientRect()
			this.menu = { map, x: Math.min(r.left, window.innerWidth - 260), y: Math.min(r.bottom + 2, window.innerHeight - 240) }
			document.addEventListener('mousedown', this.sluitMenu, true)
			this.$nextTick(() => this.$refs.menu?.querySelector('button')?.focus())
		},

		sluitMenu(e) {
			if (!e || !this.$refs.menu?.contains(e.target)) {
				this.menu = null
				document.removeEventListener('mousedown', this.sluitMenu, true)
			}
		},

		doe(f) {
			f()
			this.sluitMenu()
		},

		sleepOver(e, map) {
			if (!sleep.rijen.length) {
				return
			}
			e.preventDefault()
			e.dataTransfer.dropEffect = 'move'
			this.sleepDoel = map.databaseId
			if (Object.values(staat.mappen).some((m) => m.ouderId === map.databaseId)) {
				this.sleepOverDicht('m' + map.databaseId)
			} else {
				this.stopOpenKlap()
			}
		},

		/**
		 * Blijft een sleep even boven iets dat dicht is, dan klapt het voor deze sleep open (LI12). De
		 * ingeklapte stand zelf verandert niet.
		 *
		 * @param {string} sleutel 'm' + map-id of 'a' + account-id
		 */
		sleepOverDicht(sleutel) {
			if (!sleep.rijen.length || this.openKlapSleutel === sleutel) {
				return
			}
			this.stopOpenKlap()
			if (!this.dicht(sleutel)) {
				return
			}
			this.openKlapSleutel = sleutel
			this.openKlapTimer = setTimeout(() => {
				this.openKlapSleutel = null
				if (sleep.rijen.length) {
					this.tijdelijkOpen.add(sleutel)
				}
			}, 700)
		},

		stopOpenKlap() {
			clearTimeout(this.openKlapTimer)
			this.openKlapSleutel = null
		},

		/** @param {DragEvent} e sleep verlaat een maprij (niet: gaat naar een icoon of teller erin) */
		sleepWeg(e) {
			if (e.currentTarget.contains(e.relatedTarget)) {
				return
			}
			this.sleepDoel = null
			this.stopOpenKlap()
		},

		sleepKlaar() {
			this.stopOpenKlap()
			this.tijdelijkOpen.clear()
		},

		laatVallen(e, map) {
			this.sleepDoel = null
			this.sleepKlaar()
			const rijen = sleep.rijen
			sleep.rijen = []
			if (rijen.length) {
				verplaats(rijen, map.databaseId)
			}
		},

		pijlen(e) {
			if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !e.target.classList?.contains('maprij')) {
				return
			}
			e.preventDefault()
			const lijst = [...this.$el.querySelectorAll('button.maprij')]
			const i = lijst.indexOf(e.target)
			lijst[Math.max(0, Math.min(lijst.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus()
		},
	},
}
</script>

<style scoped>
.mappen {
	height: 100%;
	overflow-y: auto;
	padding: 4px 10px 16px;
	background: var(--mp-zij);
	scrollbar-width: thin;
}

.mappen__groep {
	margin-bottom: 10px;
}

.mappen__groep + .mappen__groep {
	border-top: 1px solid var(--mp-lijn);
	padding-top: 8px;
}

.mappen__kop {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 8px 4px;
	font-size: 12px;
	font-weight: 700;
	letter-spacing: .07em;
	text-transform: uppercase;
	color: var(--mp-neven);
}

.mappen__kop--account {
	padding: 2px 0 2px 0;
	text-transform: none;
	letter-spacing: 0;
	font-size: 14px;
	color: var(--color-main-text);
}

.mappen__account {
	display: flex;
	align-items: center;
	gap: 4px;
	flex: 1;
	min-width: 0;
	border: 0;
	margin: 0;
	padding: 6px 4px;
	min-height: 32px;
	background: transparent;
	color: inherit;
	font: inherit;
	font-weight: 700;
	cursor: pointer;
	border-radius: var(--border-radius, 6px);
	text-align: start;
}

.mappen__accountnaam {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.mappen__account:hover {
	background: var(--color-background-hover);
}

.mappen__fout {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 4px;
	padding: 4px 8px 8px;
	font-size: 13px;
	color: var(--color-text-maxcontrast);
}

.maprij-wrap {
	position: relative;
}

.maprij {
	display: flex;
	align-items: center;
	gap: 9px;
	width: 100%;
	min-height: var(--mp-maprij, 34px);
	margin: 1px 0;
	padding: 2px 8px;
	border: 0;
	border-radius: var(--mp-hoek);
	background: transparent;
	color: var(--mp-inkt);
	font: inherit;
	font-weight: normal;
	text-align: start;
	cursor: pointer;
}

.mappen .maprij:hover {
	background: var(--mp-grond);
}

.mappen .maprij--actief,
.mappen .maprij--actief:hover {
	background: var(--mp-keuze);
	color: var(--mp-accent);
	font-weight: 700;
}

.maprij--doel {
	outline: 2px dashed var(--color-primary-element);
	outline-offset: -2px;
	background: var(--color-primary-element-light);
}

.maprij:focus-visible,
.mappen__account:focus-visible {
	outline: 2px solid var(--color-primary-element);
	outline-offset: -2px;
}

.maprij__klap {
	width: 16px;
	flex: none;
	display: inline-flex;
	color: var(--color-text-maxcontrast);
}

.maprij__icoon {
	flex: none;
	color: var(--mp-neven);
}

.maprij--actief .maprij__icoon {
	color: inherit;
}

.maprij__naam {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.maprij__sub {
	color: var(--color-text-maxcontrast);
	font-weight: normal;
}

.maprij__pin {
	color: var(--color-text-maxcontrast);
}

.maprij__teller {
	flex: none;
	min-width: 22px;
	padding: 0 6px;
	border-radius: 10px;
	color: var(--mp-accent);
	background: transparent;
	font-size: 12px;
	font-weight: 700;
	line-height: 20px;
	text-align: center;
}

.maprij--actief .maprij__teller {
	color: var(--color-primary-element-text);
	background: var(--color-primary-element);
}

.mp--smal .maprij { min-height: 44px; }

.maprij__teller--zacht {
	background: var(--color-background-dark);
	color: var(--color-main-text);
}

.maprij__meer {
	position: absolute;
	inset-inline-end: 2px;
	top: 50%;
	transform: translateY(-50%);
	opacity: 0;
	background: var(--color-main-background);
}

.maprij-wrap:hover .maprij__meer,
.maprij__meer:focus-visible {
	opacity: 1;
}

.maprij-wrap:hover .maprij__teller {
	visibility: hidden;
}

.mappen__plus {
	flex: none;
}
</style>
