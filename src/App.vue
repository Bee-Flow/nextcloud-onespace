<script setup>
import WorkspaceAction from './WorkspaceAction.vue'
import { t, n, locale } from './i18n.js'
import { computed, ref, reactive, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { CalendarClock, ListChecks, PanelsTopLeft, ArrowDown, ArrowUp, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Download, Ellipsis, ExternalLink, FolderOpen, FolderPlus, Info, LayoutGrid, Link2, List, ListFilter, Plus, SlidersHorizontal, Star, Upload, Users, X } from '@lucide/vue'
import { appUrl, changed, create, davUrl, fileSize, filesUrl, home, kind, locationName, navigation, openFile, openFolder, parent, request, types, verifyViewerFile } from './files'
import { navigate, openResource } from './navigate'
import Popover from './Popover.vue'
import FileIcon from './FileIcon.vue'
import Card from './Card.vue'

const now = ref(new Date())
const greeting = computed(() => {
  const hour = now.value.getHours()
  const hello = hour < 6 ? t('Goedenacht') : hour < 12 ? t('Goedemorgen') : hour < 18 ? t('Goedemiddag') : t('Goedenavond')
  const first = home.name?.trim().split(/\s/)[0]
  return first && !first.includes('@') ? t('{greeting}, {name}', {greeting:hello, name:first}) : hello
})
const date = computed(() => now.value.toLocaleDateString(locale, {weekday:'long', day:'numeric', month:'long', year:'numeric'}))
const views = [
  { id:'recent', title:t('Recent'), icon:Clock3, empty:t('Hier verschijnen je laatst gewijzigde bestanden.') },
  { id:'favorites', title:t('Favorieten'), icon:Star, empty:t('Klik op de ster naast een bestand om het hier terug te vinden.') },
  { id:'shared', title:t('Gedeeld met mij'), icon:Users, empty:t('Hier verschijnen bestanden en mappen die anderen met je delen.') },
]
const selected = ref(views[0])
const records = reactive({})
const loading = reactive(new Set())
const failed = reactive(new Set())
const pending = reactive(new Set())
const starred = reactive(new Map())
const grid = ref(false)
const filter = ref('')
const sortBy = ref('mtime')
const ascending = ref(false)
const limit = ref(20)
const collator = new Intl.Collator(locale,{numeric:true, sensitivity:'base'})
const items = computed(() => records[selected.value.id]?.items || [])
const available = computed(() => new Set(items.value.map(kind)))
const visible = computed(() => items.value.filter(file => !filter.value || kind(file) === filter.value).sort((a,b) => {
  const val = sortBy.value === 'name' ? collator.compare(a.name,b.name) : a[sortBy.value] - b[sortBy.value]
  return ascending.value ? val : -val
}))
const picks = computed(() => (records.recent?.items || [])
  .filter(file => !file.folder && (!home.templates || !file.path.startsWith('/' + home.templates + '/')))
  .slice(0,12))
const track = ref(null)
const back = ref(false)
const forward = ref(false)
function edges() {
  const el = track.value
  back.value = el && el.scrollLeft > 2
  forward.value = el && el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}
function slide(direction) {
  const cards = track.value.children
  if (cards.length < 2) return
  track.value.scrollBy({left:direction*(cards[1].offsetLeft - cards[0].offsetLeft)})
}
function sort(field) {
  ascending.value = sortBy.value === field ? !ascending.value : field === 'name'
  sortBy.value = field
}
async function load(id) {
  if (loading.has(id)) return
  loading.add(id)
  failed.delete(id)
  try {
    const response = await request(appUrl('items/' + id))
    const result = await response.json()
    for (const file of result.items) {
      if (starred.has(file.id)) file.favorite = starred.get(file.id)
    }
    records[id] = result
  } catch {
    failed.add(id)
  } finally {
    loading.delete(id)
    await nextTick()
    edges()
  }
}
function choose(view) {
  selected.value = view
  filter.value = ''
  sortBy.value = 'mtime'
  ascending.value = false
  limit.value = 20
  load(view.id)
}

const message = ref('')
let notification
function tell(text) {
  message.value = text
  clearTimeout(notification)
  notification = setTimeout(() => { message.value = '' }, 5500)
}
async function favorite(file) {
  if (pending.has(file.id)) return
  pending.add(file.id)
  const enabled = !file.favorite
  try {
    await request(appUrl('favorite/' + file.id), 'PUT', {enabled})
    starred.set(file.id, enabled)
    for (const group of Object.values(records)) {
      for (const item of group.items) if (item.id === file.id) item.favorite = enabled
    }
    if (!enabled && records.favorites) records.favorites.items = records.favorites.items.filter(item => item.id !== file.id)
    if (enabled && records.favorites && !records.favorites.items.some(item => item.id === file.id)) records.favorites.items.push(file)
    tell(enabled ? t('Toegevoegd aan favorieten') : t('Verwijderd uit favorieten'))
  } catch {
    tell(t('Favoriet wijzigen is niet gelukt. Probeer het opnieuw.'))
  } finally {
    pending.delete(file.id)
  }
}
const dialog = ref(null)
const mode = ref('')
const title = ref('')
const name = ref('')
const link = ref(null)
const error = ref('')
const saving = ref(false)
const picker = ref(null)
const uploading = ref(false)
const settings = reactive({enabled:navigation.enabled, preload:navigation.preload!==false, resume:home.resume, compact:home.compact, start:home.start})
const draft = reactive({})
function show(type, heading, value='') {
  name.value = value
  error.value = ''
  title.value = heading
  mode.value = type
  Object.assign(draft,settings)
  nextTick(() => {
    dialog.value.showModal()
    if (type !== 'preferences') link.value?.focus()
    if (type === 'copy') link.value?.select()
  })
}
function closed() {
  if (location.hash === '#weergave') history.replaceState(null, '', location.pathname + location.search)
}
function follow(event) {
  const link = event.target.closest('a[href]')
  if (!link || link.target || link.hasAttribute('download') || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return
  event.preventDefault()
  const url = link.getAttribute('href')
  if (url === filesUrl) navigate('files')
  else if (url === navigation.links.office) navigate('office')
  else {
    const id=/\/f\/([0-9]+)\/?$/.exec(url)?.[1]
    const file=id&&Object.values(records).flatMap(group=>group.items).find(item=>String(item.id)===id)
    const preview=file&&!file.folder&&/\.(?:md|txt|markdown|pdf|jpe?g|png|gif|webp|avif)$/i.test(file.name)
    openResource(url,preview?()=>verifyViewerFile(file):null)
  }
}
function preferences(e) {
  if (!dialog.value.open && (location.hash === '#weergave' || e?.type === 'wp:preferences')) show('preferences', t('Weergave'))
}
async function copy(file) {
  const url = new URL(openFile(file.id), location.href).href
  try {
    await navigator.clipboard.writeText(url)
    tell(t('Interne link gekopieerd. Alleen mensen met toegang kunnen de link openen.'))
  } catch {
    show('copy',t('Interne link'),url)
  }
}
async function submit() {
  if (saving.value) return
  error.value = ''
  if (mode.value === 'copy') return dialog.value.close()
  saving.value = true
  try {
    if (mode.value === 'preferences') {
      const submitted = {...draft}
      const layoutChanged = submitted.enabled !== settings.enabled
      await request(appUrl('layout'),'PUT',{...submitted, start:submitted.start === settings.start ? undefined : submitted.start})
      Object.assign(settings,submitted)
      window.dispatchEvent(new CustomEvent('wp:preference-saved',{detail:{enabled:settings.enabled,preload:settings.preload}}))
      nextTick(edges)
      dialog.value.close()
      tell(layoutChanged ? t('Weergave opgeslagen. Vernieuw de pagina om alle apps bij te werken.') : t('Weergave opgeslagen'))
      return
    }
    const filename = name.value.trim()
    if (!filename || filename.startsWith('.') || /[\\/]/.test(filename)) {
      error.value = t('Kies een naam zonder schuine strepen of een punt aan het begin.')
      return
    }
    const resource = await create(mode.value, filename)
    dialog.value.close()
    openResource(resource)
    load('recent')
  } catch (e) {
    error.value = mode.value === 'preferences' ? t('Opslaan is niet gelukt.') :
      [403,405,412].includes(e.cause) ? t('Deze naam is al in gebruik of je hebt geen schrijfrechten. Probeer een andere naam.') :
      t('Aanmaken is niet gelukt. Controleer de naam en je verbinding.')
  } finally {
    saving.value = false
  }
}
const dragging = ref(false)
function drag(event) {
  if (!event.dataTransfer.types.includes('Files')) return
  event.preventDefault()
  dragging.value = true
}
function leave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) dragging.value = false
}
async function upload(event) {
  const files = Array.from(event.dataTransfer?.files || event.target.files || [])
  if (event.dataTransfer) {
    dragging.value = false
    if ([...event.dataTransfer.items].some(item => item.webkitGetAsEntry?.()?.isDirectory)) {
      tell(t('Open Bestanden om een hele map te uploaden.'))
      return
    }
  } else {
    event.target.value = ''
  }
  if (!files.length || uploading.value) return
  uploading.value = true
  const errors = []
  for (const file of files) {
    try {
      await request(davUrl(file.name), 'PUT', file, {'If-None-Match':'*'})
    } catch (e) {
      errors.push(e.cause === 412 ? t('{name} bestaat al', {name:file.name}) : t('{name} kon niet worden geüpload', {name:file.name}))
    }
  }
  uploading.value = false
  choose(views[0])
  if (!errors.length) tell(n('Bestand geüpload', '{count} bestanden geüpload', files.length))
  else if (errors.length === 1) tell(errors[0])
  else tell(n('{error} (+1 andere)', '{error} (+{count} andere)', errors.length - 1, {error:errors[0]}))
}
let timer
onMounted(() => {
  load('recent')
  preferences()
  timer = setInterval(() => {now.value = new Date()},60000)
  window.addEventListener('wp:preferences', preferences)
  window.addEventListener('hashchange', preferences)
  window.addEventListener('resize',edges)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  clearTimeout(notification)
  window.removeEventListener('wp:preferences', preferences)
  window.removeEventListener('hashchange', preferences)
  window.removeEventListener('resize',edges)
})
</script>
<template>
  <div class="wp-wrap" @click="follow" @dragover="drag" @dragleave="leave" @drop.prevent="upload">
    <div v-if="dragging" class="wp-drop"><Upload/>{{ t('Loslaten om te uploaden naar Mijn bestanden') }}</div>
    <div class="wp-welcome">
      <div class="wp-greeting">
        <img v-if="navigation.mark" :src="navigation.mark" width="56" height="56" alt="" class="wp-home-logo">
        <div>
          <h2>{{ greeting }}</h2>
          <p>{{ date }}</p>
        </div>
      </div>
      <div class="wp-actions">
        <Popover class="wp-primary">
          <template #button><Plus/>{{ t('Nieuw') }}<ChevronDown :size="15"/></template>
          <button @click="show('folder',t('Nieuwe map'))"><FolderPlus/>{{ t('Map') }}</button>
          <button v-for="creator in home.creators" :key="creator.extension" @click="show(creator.extension, t('{type} maken', {type:creator.label}))">
            <FileIcon :type="kind({name:creator.extension})"/>{{ creator.label }}
          </button>
          <button @click="navigate('tasks','nieuw')"><ListChecks/>{{ t('Taak') }}</button>
          <button @click="navigate('planner','nieuw')"><PanelsTopLeft/>{{ t('Bord') }}</button>
          <button v-if="navigation.links.calendar" @click="navigate('bookings','nieuw')"><CalendarClock/>{{ t('Afspraaklink') }}</button>
          <a v-if="navigation.links.office"  :href="navigation.links.office"><ExternalLink/>{{ t('Meer in Office') }}</a>
        </Popover>
        <button class="wp-secondary" :disabled="uploading" :title="t('Uploaden naar Mijn bestanden')" @click="picker.click()">
          <Upload/>{{ uploading ? t('Bezig…') : t('Uploaden') }}
        </button>
        <input ref="picker" hidden type="file" multiple @change="upload">
        <button class="wp-mobile-settings wp-secondary" :title="t('Weergave')" :aria-label="t('Weergave')" @click="show('preferences',t('Weergave'))"><SlidersHorizontal/></button>
      </div>
    </div>

    <section v-if="settings.resume && picks.length" class="wp-resume" :aria-label="t('Verder werken')">
      <div class="wp-heading">
        <h3>{{ t('Verder werken') }}</h3>
        <div v-if="back || forward" class="wp-arrows">
          <button :disabled="!back" :aria-label="t('Vorige bestanden')" @click="slide(-1)"><ChevronLeft/></button>
          <button :disabled="!forward" :aria-label="t('Volgende bestanden')" @click="slide(1)"><ChevronRight/></button>
        </div>
      </div>
      <div ref="track" class="wp-track" @scroll.passive="edges">
        <Card v-for="file in picks" :key="file.id + file.etag" :file="file" :now="now" :busy="pending.has(file.id)" @favorite="favorite"/>
      </div>
    </section>

    <section class="wp-browser" :aria-label="t('Bestanden')">
      <div class="wp-heading">
        <h3>{{ t('Bestanden') }}</h3>
        <a class="wp-go" :href="filesUrl">{{ t('Alle bestanden') }} <ArrowRight/></a>
      </div>
      <div class="wp-tools">
        <div class="wp-tabs" role="group" :aria-label="t('Bestandslijsten')">
          <button v-for="view in views" :key="view.id" :aria-pressed="selected.id === view.id" @click="choose(view)">
            <component :is="view.icon"/>{{ view.title }}
          </button>
        </div>
        <div class="wp-display">
          <Popover class="wp-filter">
            <template #button><ListFilter/>{{ types[filter] || t('Bestandstype') }}<ChevronDown :size="14"/></template>
            <button @click="filter=''">{{ t('Alle typen') }} <Check v-if="!filter"/></button>
            <template v-for="(label,key) in types" :key="key">
              <button v-if="available.has(key)" @click="filter=key"><FileIcon :type="key"/>{{ label }}<Check v-if="filter===key"/></button>
            </template>
          </Popover>
          <div class="wp-switch" role="group" :aria-label="t('Bestandsweergave')">
            <button :aria-pressed="!grid" :aria-label="t('Lijst')" :title="t('Lijst')" @click="grid=false"><List/></button>
            <button :aria-pressed="grid" :aria-label="t('Tegels')" :title="t('Tegels')" @click="grid=true"><LayoutGrid/></button>
          </div>
        </div>
      </div>
      <div v-if="failed.has(selected.id)" class="wp-empty" role="alert">
        <Info/>{{ t('Bestanden laden is niet gelukt.') }}
        <button class="wp-secondary" @click="load(selected.id)">{{ t('Opnieuw proberen') }}</button>
      </div>
      <div v-else-if="loading.has(selected.id) && !records[selected.id]" class="wp-empty" role="status">{{ t('Bestanden laden…') }}</div>
      <div v-else-if="!visible.length" class="wp-empty" role="status">
        <component :is="selected.icon"/>
        {{ filter ? t('Geen bestanden van dit type.') : selected.empty }}
        <button v-if="filter" class="wp-secondary" @click="filter=''">{{ t('Alle typen') }}</button>
      </div>
      <div v-else-if="grid" class="wp-grid">
        <Card v-for="file in visible.slice(0,limit)" :key="file.id + file.etag" :file="file" :now="now" :busy="pending.has(file.id)" @favorite="favorite"/>
      </div>
      <div v-else class="wp-table" :class="{'wp-compact':settings.compact}" role="table" :aria-label="selected.title">
        <div class="wp-row wp-columns" role="row">
          <template v-for="[field,label] of [['name',t('Naam')],['path',t('Locatie')],['mtime',t('Gewijzigd')],['size',t('Grootte')]]" :key="field">
            <div role="columnheader" :class="'wp-col-'+field" :aria-sort="sortBy === field ? ascending ? 'ascending':'descending':undefined">
              <span v-if="field === 'path'">{{ label }}</span>
              <button v-else @click="sort(field)">
                {{ label }}<component :is="ascending?ArrowUp:ArrowDown" v-if="sortBy===field" :size="15"/>
              </button>
            </div>
          </template>
          <div role="columnheader" :aria-label="t('Acties')"></div>
        </div>
        <div v-for="file in visible.slice(0,limit)" :key="file.id" class="wp-row" role="row">
          <div role="cell" class="wp-col-name">
            <a :href="openFile(file.id)" :title="file.path">
              <FileIcon :type="kind(file)"/>
              <div><strong>{{ file.name }}</strong><small>{{ changed(file.mtime,now) }}</small></div>
            </a>
          </div>
          <div role="cell" class="wp-col-path"><a :href="openFolder(file)" :title="parent(file)">{{ locationName(file) }}</a></div>
          <div role="cell" class="wp-col-mtime" :title="new Date(file.mtime*1000).toLocaleString(locale)">{{ changed(file.mtime,now) }}</div>
          <div role="cell" class="wp-col-size">{{ file.folder ? '—' : fileSize(file.size) }}</div>
          <div role="cell" class="wp-row-actions">
            <button class="wp-star" :aria-label="t('Favoriet {name}', {name:file.name})" :aria-pressed="file.favorite"
              :title="file.favorite ? t('Uit favorieten verwijderen') : t('Toevoegen aan favorieten')" :disabled="pending.has(file.id)" @click="favorite(file)">
              <Star :fill="file.favorite ? 'currentColor':'none'"/>
            </button>
            <Popover :aria-label="t('Meer opties voor {name}', {name:file.name})" :title="t('Meer opties')">
              <template #button><Ellipsis/></template>
              <a :href="openFile(file.id)" target="_blank" rel="noopener"><ExternalLink/>{{ t('Openen in nieuw tabblad') }}</a>
              <a :href="openFolder(file)"><FolderOpen/>{{ t('Bestandslocatie openen') }}</a>
              <button @click="copy(file)"><Link2/>{{ t('Interne link kopiëren') }}</button>
              <WorkspaceAction v-if="!file.folder" kind="file" :name="file.name" :href="openFile(file.id)"/>
              <a :href="openFile(file.id)+'?openfile=false&opendetails=true'"><Info/>{{ t('Details en delen') }}</a>
              <a v-if="!file.folder" :href="davUrl(file.path)" :download="file.name"><Download/>{{ t('Downloaden') }}</a>
            </Popover>
          </div>
        </div>
      </div>
      <button v-if="visible.length > limit" class="wp-secondary wp-more" @click="limit+=20">{{ t('Meer tonen') }}<ChevronDown/></button>
      <a v-else-if="records[selected.id]?.more" class="wp-go wp-more" :href="filesUrl">{{ t('Verder in Bestanden') }}<ArrowRight/></a>
    </section>
  </div>

  <dialog ref="dialog" @keydown.esc.stop.prevent="!saving && dialog.close()" aria-labelledby="wp-title" @close="closed" @cancel="saving && $event.preventDefault()">
    <form @submit.prevent="submit">
      <div class="wp-heading">
        <h3 id="wp-title">{{ title }}</h3>
        <button type="button" :aria-label="t('Sluiten')" :disabled="saving" @click="dialog.close()"><X/></button>
      </div>
      <template v-if="mode==='preferences'">
        <label class="wp-checkbox"><input type="checkbox" v-model="draft.start" :disabled="saving">{{ t('OneSpace als startpagina na inloggen') }}</label>
        <label class="wp-checkbox"><input type="checkbox" v-model="draft.resume" :disabled="saving">{{ t('Verder werken tonen') }}</label>
        <label class="wp-checkbox"><input type="checkbox" v-model="draft.compact" :disabled="saving">{{ t('Compacte bestandslijst') }}</label>
        <label class="wp-checkbox"><input type="checkbox" v-model="draft.enabled" :disabled="saving">{{ t('OneSpace ook in andere apps gebruiken') }}</label>
        <label class="wp-checkbox"><input type="checkbox" v-model="draft.preload" :disabled="saving || !draft.enabled">{{ t('Veelgebruikte apps vooraf laden') }}</label>
        <p v-if="draft.preload&&draft.enabled">{{ t('Op een snelle verbinding kan OneSpace Start, Bestanden, Mail en Agenda alvast openen als je even niets doet.') }}</p>
        <p v-else>{{ t('Wissel via de vaste appbalk tussen je geopende apps. Je keuze geldt alleen voor jouw account.') }}</p>
      </template>
      <template v-else>
        <label for="wp-name">{{ mode==='copy' ? t('Alleen voor mensen met toegang') : t('Naam') }}</label>
        <div class="wp-input">
          <input ref="link" v-model="name" id="wp-name" required :readonly="saving || mode==='copy'" autocomplete="off">
          <span v-if="mode.startsWith('.') && !name.toLowerCase().endsWith(mode)">{{ mode }}</span>
        </div>
        <p v-if="mode!=='copy'">{{ t('Wordt opgeslagen in Mijn bestanden.') }}</p>
      </template>
      <p v-if="error" class="wp-error" role="alert">{{ error }}</p>
      <div class="wp-buttons">
        <button v-if="mode!=='copy'" type="button" :disabled="saving" @click="dialog.close()">{{ t('Annuleren') }}</button>
        <button class="wp-primary" type="submit" :disabled="saving">{{ mode==='preferences'?t('Opslaan'):mode==='copy'?t('Sluiten'):t('Maken') }}</button>
      </div>
    </form>
  </dialog>
  <div class="wp-notice" role="status" aria-live="polite">
    <template v-if="message">{{ message }}<button :aria-label="t('Melding sluiten')" @click="message=''"><X/></button></template>
  </div>
</template>
