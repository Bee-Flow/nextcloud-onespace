<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n } from '../shared/i18n.js'
import { nextTick, ref, watch } from 'vue'
import { CalendarOff, ChevronRight, Clock3, RefreshCw } from '@lucide/vue'
import { available, failure } from './api.js'
import { isExpired } from './availability.js'
import { asTime, displayTime, getZone, weekdayText } from './dates.js'
import BookingMonth from './BookingMonth.vue'
import { useBookingCalendar } from './useBookingCalendar.js'

const props = defineProps({ config: { type: Object, required: true }, active: Boolean })
const { zone, today, month, selected, selectedDate, forwardLimit, cells, next, choose, moveMonth } =
  useBookingCalendar(props)
const calendar = ref(null)
const busy = ref(false)
const slots = ref([])
const error = ref('')
const refresh = ref(0)
let loaded = ''

function chooseNext() {
  const date = next.value
  choose(date)
  nextTick(() => calendar.value?.focusDate(date.toISODate()))
}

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
    <BookingMonth
      ref="calendar"
      :month="month"
      :today="today"
      :forward-limit="forwardLimit"
      :cells="cells"
      :selected="selected"
      :zone="zone"
      @choose="choose"
      @move-month="moveMonth"
    />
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
          <button v-if="next" type="button" @click="chooseNext">{{ weekdayText(next) }} <ChevronRight /></button>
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
