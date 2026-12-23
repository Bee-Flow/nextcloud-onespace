// SPDX-License-Identifier: AGPL-3.0-or-later
import { local } from '../shared/workspace-url.js'

const views = new Map([
  ['dag', 'timeGridDay'],
  ['week', 'timeGridWeek'],
  ['werkweek', 'timeGridWeek'],
  ['maand', 'dayGridMonth'],
  ['lijst', 'listMonth'],
])

export function calendarDestination(info, path) {
  if (!path || info?.key !== 'calendar' || info.external) return
  const match = /^([a-z]+)\/(\d{4}-\d{2}-\d{2})$/.exec(path)
  if (!match || !views.has(match[1])) return
  const date = new Date(match[2] + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== match[2]) return
  const url = local(info.href)
  if (!url || url.search || url.hash || !/\/apps\/calendar\/?$/.test(url.pathname)) return
  url.pathname = url.pathname.replace(/\/?$/, '/') + views.get(match[1]) + '/' + match[2]
  return url
}

export function canLeaveCalendar(doc) {
  return (
    /\/apps\/calendar(?:\/(?:timeGridDay|timeGridWeek|dayGridMonth|multiMonthYear|listMonth)\/[^/]+)?\/?$/.test(
      doc.location.pathname,
    ) && !doc.querySelector('dialog[open],[aria-modal=true],.event-sidebar,.event-popover')
  )
}
