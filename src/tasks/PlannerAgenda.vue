<script setup>
import { computed, onBeforeUnmount, onMounted, ref, toRef, watch } from 'vue'
import { CalendarDays, ChevronDown, ChevronUp } from '@lucide/vue'
import { n, t } from '../shared/i18n.js'
import DaySchedule from './DaySchedule.vue'
import { useDaySchedule } from './useDaySchedule.js'

const props = defineProps({ active: Boolean, date: String, canCreate: Boolean })
defineEmits(['follow'])
const expanded = ref(false)
const visible = ref(!document.hidden)
const active = computed(() => props.active && visible.value)
const date = toRef(props, 'date')
const now = ref(new Date())
const { available, items, loading, failed, refresh: fetchSchedule } = useDaySchedule(active, date)
const summary = computed(() => {
  if (loading.value) return t('Agenda laden…')
  if (failed.value) return t('Niet alle afspraken konden worden geladen.')
  return n('{count} afspraak', '{count} afspraken', items.value.length)
})

let lastRead
function refresh() {
  if (!available || !active.value || loading.value) return
  lastRead = Date.now()
  fetchSchedule()
}
defineExpose({ refresh })

function visibility() {
  visible.value = !document.hidden
}
onMounted(() => document.addEventListener('visibilitychange', visibility))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', visibility))

// Hidden panes stop ticking. The schedule hook also cancels their pending
// calendar reads and checks access again when this view returns.
watch(
  [active, date],
  ([show], previous, onCleanup) => {
    if (!show || !available) return
    now.value = new Date()
    lastRead = now.value.getTime()
    const clock = setInterval(() => {
      now.value = new Date()
      if (now.value.getTime() - lastRead >= 300000) refresh()
    }, 60000)
    onCleanup(() => clearInterval(clock))
  },
  { immediate: true },
)
</script>
<template>
  <div v-if="available" id="wt-agenda" class="wt-agenda">
    <button
      type="button"
      class="wt-agenda-toggle"
      aria-controls="wt-agenda-events"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <CalendarDays />{{ t('Agenda') }}
      <span :title="summary">{{ summary }}</span>
      <component :is="expanded ? ChevronUp : ChevronDown" />
    </button>
    <DaySchedule
      id="wt-agenda-events"
      :items="items"
      :limit="items.length"
      :can-create="canCreate"
      :date="date"
      :now="now"
      :failed="failed"
      :loading="loading"
      @retry="refresh"
      @follow="$emit('follow', $event)"
    />
  </div>
</template>
