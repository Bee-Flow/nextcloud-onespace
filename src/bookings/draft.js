// SPDX-License-Identifier: AGPL-3.0-or-later
import { eligibleDays } from './availability.js'
import { asDate, asTime, clock, days, getZone, slotTimestamp, weekdays } from './dates.js'

const newRange = () => ({ from: '09:00', to: '17:00' })

export function freshDraft(calendars = [], zone = getZone()) {
  const writable = calendars.filter((calendar) => calendar.writable)
  const target =
    writable.find((calendar) => calendar.uri === 'personal') ||
    writable.find((calendar) => calendar.owned) ||
    writable[0]
  return {
    name: '',
    description: '',
    location: '',
    talk: false,
    listed: false,
    target: target?.uri || '',
    check: [],
    zone,
    length: 30,
    increment: 30,
    before: 0,
    after: 0,
    lead: 60,
    max: null,
    horizon: 30,
    period: 'weekly',
    from: '',
    until: '',
    slots: Object.fromEntries(days.map(([key], i) => [key, i < 5 ? [newRange()] : []])),
  }
}

export function asDraft(config) {
  const zone = getZone(config)
  const from = config.start ? asTime(config.start, zone).toISODate() : ''
  // The backend end is exclusive. A midnight end belongs to the previous day.
  const until = config.end ? asTime(config.end - 1, zone).toISODate() : ''
  const period = !from && !until ? 'weekly' : from && from === until ? 'single' : 'range'
  return {
    name: config.name,
    description: config.description || '',
    location: config.location || '',
    talk: !!config.createTalkRoom,
    listed: config.visibility === 'PUBLIC',
    target: config.targetCalendarUri,
    check: [...(config.calendarFreeBusyUris || [])].filter((v) => v !== config.targetCalendarUri),
    zone,
    length: config.length / 60,
    increment: config.increment / 60,
    before: (config.preparationDuration || 0) / 60,
    after: (config.followupDuration || 0) / 60,
    lead: (config.timeBeforeNextSlot || 0) / 60,
    max: config.dailyMax || null,
    horizon: config.futureLimit ? config.futureLimit / 86400 : null,
    period,
    from,
    until,
    slots: Object.fromEntries(
      weekdays.map((key) => [
        key,
        (config.availability?.slots?.[key] || []).map((s) => ({ from: clock(s.start, zone), to: clock(s.end, zone) })),
      ]),
    ),
  }
}

// Keep legacy Calendar timestamps intact when editing unrelated fields.
function dateBoundary(draft, source, isEnd) {
  if (draft.period === 'weekly') return null
  const day = draft.period === 'single' || !isEnd ? draft.from : draft.until
  if (!day) return null
  if (source && getZone(source) === draft.zone) {
    const original = isEnd ? source.end : source.start
    if (original && asTime(original - (isEnd ? 1 : 0), draft.zone).toISODate() === day) return original
  }
  return asDate(day, draft.zone)
    .plus({ days: isEnd ? 1 : 0 })
    .startOf('day')
    .toUnixInteger()
}

export function serialize(draft, source = null) {
  const old = source && asDraft(source)
  const sameRules =
    old &&
    old.zone === draft.zone &&
    old.period === draft.period &&
    old.from === draft.from &&
    old.until === draft.until &&
    JSON.stringify(old.slots) === JSON.stringify(draft.slots)
  const eligible = eligibleDays(draft)
  const slots = Object.fromEntries(
    weekdays.map((key, i) => [
      key,
      eligible.includes(key)
        ? draft.slots[key]
            .map((s) => ({ start: slotTimestamp(i, s.from, draft.zone), end: slotTimestamp(i, s.to, draft.zone) }))
            .sort((a, b) => a.start - b.start)
        : [],
    ]),
  )
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    location: draft.location.trim() || null,
    visibility: draft.listed ? 'PUBLIC' : 'PRIVATE',
    createTalkRoom: draft.talk,
    targetCalendarUri: draft.target,
    calendarFreeBusyUris: [...new Set(draft.check.filter((v) => v !== draft.target))],
    start: dateBoundary(draft, source, false),
    end: dateBoundary(draft, source, true),
    length: Math.round(draft.length * 60),
    increment: Math.round(draft.increment * 60),
    preparationDuration: Math.round(draft.before * 60),
    followupDuration: Math.round(draft.after * 60),
    timeBeforeNextSlot: Math.round(draft.lead * 60),
    dailyMax: draft.max || null,
    futureLimit: draft.horizon ? Math.round(draft.horizon * 86400) : null,
    availability: sameRules && source.availability ? source.availability : { timezoneId: draft.zone, slots },
  }
}
