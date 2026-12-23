// SPDX-License-Identifier: AGPL-3.0-or-later
import { button, icon, node } from './dom.js'
import { locale, t } from '../shared/i18n.js'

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
  const choices = node('div', 'wp-calendar-create')
  const event = button(t('Nieuwe afspraak'))
  const link = button(create)
  choices.append(event, link)
  choices.hidden = true
  const close = () => {
    choices.hidden = true
    if (make.hasAttribute('aria-expanded')) make.setAttribute('aria-expanded', 'false')
  }
  const eventButton = () => header?.querySelector('.new-event-today-view-section button.new-event')
  make.addEventListener('click', () => {
    if (!make.hasAttribute('aria-expanded')) return add()
    if (!choices.hidden) return close()
    choices.hidden = false
    make.setAttribute('aria-expanded', 'true')
    event.focus()
  })
  choices.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      make.focus()
    }
  })
  tools.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !tools.contains(e.relatedTarget)) close()
  })
  event.addEventListener('click', () => {
    close()
    make.focus()
    eventButton()?.click()
  })
  link.addEventListener('click', () => {
    close()
    add()
  })
  tabs.append(current, links, make)
  tools.append(tabs, choices)

  let header, grid, watcher, picker, sync, newEvent
  return function mount() {
    const nextHeader = document.querySelector(native ? '.app-calendar .app-navigation-header' : root + ' .zij')
    const nextGrid = document.querySelector(native ? '.app-calendar .calendar-wrapper' : root + ' .hoofd')
    if (native && nextGrid) weekLabels(nextGrid)
    if (!nextHeader) return
    const nextPicker = nextHeader.querySelector('.datepicker-button-section')
    if (
      nextHeader === header &&
      nextGrid === grid &&
      picker === nextPicker &&
      newEvent === eventButton() &&
      tools.isConnected
    ) {
      sync?.()
      return
    }
    watcher?.disconnect()
    picker?.removeEventListener('input', sync)
    picker?.removeEventListener('change', sync)
    header = nextHeader
    grid = nextGrid
    picker = nextPicker
    newEvent = eventButton()
    const drawer = header.closest('.app-navigation')
    const place = () => {
      const host = grid && drawer?.matches('.app-navigation--closed,.app-navigation--close') ? grid : header
      const choose = native && !!newEvent && host === grid
      const title = choose ? t('Nieuw maken') : create
      if (choose !== make.hasAttribute('aria-expanded') || tools.parentElement !== host) {
        close()
        make.title = title
        make.setAttribute('aria-label', title)
        if (choose) make.setAttribute('aria-expanded', 'false')
        else make.removeAttribute('aria-expanded')
      }
      if (tools.parentElement !== host) host.prepend(tools)
    }
    const filter = header.querySelector('.app-navigation-header__filter')
    if (filter && !filter.querySelector('.wp-calendar-search')) {
      const search = icon('search')
      search.classList.add('wp-calendar-search')
      filter.append(search)
    }
    tools.querySelector('.wp-calendar-period')?.remove()
    sync = picker && period(tools, picker)
    picker?.addEventListener('input', sync)
    picker?.addEventListener('change', sync)
    place()
    watcher = new MutationObserver(() => {
      place()
      sync?.()
      if (native && grid) weekLabels(grid)
    })
    if (drawer) watcher.observe(drawer, { attributes: true, attributeFilter: ['class'] })
    if (grid && native) watcher.observe(grid, { subtree: true, attributes: true, attributeFilter: ['data-date'] })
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
  const move = (index) => {
    arrows()[index]?.click()
    requestAnimationFrame(() => {
      if (picker.isConnected && range.isConnected) sync()
    })
  }
  previous.addEventListener('click', () => move(0))
  next.addEventListener('click', () => move(1))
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
