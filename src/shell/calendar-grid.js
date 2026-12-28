// SPDX-License-Identifier: AGPL-3.0-or-later
import { locale } from '../shared/i18n.js'
import { button, node } from './dom.js'

// Calendar owns the current range, locale and navigation. Mirror its labels
// and use the original buttons for day, week, month, year and list views.
export function calendarPeriod(tools, getPicker, fallback) {
  const range = node('div', 'wp-calendar-period')
  const date = node('span')
  date.setAttribute('aria-live', 'polite')
  const previous = button(null, 'angle', 'wp-calendar-previous')
  const next = button(null, 'angle', 'wp-calendar-next')
  range.append(previous, date, next)
  const arrows = () => getPicker()?.querySelectorAll(':scope > button') ?? []
  const move = (index) => {
    arrows()[index]?.click()
    requestAnimationFrame(() => {
      if (getPicker()?.isConnected) sync()
    })
  }
  previous.addEventListener('click', () => move(0))
  next.addEventListener('click', () => move(1))
  const sync = () => {
    const [back, forward] = arrows()
    const value = getPicker()?.querySelector('input')?.value
    if (!value || !back?.ariaLabel || !forward?.ariaLabel) {
      if (range.contains(document.activeElement)) fallback.focus({ preventScroll: true })
      range.remove()
      return
    }
    previous.setAttribute('aria-label', back.ariaLabel)
    next.setAttribute('aria-label', forward.ariaLabel)
    if (date.textContent !== value) date.textContent = value
    if (!range.parentElement) tools.append(range)
  }
  return sync
}

// At phone widths FullCalendar truncates every week header to one letter.
// Preserve the native link and accessible date, and localize the compact label.
export function weekLabels(grid) {
  const cells = grid.querySelectorAll('.fc-timeGridWeek-view .fc-col-header-cell[data-date]')
  if (!cells.length) return
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
  const number = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' })
  for (const cell of cells) {
    const link = cell.querySelector('.fc-col-header-cell-cushion')
    const date = Date.parse(cell.dataset.date + 'T00:00:00Z')
    if (!link || !Number.isFinite(date)) continue
    link.dataset.wpWeekday = weekday.format(date).replace(/\.$/u, '')
    link.dataset.wpDay = number.format(date)
  }
}
