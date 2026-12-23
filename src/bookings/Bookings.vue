<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Check,
  CircleAlert,
  ExternalLink,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Video,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { generateUrl } from '@nextcloud/router'
import { isExpired, lengthText } from './model.js'
import { useBookingLinks } from './useBookingLinks.js'
import BookingDetails from './BookingDetails.vue'
import { home, navigation } from '../shared/nextcloud.js'
import { navigate } from '../shared/navigate.js'
import LinkEditor from './LinkEditor.vue'

defineOptions({ name: 'BookingsView' })
const props = defineProps({ active: Boolean, path: String })

const {
  root,
  list,
  sources,
  selected,
  mode,
  tab,
  filter,
  ready,
  loading,
  loadError,
  popup,
  action,
  modalText,
  removing,
  toast,
  filtered,
  invitation,
  standardText,
  canCreate,
  load,
  select,
  edit,
  cancel,
  saved,
  showModal,
  remove,
  copy,
  openMail,
} = useBookingLinks(props)
const signInDetails = generateUrl('/settings/user')
const color = (c) => ['blue', 'teal', 'violet', 'ochre'][Math.max(0, list.value.indexOf(c)) % 4]
</script>

<template>
  <main id="wp-bookings" ref="root" :aria-label="t('Afspraaklinks')" tabindex="-1">
    <div class="bk-shell">
      <div class="bk-heading bk-calendar">
        <nav class="wp-calendar-switch" :aria-label="t('Agenda')">
          <button v-if="navigation.links.calendar" class="bk-agenda" @click="navigate('calendar')">
            {{ t('Agenda') }}
          </button>
          <span v-if="mode" aria-current="page">{{ t('Afspraaklinks') }}</span>
          <h1 v-else tabindex="-1" aria-current="page">{{ t('Afspraaklinks') }}</h1>
        </nav>
        <div v-if="!mode" class="bk-actions">
          <button
            class="bk-icon bk-flat"
            :aria-label="t('Afspraaklinks vernieuwen')"
            :title="t('Afspraaklinks vernieuwen')"
            :disabled="loading"
            @click="load"
          >
            <RefreshCw :class="{ 'bk-spin': loading }" />
          </button>
          <button
            v-if="!ready || list.length"
            class="bk-primary"
            :disabled="!canCreate || loading"
            @click="edit('new')"
          >
            <Plus />{{ t('Nieuwe afspraaklink') }}
          </button>
        </div>
      </div>
      <LinkEditor
        v-if="mode"
        :key="mode"
        :active="active"
        :new-requested="path === 'nieuw' && mode !== 'new' && canCreate"
        @start-new="edit('new')"
        @resume="select(selected, true)"
        :calendars="sources"
        :source="mode === 'edit' ? selected : undefined"
        :duplicate="mode === 'copy' ? selected : undefined"
        @cancel="cancel"
        @saved="saved"
      />
      <template v-else>
        <div v-if="!navigation.links.calendar" class="bk-alert">
          <CircleAlert />{{ t('Schakel Agenda in om afspraaklinks te gebruiken.') }}
        </div>
        <div v-else-if="loadError" class="bk-alert" role="alert">
          <CircleAlert />{{ loadError }}<button @click="load">{{ t('Opnieuw proberen') }}</button>
        </div>
        <div v-else-if="!ready" class="bk-wait" role="status">
          <RefreshCw class="bk-spin" />{{ t('Afspraaklinks ophalen…') }}
        </div>
        <div v-else-if="home.hasEmail === false" class="bk-alert">
          <Mail />{{ t('Voeg een e-mailadres aan je account toe voor de bevestigingsmail.') }}
          <a :href="signInDetails" target="_blank" rel="noopener"
            >{{ t('Persoonlijke instellingen') }}<ExternalLink
          /></a>
        </div>
        <div v-else-if="!canCreate" class="bk-alert">
          <CircleAlert />{{ t('Maak in Agenda eerst een bewerkbare agenda aan.') }}
        </div>
        <div v-if="ready && !list.length && !loadError" class="bk-card bk-start">
          <div class="bk-illustration" aria-hidden="true">
            <div class="bk-paper-calendar">
              <span v-for="i in 21" :key="i" /><span class="bk-badge"><Check /></span>
            </div>
          </div>
          <h2>{{ t('Wanneer komt het uit?') }}</h2>
          <p>
            {{
              t(
                'Geef aan wanneer je tijd hebt en deel één link. Je contact kiest zonder account een vrij moment en bevestigt de afspraak per e-mail.',
              )
            }}
          </p>
          <button class="bk-primary" :disabled="!canCreate || loading" @click="edit('new')">
            {{ t('Eerste link maken') }}<ArrowRight />
          </button>
        </div>
        <div v-else-if="ready && selected" class="bk-layout">
          <aside class="bk-list">
            <div class="bk-between">
              <h2>{{ t('Mijn afspraaklinks') }}</h2>
              <span class="bk-count">{{ list.length }}</span>
            </div>
            <label v-if="list.length > 4" class="bk-search">
              <Search /><input
                v-model="filter"
                type="search"
                :aria-label="t('Afspraaklinks zoeken')"
                :placeholder="t('Zoeken')"
              />
            </label>
            <nav :aria-label="t('Mijn afspraaklinks')">
              <button
                v-for="item of filtered"
                :key="item.id"
                class="bk-entry"
                :aria-current="selected.id === item.id ? 'true' : undefined"
                :disabled="loading"
                @click="select(item)"
              >
                <span class="bk-avatar" :data-tone="color(item)"
                  ><Video v-if="item.createTalkRoom" /><CalendarClock v-else
                /></span>
                <span
                  ><strong>{{ item.name }}</strong>
                  <small
                    >{{ lengthText(item.length / 60) }} ·
                    {{
                      isExpired(item) ? t('Verlopen') : item.visibility === 'PUBLIC' ? t('Openbaar') : t('Via link')
                    }}</small
                  >
                </span>
              </button>
              <p v-if="!filtered.length">{{ t('Geen resultaten') }}</p>
            </nav>
            <div class="bk-list-hint">
              <CalendarCheck />
              <p>{{ t('Agenda controleert bezette tijden bij het kiezen én bij het bevestigen van een afspraak.') }}</p>
            </div>
          </aside>

          <BookingDetails
            :selected="selected"
            :sources="sources"
            :active="active"
            :loading="loading"
            :can-create="canCreate"
            :standard-text="standardText"
            v-model:tab="tab"
            v-model:invitation="invitation"
            @edit="edit"
            @copy="copy"
            @revoke="showModal('delete')"
          />
        </div>
      </template>
    </div>
    <dialog
      ref="popup"
      aria-labelledby="bk-dialog-title"
      @cancel="removing && $event.preventDefault()"
      @keydown.esc.stop.prevent="!removing && popup.close()"
    >
      <template v-if="action === 'delete'">
        <h2 id="bk-dialog-title">{{ t('Afspraaklink intrekken?') }}</h2>
        <p>
          <strong>{{ t('De link voor {name} werkt hierna niet meer.', { name: selected?.name }) }}</strong>
          {{ t('Openstaande aanvragen vervallen. Bevestigde afspraken blijven in je agenda staan.') }}
        </p>
        <p v-if="modalText" class="bk-alert" role="alert">{{ modalText }}</p>
        <div class="bk-actions">
          <button :disabled="removing" @click="popup.close()">{{ t('Annuleren') }}</button>
          <button class="bk-delete" :disabled="removing" @click="remove">
            {{ removing ? t('Intrekken…') : t('Link intrekken') }}
          </button>
        </div>
      </template>
      <template v-else>
        <h2 id="bk-dialog-title">{{ t('Handmatig kopiëren') }}</h2>
        <p>{{ t('Je browser geeft geen toegang tot het klembord. Kopieer de geselecteerde tekst.') }}</p>
        <textarea
          readonly
          :aria-label="t('Te kopiëren tekst')"
          :rows="modalText.includes('\n') ? 9 : 3"
          :value="modalText"
          @focus="$event.target.select()"
        />
        <div class="bk-actions">
          <button @click="popup.close()"><X />{{ t('Sluiten') }}</button>
          <button v-if="action === 'mail'" class="bk-primary" @click="openMail"><Mail />{{ t('Mail openen') }}</button>
        </div>
      </template>
    </dialog>
    <div v-if="toast && active" class="bk-toast" role="status"><Check />{{ toast }}</div>
  </main>
</template>
