<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import {
  CalendarClock,
  ListChecks,
  PanelsTopLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  FolderPlus,
  Info,
  LayoutGrid,
  List,
  ListFilter,
  Plus,
  SlidersHorizontal,
  Upload,
  X,
} from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { home, navigation } from '../shared/nextcloud.js'
import { navigate } from '../shared/navigate.js'
import Popover from '../shared/ActionPopover.vue'
import { filesUrl, kind, types } from './files.js'
import FileIcon from './FileIcon.vue'
import RecentFile from './RecentFile.vue'
import RecentFiles from './RecentFiles.vue'
import FileTable from './FileTable.vue'
import HomeDialog from './HomeDialog.vue'
import { useHomeFiles } from './useHomeFiles.js'
import { useUpload } from './useUpload.js'

const now = ref(new Date())
function greetingFor(hour) {
  if (hour < 6) return t('Goedenacht')
  if (hour < 12) return t('Goedemorgen')
  if (hour < 18) return t('Goedemiddag')
  return t('Goedenavond')
}
const greeting = computed(() => {
  const hello = greetingFor(now.value.getHours())
  const first = home.name?.trim().split(/\s/)[0]
  return first && !first.includes('@') ? t('{greeting}, {name}', { greeting: hello, name: first }) : hello
})
const date = computed(() =>
  now.value.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
)
const message = ref('')
let notification
function tell(text) {
  message.value = text
  clearTimeout(notification)
  notification = setTimeout(() => {
    message.value = ''
  }, 5500)
}
const settings = ref({
  enabled: navigation.enabled,
  preload: navigation.preload !== false,
  resume: home.resume,
  compact: home.compact,
  start: home.start,
})

const dialog = ref(null)
const {
  views,
  selected,
  records,
  loading,
  failed,
  pending,
  grid,
  filter,
  sortBy,
  ascending,
  limit,
  available,
  visible,
  picks,
  sort,
  load,
  choose,
  favorite,
  follow,
} = useHomeFiles(tell)
const { dragging, drag, leave, picker, upload, uploading } = useUpload(tell, () => choose(views[0]))

let timer
onMounted(() => {
  load('recent')
  timer = setInterval(() => {
    now.value = new Date()
  }, 60000)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  clearTimeout(notification)
})
</script>
<template>
  <div class="wp-wrap" @click="follow" @dragover="drag" @dragleave="leave" @drop.prevent="upload">
    <div v-if="dragging" class="wp-drop"><Upload />{{ t('Loslaten om te uploaden naar Mijn bestanden') }}</div>
    <div class="wp-welcome">
      <div class="wp-greeting">
        <img v-if="navigation.mark" :src="navigation.mark" width="56" height="56" alt="" class="wp-home-logo" />
        <div>
          <h2>{{ greeting }}</h2>
          <p>{{ date }}</p>
        </div>
      </div>
      <div class="wp-actions">
        <Popover class="wp-primary">
          <template #button><Plus />{{ t('Nieuw') }}<ChevronDown :size="15" /></template>
          <button @click="dialog.show('folder', t('Nieuwe map'))"><FolderPlus />{{ t('Map') }}</button>
          <button
            v-for="creator in home.creators"
            :key="creator.extension"
            @click="dialog.show(creator.extension, t('{type} maken', { type: creator.label }))"
          >
            <FileIcon :type="kind({ name: creator.extension })" />{{ creator.label }}
          </button>
          <button @click="navigate('tasks', 'nieuw')"><ListChecks />{{ t('Taak') }}</button>
          <button @click="navigate('planner', 'nieuw')"><PanelsTopLeft />{{ t('Bord') }}</button>
          <button v-if="navigation.links.calendar" @click="navigate('bookings', 'nieuw')">
            <CalendarClock />{{ t('Afspraaklink') }}
          </button>
          <a v-if="navigation.links.office" :href="navigation.links.office"
            ><ExternalLink />{{ t('Meer in Office') }}</a
          >
        </Popover>
        <button
          class="wp-secondary"
          :disabled="uploading"
          :title="t('Uploaden naar Mijn bestanden')"
          @click="picker.click()"
        >
          <Upload />{{ uploading ? t('Bezig…') : t('Uploaden') }}
        </button>
        <input ref="picker" hidden type="file" multiple @change="upload" />
        <button
          class="wp-mobile-settings wp-secondary"
          :title="t('Weergave')"
          :aria-label="t('Weergave')"
          @click="dialog.show('preferences', t('Weergave'))"
        >
          <SlidersHorizontal />
        </button>
      </div>
    </div>

    <RecentFiles
      v-if="settings.resume && picks.length"
      :picks="picks"
      :now="now"
      :pending="pending"
      @favorite="favorite"
    />
    <section class="wp-browser" :aria-label="t('Bestanden')">
      <div class="wp-heading">
        <h3>{{ t('Bestanden') }}</h3>
        <a class="wp-go" :href="filesUrl">{{ t('Alle bestanden') }} <ArrowRight /></a>
      </div>
      <div class="wp-tools">
        <div class="wp-tabs" role="group" :aria-label="t('Bestandslijsten')">
          <button v-for="view in views" :key="view.id" :aria-pressed="selected.id === view.id" @click="choose(view)">
            <component :is="view.icon" />{{ view.title }}
          </button>
        </div>
        <div class="wp-display">
          <Popover class="wp-filter">
            <template #button
              ><ListFilter />{{ types[filter] || t('Bestandstype') }}<ChevronDown :size="14"
            /></template>
            <button @click="filter = ''">{{ t('Alle typen') }} <Check v-if="!filter" /></button>
            <template v-for="(label, key) in types" :key="key">
              <button v-if="available.has(key)" @click="filter = key">
                <FileIcon :type="key" />{{ label }}<Check v-if="filter === key" />
              </button>
            </template>
          </Popover>
          <div class="wp-switch" role="group" :aria-label="t('Bestandsweergave')">
            <button :aria-pressed="!grid" :aria-label="t('Lijst')" :title="t('Lijst')" @click="grid = false">
              <List />
            </button>
            <button :aria-pressed="grid" :aria-label="t('Tegels')" :title="t('Tegels')" @click="grid = true">
              <LayoutGrid />
            </button>
          </div>
        </div>
      </div>
      <div v-if="failed.has(selected.id)" class="wp-empty" role="alert">
        <Info />{{ t('Bestanden laden is niet gelukt.') }}
        <button class="wp-secondary" @click="load(selected.id)">{{ t('Opnieuw proberen') }}</button>
      </div>
      <div v-else-if="loading.has(selected.id) && !records[selected.id]" class="wp-empty" role="status">
        {{ t('Bestanden laden…') }}
      </div>
      <div v-else-if="!visible.length" class="wp-empty" role="status">
        <component :is="selected.icon" />
        {{ filter ? t('Geen bestanden van dit type.') : selected.empty }}
        <button v-if="filter" class="wp-secondary" @click="filter = ''">{{ t('Alle typen') }}</button>
      </div>
      <div v-else-if="grid" class="wp-grid">
        <RecentFile
          v-for="file in visible.slice(0, limit)"
          :key="file.id + file.etag"
          :file="file"
          :now="now"
          :busy="pending.has(file.id)"
          @favorite="favorite"
        />
      </div>

      <FileTable
        v-else
        :items="visible.slice(0, limit)"
        :compact="settings.compact"
        :label="selected.title"
        :sort-by="sortBy"
        :ascending="ascending"
        :pending="pending"
        :now="now"
        @sort="sort"
        @favorite="favorite"
        @copy="dialog.copy($event)"
      />
      <button v-if="visible.length > limit" class="wp-secondary wp-more" @click="limit += 20">
        {{ t('Meer tonen') }}<ChevronDown />
      </button>
      <a v-else-if="records[selected.id]?.more" class="wp-go wp-more" :href="filesUrl"
        >{{ t('Verder in Bestanden') }}<ArrowRight
      /></a>
    </section>
  </div>

  <HomeDialog ref="dialog" :settings="settings" @saved="settings = $event" @message="tell" @created="load('recent')" />
  <div class="wp-notice" role="status" aria-live="polite">
    <template v-if="message"
      >{{ message }}<button :aria-label="t('Melding sluiten')" @click="message = ''"><X /></button
    ></template>
  </div>
</template>
