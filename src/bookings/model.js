// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n, language, locale } from '../shared/i18n.js'
import { DateTime } from 'luxon'

const weekdays = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
export const capital = (text) => (text ? text.charAt(0).toLocaleUpperCase(language) + text.slice(1) : '')
// Start on a Monday in UTC to keep weekday labels independent of the host's zone.
const weekdayFormat = new Intl.DateTimeFormat(language, { weekday: 'long', timeZone: 'UTC' })
const shortWeekday = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' })
export const days = weekdays.map((key, index) => {
  const date = Date.UTC(2024, 0, 15 + index)
  const name = weekdayFormat.format(date)
  return [key, capital(name), name, shortWeekday.format(date).replace(/\.$/u, '')]
})
const localized = (dt) => dt.setLocale(locale)
export const nowIn = (zone) => localized(DateTime.now().setZone(zone))
export const asDate = (str, zone) => localized(DateTime.fromISO(str || '', { zone }))
export const asTime = (ts, zone) => localized(DateTime.fromSeconds(ts, { zone }))
// Values for HTML time inputs and Calendar must always use 24-hour ASCII digits.
export const clock = (ts, zone) => asTime(ts, zone).toISOTime({ includeOffset: false })?.slice(0, 5) ?? ''
export const displayTime = (ts, zone) => asTime(ts, zone).toLocaleString(DateTime.TIME_SIMPLE)
export const dayKey = (dt) => weekdays[dt.weekday - 1]
export const zoneName = (zone) => zone.replaceAll('_', ' ').replace('/', ' / ')
export const dateText = (dt) => (dt.isValid ? dt.toLocaleString(DateTime.DATE_MED) : '—')
export const weekdayText = (dt) =>
  dt.isValid ? capital(dt.toLocaleString({ weekday: 'long', day: 'numeric', month: 'long' })) : ''
export const lengthText = (minutes) =>
  minutes >= 60 && minutes % 60 === 0 ? n('1 uur', '{count} uur', minutes / 60) : t('{minutes} min.', { minutes })
const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Amsterdam'
export const getZone = (config) => config?.availability?.timezoneId || deviceZone()

// Calendar stores each weekly wall time as a UNIX timestamp and interprets
// its hour and minute in the selected IANA zone, even across DST boundaries.
function anchor(index, value, zone) {
  const [hour, minute] = value.split(':').map(Number)
  return DateTime.fromObject({ year: 2024, month: 1, day: 15 + index, hour, minute }, { zone }).toUnixInteger()
}
const newRange = () => ({ from: '09:00', to: '17:00' })

export function freshDraft(calendars = [], zone = deviceZone()) {
  const writable = calendars.filter((c) => c.writable)
  const target = writable.find((c) => c.uri === 'personal') || writable.find((c) => c.owned) || writable[0]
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

export function asDraft(c) {
  const zone = getZone(c)
  const from = c.start ? asTime(c.start, zone).toISODate() : ''
  // The backend end is exclusive. A midnight end belongs to the previous day.
  const until = c.end ? asTime(c.end - 1, zone).toISODate() : ''
  const period = !from && !until ? 'weekly' : from && from === until ? 'single' : 'range'
  return {
    name: c.name,
    description: c.description || '',
    location: c.location || '',
    talk: !!c.createTalkRoom,
    listed: c.visibility === 'PUBLIC',
    target: c.targetCalendarUri,
    check: [...(c.calendarFreeBusyUris || [])].filter((v) => v !== c.targetCalendarUri),
    zone,
    length: c.length / 60,
    increment: c.increment / 60,
    before: (c.preparationDuration || 0) / 60,
    after: (c.followupDuration || 0) / 60,
    lead: (c.timeBeforeNextSlot || 0) / 60,
    max: c.dailyMax || null,
    horizon: c.futureLimit ? c.futureLimit / 86400 : null,
    period,
    from,
    until,
    slots: Object.fromEntries(
      weekdays.map((key) => [
        key,
        (c.availability?.slots?.[key] || []).map((s) => ({ from: clock(s.start, zone), to: clock(s.end, zone) })),
      ]),
    ),
  }
}

export function eligibleDays(draft) {
  if (draft.period === 'weekly') return weekdays
  const start = asDate(draft.from, draft.zone)
  const end = draft.period === 'single' ? start : asDate(draft.until, draft.zone)
  if (!start.isValid || !end.isValid || end < start || end.diff(start, 'days').days >= 6) return weekdays
  const keys = []
  for (let date = start; date <= end; date = date.plus({ days: 1 })) keys.push(dayKey(date))
  return keys
}

function enabledDays(draft) {
  return eligibleDays(draft).filter((key) => draft.slots[key]?.length)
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
            .map((s) => ({ start: anchor(i, s.from, draft.zone), end: anchor(i, s.to, draft.zone) }))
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

function validateDetails(d) {
  if (!d.name.trim()) return t('Geef de afspraak een naam.')
  if (d.name.trim().length > 128) return t('Kies een naam met maximaal 128 tekens.')
  if (!Number.isInteger(d.length) || d.length < 1 || d.length >= 1440)
    return t('Kies een duur tussen 1 en 1439 minuten.')

  return ''
}

function validatePeriod(d) {
  const today = nowIn(d.zone).startOf('day')
  if (!today.isValid) return t('Kies een geldige tijdzone.')
  const start = asDate(d.from, d.zone)
  const end = d.period === 'single' ? start : asDate(d.until, d.zone)
  if (d.period === 'single' && (!start.isValid || start < today)) return t('Kies vandaag of een latere dag.')
  if (d.period === 'range') {
    if (!start.isValid && !end.isValid) return t('Kies een begindatum of een einddatum.')
    if (end.isValid && end < today) return t('De einddatum ligt in het verleden.')
    if (start.isValid && end.isValid && end < start) return t('De einddatum ligt voor de begindatum.')
  }

  return ''
}

function validateSlots(d, source) {
  if (!Number.isInteger(d.increment) || d.increment < 5 || d.increment % 5)
    return t('Kies een startinterval van minstens vijf minuten, in stappen van vijf minuten.')
  const keys = enabledDays(d)
  if (!keys.length) return t('Kies minstens één dag met beschikbare tijden.')
  const unchanged =
    source && getZone(source) === d.zone && source.increment === d.increment * 60 ? asDraft(source) : null
  for (const key of keys) {
    const index = weekdays.indexOf(key)
    const [, name, weekday] = days[index]
    const slots = [...d.slots[key]].sort((a, b) => a.from.localeCompare(b.from))
    for (const [i, range] of slots.entries()) {
      const { from, to } = range
      if (!from || !to || from >= to)
        return t('{name} heeft een onvolledig tijdvak of een eindtijd die te vroeg valt.', { name })
      if (i && slots[i - 1].to > from) return t('Op {weekday} overlappen twee tijdvakken.', { weekday })
      const a = anchor(index, from, d.zone)
      const b = anchor(index, to, d.zone)
      if (b - a < d.length * 60) return t('Het tijdvak op {weekday} is korter dan de afspraak.', { weekday })
      if (
        (a % (d.increment * 60) || b % (d.increment * 60)) &&
        !unchanged?.slots[key]?.some((x) => x.from === from && x.to === to)
      ) {
        return t(
          'Laat de tijden op {weekday} aansluiten op het startinterval van {minutes} minuten. Zo rondt de agenda geen tijden af.',
          { weekday, minutes: d.increment },
        )
      }
    }
  }

  return ''
}

function validateCalendar(d, calendars, source) {
  if (!calendars.some((c) => c.uri === d.target && c.writable))
    return t('Kies een agenda waarin je afspraken mag opslaan.')
  if (![d.before, d.after, d.lead].every((n) => Number.isInteger(n) && n >= 0))
    return t('Vul de extra tijd en aanmeldtermijn in hele minuten in.')
  if (d.max !== null && (!Number.isInteger(d.max) || d.max < 1))
    return t('Kies minstens één afspraak per dag of zet het maximum uit.')
  if (d.horizon !== null && (!Number.isFinite(d.horizon) || d.horizon <= 0))
    return t('Kies hoeveel dagen vooruit mensen kunnen boeken.')
  const c = serialize(d, source)
  if (c.futureLimit && c.futureLimit <= c.timeBeforeNextSlot + c.length) {
    return t(
      'De aanmeldtermijn en de afspraak passen niet in de gekozen boekingstermijn. Laat bezoekers verder vooruit boeken.',
    )
  }
  if (c.end && c.end < Math.max(Date.now() / 1000, c.start || 0) + c.timeBeforeNextSlot + c.length) {
    return t('De aanmeldtermijn laat geen ruimte voor een afspraak. Verkort de termijn of verleng de periode.')
  }
  // A rolling horizon may exclude every date right now, yet still let the
  // host share a link that opens for booking later.
  if (c.end && !firstScheduled({ ...c, futureLimit: null }))
    return t('Er past geen afspraak binnen de gekozen periode. Controleer de beschikbaarheid en de aanmeldtermijn.')

  return ''
}

export function validate(d, step, calendars = [], source = null) {
  switch (step) {
    case 0:
      return validateDetails(d)
    case 1:
      return validatePeriod(d) || validateSlots(d, source)
    case 2:
      return validateCalendar(d, calendars, source)
    default:
      return ''
  }
}

export function isExpired(c) {
  return !!c.end && c.end <= Date.now() / 1000
}

export function isScheduled(c, day) {
  if (!day.isValid) return false
  const now = Date.now() / 1000
  const low = Math.max(now, c.start || 0) + (c.timeBeforeNextSlot || 0)
  const high = Math.min(c.end || Infinity, c.futureLimit ? now + c.futureLimit : Infinity)
  if (day.plus({ days: 1 }).startOf('day').toSeconds() <= low || day.startOf('day').toSeconds() >= high) return false
  const rules = c.availability?.slots?.[dayKey(day)]
  if (!rules) return !c.availability
  return rules.some((s) => {
    const local = (t) => {
      const tm = asTime(t, getZone(c))
      return day.set({ hour: tm.hour, minute: tm.minute, second: 0, millisecond: 0 }).toSeconds()
    }
    const start = Math.ceil(Math.max(low, local(s.start)) / c.increment) * c.increment
    return start + c.length <= Math.min(high, local(s.end))
  })
}

export function firstScheduled(c, after) {
  const zone = getZone(c)
  const first = Math.max(Date.now() / 1000, c.start || 0) + (c.timeBeforeNextSlot || 0)
  let day = asTime(Math.max(first, after?.toSeconds() || 0), zone).startOf('day')
  const limit = c.futureLimit ? Date.now() / 1000 + c.futureLimit : Infinity
  // One complete week beyond the lead time is sufficient for a recurring rule.
  for (let i = 0; i <= 7 && day.toSeconds() <= Math.min(limit, c.end || Infinity); i++, day = day.plus({ days: 1 })) {
    if (isScheduled(c, day)) return day
  }
  return null
}

export function scheduleLines(d) {
  const keys = enabledDays(d)
  const entries = []
  for (const [i, [key, , , short]] of days.entries()) {
    if (!keys.includes(key)) continue
    const label = capital(short)
    const times = d.slots[key].map((s) => (s.from || '…') + '–' + (s.to || '…')).join('  ·  ')
    const prev = entries.at(-1)
    if (prev?.times === times && prev.end === i - 1) {
      prev.end = i
      prev.label = t('{start} t/m {end}', { start: prev.start, end: short })
    } else entries.push({ start: label, end: i, label, times })
  }
  return entries
}
