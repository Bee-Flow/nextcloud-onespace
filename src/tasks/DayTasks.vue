<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { ArrowRight, Check, ChevronDown, ChevronUp, Columns3, LockKeyhole, Plus, Star, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { day } from '../shared/dates.js'
import { navigate } from '../shared/navigate.js'
import { dayTasks } from './day-tasks.js'
import TaskFileShortcut from './TaskFileShortcut.vue'
import { important } from './task-groups.js'
import { useTaskFeedback } from './useTaskFeedback.js'

const props = defineProps({ data: Object, limit: Number, date: String, today: String, canCreate: Boolean })
defineEmits(['retry', 'create'])
const { tasks, busy, loading, refreshing, errors, intent, markers } = props.data
const { notice, problematic, undo, dismiss, change, reverse } = useTaskFeedback(props.data)
const expanded = ref(false)
const list = ref(null)
const all = ref(null)
const items = computed(() => dayTasks(tasks.value.filter(props.data.available), props.date, props.today))
const rows = computed(() => (expanded.value ? items.value : items.value.slice(0, props.limit)))
function open(task) {
  if (task.boardId) return navigate('planner', task.path)
  intent.value = { key: task.key }
  navigate('tasks')
}
async function complete(task, event) {
  const button = event.currentTarget
  const focused = document.activeElement === button
  const index = rows.value.indexOf(task)
  if (refreshing.value || !props.data.available(task) || !tasks.value.includes(task)) return
  if (!(await change(task, { done: true }))) return
  await nextTick()
  if (!focused || document.activeElement !== document.body) return
  const buttons = list.value?.querySelectorAll('li .wp-day-open')
  const target = buttons?.[index] || buttons?.[index - 1] || all.value
  target?.focus({ preventScroll: true })
}
watch(
  () => props.date,
  () => {
    expanded.value = false
    dismiss()
  },
)
</script>
<template>
  <section class="wp-day-tasks" :aria-label="t('Mijn taken')" :aria-busy="refreshing">
    <div class="wp-day-label">
      <button ref="all" @click="navigate('tasks')">{{ t('Mijn taken') }}<ArrowRight :size="16" /></button>
      <button
        class="wp-day-add"
        :disabled="!canCreate"
        :title="t('Taak toevoegen')"
        :aria-label="t('Taak toevoegen')"
        @click="$emit('create')"
      >
        <Plus />
      </button>
    </div>
    <p v-if="loading" class="wp-day-info" role="status">{{ t('Taken laden…') }}</p>
    <p v-else-if="errors.planner || errors.dav" class="wp-day-info" role="status">
      {{ [errors.dav, errors.planner].filter(Boolean).join(' ') }}
      <button :disabled="refreshing" @click="$emit('retry')">{{ t('Opnieuw proberen') }}</button>
    </p>
    <p v-else-if="!rows.length" class="wp-day-info">{{ t('Geen open taken voor deze dag.') }}</p>
    <ul v-if="!loading && rows.length" ref="list">
      <li v-for="task in rows" :key="task.key" class="wp-day-task">
        <button
          v-if="!task.boardId && !task.readOnly"
          class="wp-day-check"
          :aria-label="t('Voltooi {title}', { title: task.title })"
          :aria-pressed="!!markers.get(task.key)?.done"
          :disabled="busy.has(task.key) || refreshing"
          @click="complete(task, $event)"
        >
          <Check :size="16" />
        </button>
        <button
          class="wp-day-open"
          :disabled="busy.has(task.key)"
          :title="task.boardId ? t('Open kaart in Planner') : task.title"
          @click="open(task)"
        >
          <span v-if="task.boardId || task.readOnly" class="wp-day-symbol"
            ><component :is="task.boardId ? Columns3 : LockKeyhole" :size="18"
          /></span>
          <span class="wp-day-copy">
            <strong dir="auto">{{ task.title }}</strong>
            <small>
              <b v-if="task.due && task.due < today" class="wp-day-late">{{ t('Te laat') }} · {{ day(task.due) }}</b>
              {{ task.source }}
            </small>
          </span>
          <Star v-if="important(task)" :size="15" :aria-label="t('Belangrijk')" />
        </button>
        <TaskFileShortcut v-if="task.url" :item="task" />
      </li>
    </ul>
    <button
      v-if="!loading && items.length > limit"
      class="wp-day-more"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? t('Minder tonen') : t('Alle taken ({count})', { count: items.length }) }}
      <component :is="expanded ? ChevronUp : ChevronDown" :size="16" />
    </button>
    <div class="wp-day-feedback" :class="{ 'wp-day-error': problematic }" role="status">
      <template v-if="notice">
        <span>{{ notice }}</span>
        <div v-if="undo" class="wp-day-feedback-actions">
          <button type="button" @click="reverse">{{ t('Ongedaan maken') }}</button>
          <button type="button" :aria-label="t('Sluiten')" @click="dismiss"><X :size="16" /></button>
        </div>
      </template>
    </div>
  </section>
</template>
