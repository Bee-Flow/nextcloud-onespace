<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref } from 'vue'
import { t, locale } from '../../shared/i18n.js'
import { days, noon } from '../../shared/dates.js'
import { usePlan } from '../model.js'

const props = defineProps({ dates: { type: Array, required: true } })
const p = usePlan()
const strip = ref(null)
const cursor = ref(p.today)
const active = computed(() => (props.dates.includes(cursor.value) ? cursor.value : props.dates[0]))

const monthYear = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' })
const headers = computed(() =>
  props.dates.map((date, index) => {
    const value = noon(date)
    const weekday = days[index % 7]
    const number = value.getDate()
    // Keep the visible weekday and number together even in month-first locales.
    const text = `${weekday} ${number} ${monthYear.format(value)}`
    const label = p.edit ? t('Nieuwe kaart op {date}', { date: text }) : text
    return { date, weekday, number, label }
  }),
)

function reveal(date) {
  cursor.value = date
  const index = props.dates.indexOf(active.value)
  strip.value.children[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
defineExpose({ reveal })

function navigate(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  const { key } = event
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return
  event.preventDefault()
  const forward = getComputedStyle(strip.value).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
  const step = key === forward ? 1 : -1
  const index = props.dates.indexOf(active.value)
  const last = props.dates.length - 1
  const next = key === 'Home' ? 0 : key === 'End' ? last : index + step
  strip.value.children[next]?.focus()
}
</script>

<template>
  <div
    ref="strip"
    class="pl-chart-grid"
    :role="p.edit ? 'toolbar' : undefined"
    :aria-label="p.edit ? t('Nieuwe kaart') : undefined"
    @keydown="navigate"
  >
    <button
      type="button"
      v-for="({ date, weekday, number, label }, i) in headers"
      :key="date"
      :class="{ 'pl-today': date === p.today, 'pl-weekend': i % 7 > 4 }"
      :disabled="!p.edit"
      :aria-current="date === p.today ? 'date' : undefined"
      :tabindex="p.edit && date === active ? 0 : -1"
      :title="label"
      :aria-label="label"
      @focus="cursor = date"
      @click="p.addCard({ start: date, due: date })"
    >
      {{ weekday }} <strong>{{ number }}</strong>
    </button>
  </div>
</template>
