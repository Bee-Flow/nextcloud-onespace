<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RefreshCw, X } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { addDays, dateISO, dueText, noon } from '../shared/dates.js'
import { navigate } from '../shared/navigate.js'
import { taskDraft } from '../shared/task-draft.js'
import DaySchedule from './DaySchedule.vue'
import DayTasks from './DayTasks.vue'
import { useDaySchedule } from './useDaySchedule.js'

const props = defineProps({ active: Boolean, data: Object, now: Date })
defineEmits(['close'])
const visible = ref(!document.hidden)
const active = computed(() => props.active && visible.value)
const today = computed(() => dateISO(props.now))
const selected = ref(today.value)
const dates = computed(() => {
  const day = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const number = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const label = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today.value, index)
    const value = noon(date)
    return {
      date,
      day: day.format(value).replace(/\.$/, ''),
      number: number.format(value),
      month: month.format(value),
      label: label.format(value),
    }
  })
})

// Keep a single tab stop for the week. Arrow keys follow the visual order.
function moveDate(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const group = event.currentTarget
  const step = group.matches(':dir(rtl)') ? -1 : 1
  const buttons = [...group.querySelectorAll('button')]
  const current = buttons.indexOf(event.target)
  const target = {
    ArrowLeft: current - step,
    ArrowRight: current + step,
    ArrowUp: current - 1,
    ArrowDown: current + 1,
    Home: 0,
    End: buttons.length - 1,
  }
  if (current < 0 || !Object.hasOwn(target, event.key)) return
  event.preventDefault()
  const index = (target[event.key] + buttons.length) % buttons.length
  buttons[index].focus()
  selected.value = dates.value[index].date
}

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
      <div class="wp-days" role="radiogroup" @keydown="moveDate" :aria-label="t('Een dag kiezen')">
        <button
          v-for="d in dates"
          :key="d.date"
          :aria-label="[d.day, d.number, d.month].join(' ')"
          :title="d.label"
          role="radio"
          :aria-checked="selected === d.date"
          :tabindex="selected === d.date ? 0 : -1"
          :aria-current="d.date === today ? 'date' : undefined"
          @click="selected = d.date"
        >
          <span>{{ d.day + ' ' }}</span><strong>{{ d.number }}</strong>
        </button>
      </div>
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
