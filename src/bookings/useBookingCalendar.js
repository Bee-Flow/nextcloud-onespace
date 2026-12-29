// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { firstScheduled, isScheduled } from './availability.js'
import { asDate, asTime, getZone, nowIn, weekdayText } from './dates.js'

export function useBookingCalendar(props) {
  const zone = computed(() => getZone(props.config))
  const today = ref(nowIn(zone.value).startOf('day'))
  const month = ref(today.value.startOf('month'))
  const selected = ref('')
  const selectedDate = computed(() => asDate(selected.value, zone.value))
  const forwardLimit = computed(() => {
    const config = props.config
    const stop = Math.min(
      config.end || Infinity,
      config.futureLimit ? Date.now() / 1000 + config.futureLimit : Infinity,
    )
    return Number.isFinite(stop) ? asTime(stop - 1, zone.value).startOf('month') : null
  })
  const cells = computed(() => {
    const start = month.value
    const padding = Array(start.weekday - 1).fill(null)
    const dates = Array.from({ length: start.daysInMonth }, (unused, index) => {
      const date = start.plus({ days: index })
      return {
        date,
        iso: date.toISODate(),
        label: weekdayText(date),
        enabled: isScheduled(props.config, date),
      }
    })
    return [...padding, ...dates]
  })
  const next = computed(() =>
    firstScheduled(
      props.config,
      selectedDate.value.isValid ? selectedDate.value.plus({ days: 1 }) : month.value.plus({ months: 1 }),
    ),
  )

  function choose(date) {
    selected.value = date?.toISODate() || ''
    month.value = (date || today.value).startOf('month')
  }

  function moveMonth(delta) {
    month.value = month.value.plus({ months: delta })
    selected.value = cells.value.find((cell) => cell?.enabled)?.iso || ''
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

  return { zone, today, month, selected, selectedDate, forwardLimit, cells, next, choose, moveMonth }
}
