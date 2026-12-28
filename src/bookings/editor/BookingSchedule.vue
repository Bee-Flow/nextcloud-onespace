<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { computed, nextTick } from 'vue'
import { CalendarRange, Clock3, Copy, Plus, X } from '@lucide/vue'
import { eligibleDays } from '../availability.js'
import { asDate, dayKey, days, nowIn, weekdayText, zoneName } from '../dates.js'

const props = defineProps({ draft: { type: Object, required: true } })
const periods = { weekly: t('Elke week'), range: t('Periode'), single: t('Eén datum') }
const d = props.draft
const today = computed(() => nowIn(d.zone).startOf('day'))
const zones = computed(() =>
  [
    ...new Set([d.zone, 'UTC', ...(Intl.supportedValuesOf?.('timeZone') || ['Europe/Amsterdam', 'Europe/Brussels'])]),
  ].sort(),
)
const choices = computed(() => [...new Set([5, 10, 15, 20, 30, 60, d.increment])].sort((a, b) => a - b))
const shown = computed(() => {
  if (d.period === 'single' && !d.from) return []
  const keys = eligibleDays(d)
  return keys.map((key) => days.find(([k]) => k === key))
})
const paused = new Map()

function switchPeriod(type) {
  if (type === d.period) return
  d.period = type
  if (type === 'weekly') {
    d.from = ''
    d.until = ''
    d.horizon ??= 30
  } else {
    d.horizon = null
    if (!d.from) d.from = today.value.plus({ days: 1 }).toISODate()
    if (type === 'single') setSingle(d.from)
    else if (!d.until || d.until <= d.from) d.until = asDate(d.from, d.zone).plus({ days: 13 }).toISODate()
  }
}

function setSingle(date) {
  const previous = dayKey(asDate(d.from, d.zone))
  d.from = date
  d.until = date
  const day = dayKey(asDate(date, d.zone))
  if (!day) return
  if (previous && day !== previous && d.slots[previous].length)
    d.slots[day] = d.slots[previous].map((slot) => ({ ...slot }))
  if (!d.slots[day].length) append(day)
}

function toggle(key) {
  if (d.slots[key].length) {
    paused.set(key, d.slots[key])
    d.slots[key] = []
  } else if (paused.has(key)) {
    d.slots[key] = paused.get(key)
  } else append(key)
}

function append(key) {
  const slots = d.slots[key]
  const last = slots.at(-1)?.to
  if (!last) return slots.push({ from: '09:00', to: '17:00' })
  const [hour, minute] = last.split(':').map(Number)
  const begin = (hour + 1) * 60 + minute
  const stop = Math.min(begin + 240, 24 * 60 - d.increment)
  const fmt = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
  slots.push(stop - begin >= d.length ? { from: fmt(begin), to: fmt(stop) } : { from: '', to: '' })
}

function changeRange(event, key, index) {
  const group = event.currentTarget.closest('.bk-window')
  const slots = d.slots[key]
  if (index === undefined) append(key)
  else slots.splice(index, 1)
  // The add/remove button can disappear. Continue at the new or adjacent time.
  const target = Math.min(index ?? slots.length - 1, slots.length - 1)
  nextTick(() => group?.querySelectorAll('.bk-range')[target]?.querySelector('input')?.focus())
}

const workdays = computed(() => shown.value.filter(([key]) => !['SA', 'SU'].includes(key)))
function copyTimes() {
  const [[first], ...others] = workdays.value
  for (const [k] of others) d.slots[k] = d.slots[first].map((s) => ({ ...s }))
}
</script>
<template>
  <div class="bk-form-row">
    <div class="bk-field">
      <span>{{ t('Beschikbaar op') }}</span>
      <div class="bk-options" role="group" :aria-label="t('Boekingsperiode')">
        <button
          v-for="(label, key) in periods"
          :key="key"
          type="button"
          :aria-pressed="d.period === key"
          @click="switchPeriod(key)"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <label class="bk-field"
      >{{ t('Tijdzone') }}
      <select v-model="d.zone">
        <option v-for="zone of zones" :key="zone" :value="zone">{{ zoneName(zone) }}</option>
      </select>
    </label>
  </div>
  <div v-if="d.period === 'range'" class="bk-form-row">
    <label class="bk-field"
      >{{ t('Vanaf') }}
      <input v-model="d.from" type="date" :max="d.until || undefined" />
    </label>
    <label class="bk-field"
      >{{ t('Tot en met') }}
      <input v-model="d.until" type="date" :min="d.from || today.toISODate()" />
    </label>
  </div>
  <label v-else-if="d.period === 'single'" class="bk-field"
    >{{ t('Datum') }}
    <input type="date" :value="d.from" :min="today.toISODate()" @change="setSingle($event.target.value)" />
  </label>
  <section class="bk-windows">
    <div class="bk-between">
      <h3><CalendarRange />{{ t('Tijdvakken') }}</h3>
      <button
        v-if="workdays.length > 1 && d.slots[workdays[0][0]].length"
        type="button"
        class="bk-text"
        @click="copyTimes"
      >
        <Copy />{{ t('{day} naar alle werkdagen', { day: workdays[0][1] }) }}
      </button>
    </div>
    <div v-for="[key, name, weekday] in shown" :key="key" class="bk-window">
      <label v-if="d.period !== 'single'" class="bk-check">
        <input type="checkbox" :checked="!!d.slots[key].length" @change="toggle(key)" />{{ name }}
      </label>
      <strong v-else>{{ weekdayText(asDate(d.from, d.zone)) }}</strong>
      <div v-if="d.slots[key].length">
        <div v-for="(slot, n) in d.slots[key]" :key="n" class="bk-range">
          <input
            v-model="slot.from"
            type="time"
            :aria-label="t('{day} begintijd {index}', { day: name, index: n + 1 })"
            step="60"
          />
          <span>–</span>
          <input
            v-model="slot.to"
            type="time"
            :aria-label="t('{day} eindtijd {index}', { day: name, index: n + 1 })"
            step="60"
          />
          <button
            v-if="d.slots[key].length > 1"
            type="button"
            class="bk-icon bk-flat"
            :title="t('Tijdvak verwijderen')"
            :aria-label="t('Tijdvak {index} op {weekday} verwijderen', { index: n + 1, weekday })"
            @click="changeRange($event, key, n)"
          >
            <X />
          </button>
          <button
            v-if="n === d.slots[key].length - 1"
            type="button"
            class="bk-icon bk-flat"
            :title="t('Tijdvak toevoegen')"
            :aria-label="t('Tijdvak toevoegen op {weekday}', { weekday })"
            @click="changeRange($event, key)"
          >
            <Plus />
          </button>
        </div>
      </div>
      <span v-else>{{ t('Niet beschikbaar') }}</span>
    </div>
  </section>
  <label class="bk-field"
    ><span><Clock3 />{{ t('Starttijd om de') }}</span>
    <select v-model="d.increment">
      <option v-for="option of choices" :key="option" :value="option">
        {{ t('{count} minuten', { count: option }) }}
      </option>
    </select>
    <small>{{
      t('Laat je tijdvakken aansluiten op dit interval. Kies bijvoorbeeld 15 minuten voor 09:15 tot 11:45.')
    }}</small>
  </label>
</template>
