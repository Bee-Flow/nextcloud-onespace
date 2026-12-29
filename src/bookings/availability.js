// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { asDate, asTime, capital, dayKey, days, getZone, weekdays } from './dates.js'

export function eligibleDays(draft) {
  if (draft.period === 'weekly') return weekdays
  const start = asDate(draft.from, draft.zone)
  const end = draft.period === 'single' ? start : asDate(draft.until, draft.zone)
  if (!start.isValid || !end.isValid || end < start || end.diff(start, 'days').days >= 6) return weekdays
  const keys = []
  for (let date = start; date <= end; date = date.plus({ days: 1 })) keys.push(dayKey(date))
  return keys
}

export function enabledDays(draft) {
  return eligibleDays(draft).filter((key) => draft.slots[key]?.length)
}

export function isExpired(config) {
  return !!config.end && config.end <= Date.now() / 1000
}

export function isScheduled(config, day) {
  if (!day.isValid) return false
  const now = Date.now() / 1000
  const low = Math.max(now, config.start || 0) + (config.timeBeforeNextSlot || 0)
  const high = Math.min(config.end || Infinity, config.futureLimit ? now + config.futureLimit : Infinity)
  if (day.plus({ days: 1 }).startOf('day').toSeconds() <= low || day.startOf('day').toSeconds() >= high) return false
  const rules = config.availability?.slots?.[dayKey(day)]
  if (!rules) return !config.availability
  return rules.some((s) => {
    const local = (t) => {
      const tm = asTime(t, getZone(config))
      return day.set({ hour: tm.hour, minute: tm.minute, second: 0, millisecond: 0 }).toSeconds()
    }
    const start = Math.ceil(Math.max(low, local(s.start)) / config.increment) * config.increment
    return start + config.length <= Math.min(high, local(s.end))
  })
}

export function firstScheduled(config, after) {
  const zone = getZone(config)
  const first = Math.max(Date.now() / 1000, config.start || 0) + (config.timeBeforeNextSlot || 0)
  let day = asTime(Math.max(first, after?.toSeconds() || 0), zone).startOf('day')
  const limit = config.futureLimit ? Date.now() / 1000 + config.futureLimit : Infinity
  // One complete week beyond the lead time is sufficient for a recurring rule.
  for (
    let i = 0;
    i <= 7 && day.toSeconds() <= Math.min(limit, config.end || Infinity);
    i++, day = day.plus({ days: 1 })
  ) {
    if (isScheduled(config, day)) return day
  }
  return null
}

export function scheduleLines(draft) {
  const keys = enabledDays(draft)
  const entries = []
  for (const [i, [key, , , short]] of days.entries()) {
    if (!keys.includes(key)) continue
    const label = capital(short)
    const times = draft.slots[key].map((s) => (s.from || '…') + '–' + (s.to || '…')).join('  ·  ')
    const prev = entries.at(-1)
    if (prev?.times === times && prev.end === i - 1) {
      prev.end = i
      prev.label = t('{start} t/m {end}', { start: prev.start, end: short })
    } else entries.push({ start: label, end: i, label, times })
  }
  return entries
}
