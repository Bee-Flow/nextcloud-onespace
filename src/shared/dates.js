// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, language, locale } from './i18n.js'

const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' })
// The planner grid starts on Monday, as did 1 January 2024.
export const days = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2024, 0, 1 + i)).replace(/\.$/, ''))
export function dateISO(d = new Date()) {
  const part = (n) => String(n).padStart(2, '0')
  return [d.getFullYear(), part(d.getMonth() + 1), part(d.getDate())].join('-')
}
export const noon = (date) => new Date(date + 'T12:00:00')
export function addDays(date, n) {
  const d = noon(date)
  d.setDate(d.getDate() + n)
  return dateISO(d)
}
export const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 86400000)
// The cards in one render share locale and formatting options. Calling
// toLocaleDateString with options builds a new formatter for every label.
const shortDay = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
const longDay = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
export function day(date, year = false) {
  if (!date) return ''
  const value = noon(date)
  if (Number.isNaN(value.getTime())) return ''
  const format = year || value.getFullYear() !== new Date().getFullYear() ? longDay : shortDay
  const text = format.format(value)
  return locale.split('-')[0] === 'nl' ? text.replaceAll('.', '') : text
}
export function time(ts) {
  return ts ? new Date(ts * 1000).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : ''
}
export function dueText(date, today = dateISO()) {
  if (date === today) return t('Vandaag')
  if (date === addDays(today, 1)) return t('Morgen')
  if (date === addDays(today, -1)) return t('Gisteren')
  return day(date)
}
export function firstDayOfWeek(iso) {
  const day = noon(iso).getDay()
  return addDays(iso, day === 0 ? -6 : 1 - day)
}

export const validDate = (value) => {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
