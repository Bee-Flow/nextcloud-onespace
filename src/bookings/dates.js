// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n, language, locale } from '../shared/i18n.js'
import { DateTime } from 'luxon'

export const weekdays = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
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
export function slotTimestamp(index, value, zone) {
  const [hour, minute] = value.split(':').map(Number)
  return DateTime.fromObject({ year: 2024, month: 1, day: 15 + index, hour, minute }, { zone }).toUnixInteger()
}
