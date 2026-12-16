<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from '../i18n.js'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { ArrowRight, CalendarCheck, CalendarClock, Check, CircleAlert, ClipboardCopy, Clock3, CopyPlus, ExternalLink, Link2, Mail, MapPin, MoreHorizontal, Pencil, Plus, RefreshCw, Search, Trash2, Video, X } from '@lucide/vue'
import { home, navigation } from '../files.js'
import { navigate } from '../navigate.js'
import Popover from '../Popover.vue'
import { calendars, failure, links, revoke, shareUrl } from './api.js'
import { asDraft, isExpired, lengthText } from './model.js'
import LinkEditor from './LinkEditor.vue'
import Preview from './Preview.vue'
import RuleSummary from './RuleSummary.vue'

const props = defineProps({active:Boolean,path:String})
const root = ref(null)
const list = ref([])
const sources = ref([])
const selection = ref(null)
const mode = ref('')
const tab = ref('hours')
const filter = ref('')
const ready = ref(false)
const loading = ref(false)
const loadError = ref('')
const popup = ref(null)
const action = ref('')
const modalText = ref('')
const removing = ref(false)
const toast = ref('')
let timer
const signInDetails = generateUrl('/settings/user')
const selected = computed(() => list.value.find(c => c.id === selection.value) || list.value[0])
const filtered = computed(() => {
  const needle = filter.value.trim().toLocaleLowerCase(locale)
  return needle ? list.value.filter(c => c.name.toLocaleLowerCase(locale).includes(needle)) : list.value
})
const draft = computed(() => selected.value && asDraft(selected.value))
const invitation = ref('')
const standardText = computed(() => {
  const c = selected.value
  if (!c) return ''
  const where = [c.location, c.createTalkRoom && 'Talk'].filter(Boolean).join(' · ')
  return [
    t('Hallo,'),
    t('Kies via deze link een moment voor {name} ({duration}){location}.', {
      name:c.name, duration:lengthText(c.length/60), location:where ? ' · ' + where : '',
    }),
    shareUrl(c),
    t('Bevestig je keuze via de e-mail die je daarna ontvangt.'),
    t('Tot dan,\n{name}', {name:home.name}),
  ].join('\n\n')
})
watch(standardText, text => { invitation.value = text }, {immediate:true})
const hasMail = Boolean(navigation.links.beeflow_mail || navigation.links.mail)
const canCreate = computed(() => ready.value && sources.value.some(c => c.writable) && home.hasEmail !== false)
const color = c => ['blue','teal','violet','ochre'][Math.max(0,list.value.indexOf(c))%4]

function message(text) {
  clearTimeout(timer)
  toast.value = text
  timer = setTimeout(() => {toast.value=''},3600)
}
onBeforeUnmount(() => clearTimeout(timer))
function goTop() {
  nextTick(() => {
    root.value?.scrollTo({top:0})
    root.value?.querySelector('h1')?.focus({preventScroll:true})
  })
}
function applyPath() {
  if (!ready.value || mode.value || !props.active) return
  if (props.path === 'nieuw' && canCreate.value) {
    mode.value = 'new'
    return goTop()
  }
  if (!/^\d+$/.test(props.path)) return
  const requested = list.value.find(link => String(link.id) === props.path)
  if (requested) selection.value = requested.id
  else {
    message(t('Deze afspraaklink is niet beschikbaar.'))
    navigate('bookings','',true)
  }
}
watch(() => props.path, applyPath)
watch(() => props.active, active => {
  if (active && !mode.value) load()
  if (!active && !removing.value) popup.value?.close()
})
onMounted(load)
async function load() {
  if (loading.value || mode.value || removing.value) return
  loading.value = true
  loadError.value = ''
  try {
    const [configs,agenda] = await Promise.all([links(),calendars()])
    list.value = configs
    sources.value = agenda
    ready.value = true
    if (!configs.some(c => c.id===selection.value)) selection.value = configs[0]?.id
    applyPath()
  } catch(e) {
    // Hide stale details and sharing controls until both reads have succeeded.
    ready.value = false
    popup.value?.close()
    modalText.value = ''
    if ([401,403,404,412].includes(e.cause)) {
      selection.value = null
      list.value = []
      sources.value = []
    }
    loadError.value = failure(e,t('Je afspraaklinks en agenda’s konden niet worden opgehaald. Controleer je verbinding.'))
  } finally {
    loading.value = false
  }
}
function select(c,replace=false) {
  selection.value = c?.id
  tab.value = 'hours'
  if (props.active) navigate('bookings',c ? String(c.id) : '',replace)
}
function edit(kind) {
  toast.value = ''
  mode.value = kind
  if (kind === 'new') navigate('bookings','nieuw')
  goTop()
}
function cancel() {
  mode.value = ''
  if (props.path === 'nieuw') select(selected.value,true)
  goTop()
}
function saved(config) {
  const idx = list.value.findIndex(c => c.id === config.id)
  if (idx >= 0) list.value.splice(idx,1,config)
  else list.value.push(config)
  filter.value = ''
  mode.value = ''
  select(config,true)
  goTop()
  message(idx >= 0 ? t('Wijzigingen opgeslagen. Je link blijft hetzelfde.') : t('Afspraaklink gemaakt. Je kunt de link nu delen.'))
}
function showModal(kind,text='') {
  action.value = kind
  modalText.value = text
  nextTick(() => {
    popup.value?.showModal()
    popup.value?.querySelector('textarea')?.select()
  })
}
async function remove() {
  if (removing.value) return
  const config = selected.value
  removing.value = true
  modalText.value = ''
  try {
    await revoke(config)
    popup.value.close()
    list.value = list.value.filter(c => c.id !== config.id)
    filter.value = ''
    select(list.value[0],true)
    message(t('De afspraaklink is ingetrokken.'))
    goTop()
  } catch(e) {
    modalText.value = failure(e, t('De link kon niet worden ingetrokken. Probeer het opnieuw.'))
  } finally {
    removing.value = false
  }
}
async function copy(text,isLink=true,openMail=false) {
  if (!ready.value || loading.value) return
  try {
    await navigator.clipboard.writeText(text)
    if (!props.active || !ready.value) return
    if (openMail) navigate('mail')
    else message(isLink ? t('Afspraaklink gekopieerd.') : t('Uitnodiging gekopieerd.'))
  } catch {
    if (props.active && ready.value) showModal(openMail ? 'mail' : 'copy',text)
  }
}
</script>

<template>
  <main id="wp-bookings" ref="root" :aria-label="t('Afspraaklinks')" tabindex="-1">
    <div class="bk-shell">
      <div class="bk-heading bk-calendar">
        <nav class="wp-calendar-switch" :aria-label="t('Agenda')">
          <button v-if="navigation.links.calendar" class="bk-agenda" @click="navigate('calendar')">{{ t('Agenda') }}</button>
          <span v-if="mode" aria-current="page">{{ t('Afspraaklinks') }}</span>
          <h1 v-else tabindex="-1" aria-current="page">{{ t('Afspraaklinks') }}</h1>
        </nav>
        <div v-if="!mode" class="bk-actions">
          <button class="bk-icon bk-flat" :aria-label="t('Afspraaklinks vernieuwen')" :title="t('Afspraaklinks vernieuwen')" :disabled="loading" @click="load">
            <RefreshCw :class="{'bk-spin':loading}"/>
          </button>
          <button v-if="!ready || list.length" class="bk-primary" :disabled="!canCreate || loading" @click="edit('new')"><Plus/>{{ t('Nieuwe afspraaklink') }}</button>
        </div>
      </div>
      <LinkEditor v-if="mode" :active="active" :calendars="sources" :source="mode==='edit' ? selected : undefined"
        :duplicate="mode==='copy' ? selected : undefined" @cancel="cancel" @saved="saved"/>
      <template v-else>
        <div v-if="!navigation.links.calendar" class="bk-alert"><CircleAlert/>{{ t('Schakel Agenda in om afspraaklinks te gebruiken.') }}</div>
        <div v-else-if="loadError" class="bk-alert" role="alert">
          <CircleAlert/>{{ loadError }}<button @click="load">{{ t('Opnieuw proberen') }}</button>
        </div>
        <div v-else-if="!ready" class="bk-wait" role="status"><RefreshCw class="bk-spin"/>{{ t('Afspraaklinks ophalen…') }}</div>
        <div v-else-if="home.hasEmail===false" class="bk-alert">
          <Mail/>{{ t('Voeg een e-mailadres aan je account toe voor de bevestigingsmail.') }}
          <a :href="signInDetails" target="_blank" rel="noopener">{{ t('Persoonlijke instellingen') }}<ExternalLink/></a>
        </div>
        <div v-else-if="!canCreate" class="bk-alert"><CircleAlert/>{{ t('Maak in Agenda eerst een bewerkbare agenda aan.') }}</div>
        <div v-if="ready && !list.length && !loadError" class="bk-card bk-start">
          <div class="bk-illustration" aria-hidden="true">
            <div class="bk-paper-calendar"><span v-for="i in 21" :key="i"/><span class="bk-badge"><Check/></span></div>
          </div>
          <h2>{{ t('Wanneer komt het uit?') }}</h2>
          <p>{{ t('Geef aan wanneer je tijd hebt en deel één link. Je contact kiest zonder account een vrij moment en bevestigt de afspraak per e-mail.') }}</p>
          <button class="bk-primary" :disabled="!canCreate || loading" @click="edit('new')">{{ t('Eerste link maken') }}<ArrowRight/></button>
        </div>
        <div v-else-if="ready && selected" class="bk-layout">
          <aside class="bk-list">
            <div class="bk-between">
              <h2>{{ t('Mijn afspraaklinks') }}</h2>
              <span class="bk-count">{{ list.length }}</span>
            </div>
            <label v-if="list.length>4" class="bk-search">
              <Search/><input v-model="filter" type="search" :aria-label="t('Afspraaklinks zoeken')" :placeholder="t('Zoeken')"/>
            </label>
            <nav :aria-label="t('Mijn afspraaklinks')">
              <button v-for="item of filtered" :key="item.id" class="bk-entry" :aria-current="selected.id===item.id ? 'true' : undefined"
                :disabled="loading" @click="select(item)">
                <span class="bk-avatar" :data-tone="color(item)"><Video v-if="item.createTalkRoom"/><CalendarClock v-else/></span>
                <span><strong>{{ item.name }}</strong>
                  <small>{{ lengthText(item.length/60) }} · {{ isExpired(item) ? t('Verlopen') : item.visibility === 'PUBLIC' ? t('Openbaar') : t('Via link') }}</small>
                </span>
              </button>
              <p v-if="!filtered.length">{{ t('Geen resultaten') }}</p>
            </nav>
            <div class="bk-list-hint">
              <CalendarCheck/>
              <p>{{ t('Agenda controleert bezette tijden bij het kiezen én bij het bevestigen van een afspraak.') }}</p>
            </div>
          </aside>
          <article class="bk-card bk-detail" :aria-label="selected.name">
            <header class="bk-intro">
              <div>
                <h2>{{ selected.name }}</h2>
                <div class="bk-tags">
                  <span class="bk-meta"><Clock3/>{{ lengthText(selected.length/60) }}</span>
                  <span v-if="selected.createTalkRoom" class="bk-meta"><Video/>Talk</span>
                  <span v-if="selected.location" class="bk-meta"><MapPin/>{{ selected.location }}</span>
                </div>
              </div>
              <div class="bk-actions">
                <button class="bk-primary" :disabled="loading" @click="copy(shareUrl(selected))"><Link2/>{{ t('Link kopiëren') }}</button>
                <button :disabled="loading" @click="edit('edit')"><Pencil/>{{ t('Bewerken') }}</button>
                <Popover class="bk-icon" :aria-label="t('Meer opties')" :title="t('Meer opties')">
                  <template #button><MoreHorizontal/></template>
                  <button :disabled="loading || !invitation.trim()" @click="copy(invitation,false)"><ClipboardCopy/>{{ t('Uitnodiging kopiëren') }}</button>
                  <button :disabled="!canCreate || loading" @click="edit('copy')"><CopyPlus/>{{ t('Link dupliceren') }}</button>
                  <button class="bk-danger" :disabled="loading" @click="showModal('delete')"><Trash2/>{{ t('Link intrekken') }}</button>
                </Popover>
              </div>
              <p v-if="selected.description">{{ selected.description }}</p>
            </header>
            <div class="bk-tabs">
              <div class="bk-inline">
                <button :aria-pressed="tab==='hours'" @click="tab='hours'">{{ t('Beschikbaarheid') }}</button>
                <button :aria-pressed="tab==='invite'" @click="tab='invite'">{{ t('Uitnodiging') }}</button>
              </div>
              <a :href="shareUrl(selected)" target="_blank" rel="noopener noreferrer" :aria-label="t('Open als bezoeker')" :title="t('Open als bezoeker')">
                <span>{{ t('Open als bezoeker') }}</span><ExternalLink/>
              </a>
            </div>
            <Preview v-show="tab==='hours'" :config="selected" :active="active && !loading && tab==='hours'"/>
            <div v-if="tab==='invite'" class="bk-invite">
              <h3>{{ t('Deel je afspraaklink') }}</h3>
              <p>{{ t('Iedereen met de link kan zonder account een vrij moment kiezen. Na de bevestiging per e-mail staat de afspraak in je agenda.') }}</p>
              <label class="bk-field">{{ t('Afspraaklink') }}
                <input type="text" :value="shareUrl(selected)" readonly @focus="$event.target.select()"/>
              </label>
              <label class="bk-field">{{ t('Uitnodiging') }}
                <textarea v-model="invitation" rows="9"/>
              </label>
              <p v-if="!invitation.includes(shareUrl(selected))" class="bk-alert" role="status"><CircleAlert/>{{ t('De afspraaklink ontbreekt in je tekst.') }}</p>
              <div class="bk-actions">
                <button :disabled="loading || !invitation.trim()" @click="copy(invitation,false)"><ClipboardCopy/>{{ t('Uitnodiging kopiëren') }}</button>
                <button v-if="hasMail" class="bk-primary" :disabled="loading || !invitation.trim()" @click="copy(invitation,false,true)"><Mail/>{{ t('Kopiëren en Mail openen') }}</button>
                <button v-if="invitation!==standardText" class="bk-text" @click="invitation=standardText">{{ t('Standaardtekst herstellen') }}</button>
              </div>
              <small>{{ t('Pas de tekst aan en plak hem in je bericht. De aangepaste tekst wordt niet opgeslagen.') }}</small>
            </div>
            <RuleSummary :draft="draft" :calendars="sources"/>
          </article>
        </div>
      </template>
    </div>
    <dialog ref="popup" aria-labelledby="bk-dialog-title" @cancel="removing && $event.preventDefault()" @keydown.esc.stop.prevent="!removing && popup.close()">
      <template v-if="action==='delete'">
        <h2 id="bk-dialog-title">{{ t('Afspraaklink intrekken?') }}</h2>
        <p><strong>{{ t('De link voor {name} werkt hierna niet meer.', {name:selected?.name}) }}</strong> {{ t('Openstaande aanvragen vervallen. Bevestigde afspraken blijven in je agenda staan.') }}</p>
        <p v-if="modalText" class="bk-alert" role="alert">{{ modalText }}</p>
        <div class="bk-actions">
          <button :disabled="removing" @click="popup.close()">{{ t('Annuleren') }}</button>
          <button class="bk-delete" :disabled="removing" @click="remove">{{ removing ? t('Intrekken…') : t('Link intrekken') }}</button>
        </div>
      </template>
      <template v-else>
        <h2 id="bk-dialog-title">{{ t('Handmatig kopiëren') }}</h2>
        <p>{{ t('Je browser geeft geen toegang tot het klembord. Kopieer de geselecteerde tekst.') }}</p>
        <textarea readonly :aria-label="t('Te kopiëren tekst')" :rows="modalText.includes('\n') ? 9 : 3" :value="modalText" @focus="$event.target.select()"/>
        <div class="bk-actions">
          <button @click="popup.close()"><X/>{{ t('Sluiten') }}</button>
          <button v-if="action==='mail'" class="bk-primary" @click="popup.close(); navigate('mail')"><Mail/>{{ t('Mail openen') }}</button>
        </div>
      </template>
    </dialog>
    <div v-if="toast && active" class="bk-toast" role="status"><Check/>{{ toast }}</div>
  </main>
</template>
