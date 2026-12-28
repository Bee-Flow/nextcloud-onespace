<script setup>
import { computed, ref, onBeforeUnmount, watch } from 'vue'
import { CalendarDays, SlidersHorizontal, Upload, X } from '@lucide/vue'
import CreateMenu from './controls/CreateMenu.vue'
import { t, locale } from '../shared/i18n.js'
import { home, navigation } from '../shared/nextcloud.js'
import { themeId } from '../shared/theme.js'
import FileLibrary from './FileLibrary.vue'
import HomeDialog from './HomeDialog.vue'
import { useHomeFiles } from './useHomeFiles.js'
import { useHomePreference } from './useHomePreference.js'
import { useUpload } from './useUpload.js'

const props = defineProps({ active: Boolean })
const now = ref(new Date())
const showDay = useHomePreference('my-day')
const dayToggle = ref(null)
function closeDay() {
  showDay.value = false
  dayToggle.value.focus()
}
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
  theme: themeId(navigation.theme),
  enabled: navigation.enabled,
  preload: navigation.preload !== false,
  resume: home.resume,
  compact: home.compact,
  start: home.start,
})

const dialog = ref(null)
const library = useHomeFiles(tell)
const { views, reset, choose, follow, load, selected } = library
const { dragging, drag, leave, picker, upload, uploading } = useUpload(tell, () => {
  reset()
  choose(views[0])
})

// The same bundle can be opened in Tasks or Planner. A hidden Home
// should not fetch the account's recent documents or run its own clock.
function updateClock() {
  now.value = new Date()
}
watch(
  () => props.active,
  (active, previous, onCleanup) => {
    if (!active) return
    updateClock()
    load(selected.value.id)
    if (selected.value.id !== 'recent' && settings.value.resume) load('recent')
    const timer = setInterval(updateClock, 60000)
    document.addEventListener('visibilitychange', updateClock)
    onCleanup(() => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', updateClock)
    })
  },
  { immediate: true },
)
onBeforeUnmount(() => clearTimeout(notification))
</script>
<template>
  <div
    class="wp-wrap"
    :class="{ 'wp-with-day': showDay }"
    @click="follow"
    @dragover="drag"
    @dragleave="leave"
    @drop.prevent="upload"
  >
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
        <button
          ref="dayToggle"
          class="wp-secondary wp-day-toggle"
          :aria-expanded="showDay"
          :aria-controls="showDay ? 'wp-day' : undefined"
          @click="showDay = !showDay"
        >
          <CalendarDays />{{ t('Mijn dag') }}
        </button>
        <CreateMenu @create="(type, title) => dialog.show(type, title)" />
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

    <div class="wp-desk">
      <slot v-if="showDay" name="day" :now="now" :close="closeDay" />
      <FileLibrary :active="active" :now="now" :data="library" :settings="settings" @copy="dialog.copy($event)" />
    </div>
  </div>

  <HomeDialog ref="dialog" :settings="settings" @saved="settings = $event" @message="tell" @created="load('recent')" />
  <div class="wp-notice" role="status" aria-live="polite">
    <template v-if="message"
      >{{ message }}<button :aria-label="t('Melding sluiten')" @click="message = ''"><X /></button
    ></template>
  </div>
</template>
