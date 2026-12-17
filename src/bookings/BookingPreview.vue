<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n } from '../shared/i18n.js'
import { computed, ref, watch } from 'vue'
import { CalendarOff, ChevronLeft, ChevronRight, Clock3, Globe2, RefreshCw } from '@lucide/vue'
import { available, failure } from './api.js'
import {
  asDate,
  asTime,
  capital,
  displayTime,
  days,
  firstScheduled,
  getZone,
  isExpired,
  isScheduled,
  nowIn,
  weekdayText,
  zoneName,
} from './model.js'

const props = defineProps({ config: { type: Object, required: true }, active: Boolean })
const zone = computed(() => getZone(props.config))
const today = ref(nowIn(zone.value).startOf('day'))
const month = ref(today.value.startOf('month'))
const selected = ref('')
const busy = ref(false)
const slots = ref([])
const error = ref('')
const refresh = ref(0)
const selectedDate = computed(() => asDate(selected.value, zone.value))
let loaded = ''

function choose(day) {
  selected.value = day?.toISODate() || ''
  month.value = (day || today.value).startOf('month')
}
watch(
  () => props.config,
  (config, previous) => {
    today.value = nowIn(zone.value).startOf('day')
    if (previous?.id === config.id && getZone(previous) === zone.value && isScheduled(config, selectedDate.value))
      return
    choose(firstScheduled(config))
  },
  { immediate: true },
)
watch(
  () => props.active,
  (active) => {
    if (!active) return
    today.value = nowIn(zone.value).startOf('day')
    if (!isScheduled(props.config, selectedDate.value)) choose(firstScheduled(props.config))
  },
)

const forwardLimit = computed(() => {
  const c = props.config
  const stop = Math.min(c.end || Infinity, c.futureLimit ? Date.now() / 1000 + c.futureLimit : Infinity)
  return isFinite(stop) ? asTime(stop - 1, zone.value).startOf('month') : null
})
const cells = computed(() => {
  const list = []
  const start = month.value
  for (let i = 1; i < start.weekday; i++) list.push(null)
  for (let j = 0; j < start.daysInMonth; j++) {
    const day = start.plus({ days: j })
    list.push({ date: day, iso: day.toISODate(), label: weekdayText(day), enabled: isScheduled(props.config, day) })
  }
  return list
})
function moveMonth(delta) {
  month.value = month.value.plus({ months: delta })
  selected.value = cells.value.find((cell) => cell?.enabled)?.iso || ''
}
const next = computed(() =>
  firstScheduled(
    props.config,
    selectedDate.value.isValid ? selectedDate.value.plus({ days: 1 }) : month.value.plus({ months: 1 }),
  ),
)
watch(
  [() => props.active, () => props.config, selected, refresh],
  async ([active, config, date], previous, onCleanup) => {
    if (!active || !date) {
      busy.value = false
      return
    }
    let current = true
    onCleanup(() => {
      current = false
    })
    busy.value = true
    error.value = ''
    // Keep the current day visible while refreshing after a switch to Mail
    // or Agenda. Never show another link's or another day's cached times.
    const key = [config.id, date, getZone(config)].join('/')
    if (loaded !== key) slots.value = []
    try {
      const data = await available(config, date)
      // Calendar keeps PHP array keys for occupied slots. Gaps serialize as a JSON object.
      if (current) {
        slots.value = Object.values(data)
        loaded = key
      }
    } catch (e) {
      if (current) error.value = failure(e, t('De vrije tijden konden niet worden opgehaald.'))
    } finally {
      if (current) busy.value = false
    }
  },
  { immediate: true },
)
</script>
<template>
  <div class="bk-preview">
    <section class="bk-month" :aria-label="t('Boekingskalender')">
      <div class="bk-month-bar">
        <h3 aria-live="polite">{{ capital(month.toLocaleString({ month: 'long', year: 'numeric' })) }}</h3>
        <div class="bk-inline">
          <button
            class="bk-icon bk-flat"
            :aria-label="t('Vorige maand')"
            :disabled="month <= today.startOf('month')"
            @click="moveMonth(-1)"
          >
            <ChevronLeft />
          </button>
          <button
            class="bk-icon bk-flat"
            :aria-label="t('Volgende maand')"
            :disabled="forwardLimit && month >= forwardLimit"
            @click="moveMonth(1)"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div class="bk-grid" role="group" :aria-label="t('Kies een datum om vrije tijden te bekijken')">
        <span v-for="[key, , , short] in days" :key="key" class="bk-day-name">{{ short }}</span>
        <template v-for="(item, i) in cells" :key="i">
          <button
            v-if="item"
            :disabled="!item.enabled"
            :aria-pressed="selected === item.iso"
            :aria-label="item.label"
            :aria-current="item.iso === today.toISODate() ? 'date' : undefined"
            :data-date="item.iso"
            @click="choose(item.date)"
          >
            {{ item.date.day }}
          </button>
          <span v-else />
        </template>
      </div>
      <p class="bk-meta"><Globe2 />{{ zoneName(zone) }}</p>
    </section>
    <section class="bk-times" aria-live="polite" :aria-busy="busy" :aria-label="t('Vrije begintijden')">
      <div class="bk-month-bar">
        <h3>{{ selected ? weekdayText(selectedDate) : t('Geen vrije dagen') }}</h3>
        <button
          v-if="selected"
          class="bk-flat bk-icon"
          :aria-label="t('Vrije tijden verversen')"
          :title="t('Vrije tijden verversen')"
          @click="refresh++"
        >
          <RefreshCw :class="{ 'bk-spin': busy }" />
        </button>
      </div>
      <template v-if="!selected || (!busy && !slots.length && !error)">
        <div class="bk-empty-hours">
          <CalendarOff />
          <p>
            {{
              isExpired(config)
                ? t('De boekingsperiode is voorbij.')
                : selected
                  ? t('Er zijn op deze dag geen vrije tijden.')
                  : t('Er zijn deze maand geen tijden ingesteld binnen de boekingsperiode.')
            }}
          </p>
          <button v-if="next" @click="choose(next)">{{ weekdayText(next) }} <ChevronRight /></button>
        </div>
      </template>
      <p v-else-if="busy && !slots.length" class="bk-meta"><Clock3 />{{ t('Vrije tijden ophalen…') }}</p>
      <div v-else-if="error" class="bk-empty-hours">
        <p>{{ error }}</p>
        <button @click="refresh++">{{ t('Opnieuw proberen') }}</button>
      </div>
      <template v-else>
        <p class="bk-meta">{{ n('{count} vrije begintijd', '{count} vrije begintijden', slots.length) }}</p>
        <ul class="bk-slots">
          <li v-for="slot of slots" :key="slot.start">
            <time
              :datetime="asTime(slot.start, zone).toISO()"
              :title="t('Tot {time}', { time: displayTime(slot.end, zone) })"
              >{{ displayTime(slot.start, zone) }}</time
            >
          </li>
        </ul>
      </template>
    </section>
  </div>
</template>
