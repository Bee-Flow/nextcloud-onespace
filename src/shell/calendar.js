// SPDX-License-Identifier: AGPL-3.0-or-later
import { button, icon, node } from './dom.js'
import { locale } from '../shared/i18n.js'

// Keep one switch in the tab order. When Calendar closes its drawer (the
// default on phones) the switch travels with the user to the visible grid.
export function calendarNavigation(app, { calendar, bookings, create, open, add }) {
  const native = app === 'calendar'
  const root = app === 'beeflow_mail' ? '#beeflow-mail .schil__weergave--agenda' : '#beeflow-agenda'
  const tools = node('div', 'wp-calendar-tools')
  const tabs = node('nav', 'wp-calendar-switch')
  tabs.setAttribute('aria-label', calendar)
  const current = node('span', '', calendar)
  current.setAttribute('aria-current', 'page')
  const links = button(bookings, null, 'wp-calendar-bookings')
  const make = button(null, 'plus', 'wp-action-bookings', create)
  links.addEventListener('click', open)
  make.addEventListener('click', add)
  tabs.append(current, links, make)
  tools.append(tabs)

  let header, grid, watcher
  return function mount() {
    const nextHeader = document.querySelector(native ? '.app-calendar .app-navigation-header' : root + ' .zij')
    const nextGrid = document.querySelector(native ? '.app-calendar .calendar-wrapper' : root + ' .hoofd')
    if (native && nextGrid) weekLabels(nextGrid)
    if (!nextHeader || (nextHeader === header && nextGrid === grid && tools.isConnected)) return
    watcher?.disconnect()
    header = nextHeader
    grid = nextGrid
    const drawer = header.closest('.app-navigation')
    const place = () => {
      const host = grid && drawer?.matches('.app-navigation--closed,.app-navigation--close') ? grid : header
      if (tools.parentElement !== host) host.prepend(tools)
    }
    const picker = header.querySelector('.datepicker-button-section')
    const filter = header.querySelector('.app-navigation-header__filter')
    if (filter && !filter.querySelector('.wp-calendar-search')) {
      const search = icon('search')
      search.classList.add('wp-calendar-search')
      filter.append(search)
    }
    tools.querySelector('.wp-calendar-period')?.remove()
    const sync = picker && period(tools, picker)
    place()
    watcher = new MutationObserver(() => {
      place()
      sync?.()
      if (native && grid) weekLabels(grid)
    })
    if (drawer) watcher.observe(drawer, { attributes: true, attributeFilter: ['class'] })
    if (sync)
      watcher.observe(picker, {
        attributes: true,
        attributeFilter: ['value', 'aria-label'],
        childList: true,
        subtree: true,
      })
  }
}

// Calendar owns the current range, locale and navigation. Mirror its labels
// and use the original buttons for day, week, month, year and list views.
function period(tools, picker) {
  const range = node('div', 'wp-calendar-period')
  const date = node('span')
  date.setAttribute('aria-live', 'polite')
  const previous = button(null, 'angle', 'wp-calendar-previous')
  const next = button(null, 'angle', 'wp-calendar-next')
  range.append(previous, date, next)
  const arrows = () => picker.querySelectorAll(':scope > button')
  previous.addEventListener('click', () => arrows()[0]?.click())
  next.addEventListener('click', () => arrows()[1]?.click())
  const sync = () => {
    const [back, forward] = arrows()
    const value = picker.querySelector('input')?.value
    if (!value || !back?.ariaLabel || !forward?.ariaLabel) {
      range.remove()
      return
    }
    previous.setAttribute('aria-label', back.ariaLabel)
    next.setAttribute('aria-label', forward.ariaLabel)
    if (date.textContent !== value) date.textContent = value
    if (!range.parentElement) tools.append(range)
  }
  sync()
  return sync
}

// At phone widths FullCalendar truncates every week header to one letter.
// Preserve the native link and accessible date, and localize the compact label.
function weekLabels(grid) {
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
