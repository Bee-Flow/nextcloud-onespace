<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Globe2 } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { capital, days, zoneName } from './dates.js'

const props = defineProps({
  month: { type: Object, required: true },
  today: { type: Object, required: true },
  forwardLimit: Object,
  cells: { type: Array, required: true },
  selected: { type: String, required: true },
  zone: { type: String, required: true },
})
const emit = defineEmits(['choose', 'move-month'])
const grid = ref(null)
const heading = ref(null)
const cursor = ref('')
const enabled = computed(() => props.cells.filter((cell) => cell?.enabled))
const inTabOrder = computed(() => {
  const dates = enabled.value.map((cell) => cell.iso)
  if (dates.includes(cursor.value)) return cursor.value
  return dates.includes(props.selected) ? props.selected : dates[0]
})
const keys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])

watch(
  () => props.selected,
  () => {
    cursor.value = ''
  },
)

function focusDate(iso = inTabOrder.value) {
  const button = iso && grid.value?.querySelector(`button[data-date="${iso}"]:enabled`)
  const target = button || heading.value
  target?.focus()
}

function changeMonth(event, delta) {
  const button = event.currentTarget
  const wasFocused = document.activeElement === button
  emit('move-month', delta)
  nextTick(() => {
    if (wasFocused && button.disabled) focusDate()
  })
}

function targetForKey(key, index, rtl) {
  const dates = enabled.value
  const day = dates[index].date.day
  switch (key) {
    case 'Home':
      return dates[0]
    case 'End':
      return dates.at(-1)
    case 'ArrowLeft':
      return dates[index + (rtl ? 1 : -1)]
    case 'ArrowRight':
      return dates[index + (rtl ? -1 : 1)]
    case 'ArrowUp':
      return dates.findLast((cell) => cell.date.day <= day - 7)
    case 'ArrowDown':
      return dates.find((cell) => cell.date.day >= day + 7)
  }
}

function onDateKey(event, iso) {
  if (!keys.has(event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const index = enabled.value.findIndex((date) => date.iso === iso)
  if (index < 0) return
  event.preventDefault()
  const rtl = getComputedStyle(grid.value).direction === 'rtl'
  const target = targetForKey(event.key, index, rtl)
  if (target) focusDate(target.iso)
}

defineExpose({ focusDate })
</script>

<template>
  <section class="bk-month" :aria-label="t('Boekingskalender')">
    <div class="bk-month-bar">
      <h3 ref="heading" aria-live="polite" tabindex="-1">
        {{ capital(month.toLocaleString({ month: 'long', year: 'numeric' })) }}
      </h3>
      <div class="bk-inline">
        <button
          type="button"
          class="bk-icon bk-flat"
          :aria-label="t('Vorige maand')"
          :disabled="month <= today.startOf('month')"
          @click="changeMonth($event, -1)"
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          class="bk-icon bk-flat"
          :aria-label="t('Volgende maand')"
          :disabled="forwardLimit && month >= forwardLimit"
          @click="changeMonth($event, 1)"
        >
          <ChevronRight />
        </button>
      </div>
    </div>
    <div
      ref="grid"
      class="bk-grid"
      role="group"
      :aria-label="t('Kies een datum om vrije tijden te bekijken')"
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home End"
    >
      <span v-for="[key, , , short] in days" :key="key" class="bk-day-name" aria-hidden="true">{{ short }}</span>
      <template v-for="(item, index) in cells" :key="item?.iso || index">
        <button
          v-if="item"
          type="button"
          :disabled="!item.enabled"
          :tabindex="item.iso === inTabOrder ? 0 : -1"
          :aria-pressed="selected === item.iso"
          :aria-label="item.label"
          :aria-current="item.iso === today.toISODate() ? 'date' : undefined"
          :data-date="item.iso"
          @focus="cursor = item.iso"
          @keydown="onDateKey($event, item.iso)"
          @click="emit('choose', item.date)"
        >
          {{ item.date.day }}
        </button>
        <span v-else />
      </template>
    </div>
    <p class="bk-meta"><Globe2 />{{ zoneName(zone) }}</p>
  </section>
</template>
