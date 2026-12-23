// SPDX-License-Identifier: AGPL-3.0-or-later
import ICAL from 'ical.js'
import { DateTime } from 'luxon'

const stamp = (d) => d.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'", { locale: 'en-US', numberingSystem: 'latn' })

export function calendarDay(date, zone = 'local') {
  const from = DateTime.fromISO(date, { zone }).startOf('day')
  if (!from.isValid) throw new RangeError('Invalid calendar date')
  // Adding a day instead of 24 hours keeps local midnight across DST.
  const until = from.plus({ days: 1 }).startOf('day')
  return {
    zone,
    from: from.toMillis(),
    until: until.toMillis(),
    start: stamp(from),
    end: stamp(until),
  }
}

function eventTime(time, prop, zone) {
  const preferred = time.isDate ? zone : prop?.getFirstParameter('tzid') || time.zone?.tzid
  const value = DateTime.fromISO(time.toString(), { zone: !preferred || preferred === 'floating' ? zone : preferred })
  if (!value.isValid) throw new RangeError('Invalid event date')
  return value
}

function instance(component, range) {
  const event = new ICAL.Event(component)
  if (event.isRecurring()) throw new Error('Unexpanded event')
  const startProp = component.getFirstProperty('dtstart')
  const initial = eventTime(event.startDate, startProp, range.zone)
  const start = initial.toMillis()
  const duration = component.getFirstPropertyValue('duration')
  const endProp = component.getFirstProperty('dtend')
  if (duration && (endProp || duration.isNegative)) throw new RangeError('Invalid event duration')
  // Calendar days follow local time, but hours and minutes are elapsed time
  // even when a daylight saving transition falls inside the appointment.
  const end = duration
    ? initial
        .plus({
          weeks: duration.weeks,
          days: duration.days,
          hours: duration.hours,
          minutes: duration.minutes,
          seconds: duration.seconds,
        })
        .toMillis()
    : eventTime(event.endDate, endProp || startProp, range.zone).toMillis()
  if (!Number.isFinite(end) || end < start) throw new RangeError('Invalid event duration')
  if (start >= range.until || (start < range.from && end <= range.from)) return
  const original = component.getFirstProperty('recurrence-id')
  const occurrence = original
    ? Math.floor(eventTime(original.getFirstValue(), original, range.zone).toMillis() / 1000)
    : 'next'
  return {
    start,
    end,
    occurrence,
    allDay: event.startDate.isDate,
    title: event.summary?.trim() || '',
    place: event.location?.trim() || '',
  }
}

// A malformed occurrence must not hide valid meetings from the same calendar.
export function occurrences(raw, range) {
  const items = []
  let incomplete = false
  try {
    const components = new ICAL.Component(ICAL.parse(raw)).getAllSubcomponents('vevent')
    if (!components.length) incomplete = true
    for (const component of components) {
      if (String(component.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') continue
      try {
        const item = instance(component, range)
        if (item) items.push(item)
      } catch {
        incomplete = true
      }
    }
  } catch {
    incomplete = true
  }
  return { items, incomplete }
}

export function timeline(items, now) {
  const elapsed = [],
    upcoming = [],
    spanning = []
  for (const item of items) {
    if (item.allDay) spanning.push(item)
    else if (item.end <= now && item.start < now) elapsed.push(item)
    else upcoming.push(item)
  }
  // Show the next timed event before all-day reminders on a busy calendar.
  return { elapsed, pending: [...upcoming, ...spanning] }
}
