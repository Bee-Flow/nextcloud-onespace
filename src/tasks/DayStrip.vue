<script setup>
import { computed } from 'vue'
import { t, locale } from '../shared/i18n.js'
import { addDays, noon } from '../shared/dates.js'

const props = defineProps({ today: { type: String, required: true } })
const selected = defineModel({ type: String, required: true })
const dates = computed(() => {
  const day = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const number = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const label = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(props.today, index)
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
</script>
<template>
  <div class="wp-days" role="radiogroup" @keydown="moveDate" :aria-label="t('Een dag kiezen')">
    <button
      v-for="d in dates"
      type="button"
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
</template>
