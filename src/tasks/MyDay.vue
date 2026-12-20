<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RefreshCw, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { dateISO, dueText } from '../shared/dates.js'
import { navigate } from '../shared/navigate.js'
import { taskDraft } from '../shared/task-draft.js'
import DayStrip from './DayStrip.vue'
import DaySchedule from './DaySchedule.vue'
import DayTasks from './DayTasks.vue'
import { useDaySchedule } from './useDaySchedule.js'

const props = defineProps({ active: Boolean, data: Object, now: Date })
defineEmits(['close'])
const visible = ref(!document.hidden)
const active = computed(() => props.active && visible.value)
const today = computed(() => dateISO(props.now))
const selected = ref(today.value)
const { available, items, loading, failed, refresh } = useDaySchedule(active, selected)
const { busy, refreshing, errors, intent } = props.data
const canCreate = computed(() => !errors.dav && !props.data.loading.value && !busy.has('new'))
function addTask(title) {
  if (!canCreate.value) return
  intent.value = { ...taskDraft({ title }), due: selected.value }
  navigate('tasks')
}
let lastRead = 0
function reload() {
  if (!active.value || busy.size || refreshing.value || loading.value) return
  lastRead = Date.now()
  refresh()
  props.data.refresh()
}

watch(today, () => {
  selected.value = today.value
})
watch(
  active,
  (show) => {
    if (!show) props.data.pause('day')
    else {
      lastRead = Date.now()
      props.data.activate('day')
    }
  },
  { immediate: true },
)
watch(
  () => props.now,
  () => {
    if (Date.now() - lastRead >= 300000) reload()
  },
)
function visibility() {
  visible.value = !document.hidden
}
// A docked extension can leave as little room as a phone. Keep the
// next event and the first task in sight above the document previews.
const compact = ref(false)
let resize
onMounted(() => {
  document.addEventListener('visibilitychange', visibility)
  resize = new ResizeObserver(([entry]) => {
    compact.value = entry.contentRect.width < 660
  })
  resize.observe(document.getElementById('onespace-home'))
})
onBeforeUnmount(() => {
  resize?.disconnect()
  props.data.pause('day')
  document.removeEventListener('visibilitychange', visibility)
})
</script>
<template>
  <aside id="wp-day" :aria-label="t('Mijn dag')">
    <div class="wp-day-top">
      <h3 aria-live="polite">{{ dueText(selected, today) }}</h3>
      <button
        :disabled="loading || refreshing || busy.size > 0"
        :aria-label="t('Mijn dag vernieuwen')"
        :title="t('Vernieuwen')"
        @click="reload"
      >
        <RefreshCw :size="16" />
      </button>
      <button :aria-label="t('Mijn dag sluiten')" :title="t('Sluiten')" @click="$emit('close')"><X /></button>
    </div>
    <div class="wp-day-body">
      <DayStrip v-model="selected" :today="today" />
      <div class="wp-day-sections">
        <DaySchedule
          v-if="available"
          :items="items"
          :limit="compact ? 1 : 3"
          :can-create="canCreate"
          @follow="addTask"
          :date="selected"
          :now="now"
          :failed="failed"
          :loading="loading"
          @retry="refresh"
        />
        <DayTasks
          :can-create="canCreate"
          @create="addTask()"
          :data="data"
          :limit="compact && available ? 1 : 4"
          :date="selected"
          :today="today"
          @retry="reload"
        />
      </div>
    </div>
  </aside>
</template>
