// SPDX-License-Identifier: AGPL-3.0-or-later
import { isMailOrCalendarPane, mailRoot } from './mail.js'
import { button, icon, node } from './dom.js'
import { t } from '../shared/i18n.js'
import { calendarPeriod, weekLabels } from './calendar-grid.js'

// Keep one switch in the tab order. When Calendar closes its drawer (the
// default on phones) the switch travels with the user to the visible grid.
export function calendarNavigation(app, { calendar, bookings, create, open, add }) {
  const native = app === 'calendar'
  const root = isMailOrCalendarPane(app) ? mailRoot + ' .schil__weergave--agenda' : '#beeflow-agenda'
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

  let header, grid, watcher, picker, newEvent
  const sync = calendarPeriod(tools, () => picker, links)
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
      sync()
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
      const moving = tools.parentElement !== host
      const active = tools.contains(document.activeElement) ? document.activeElement : null
      const choose = native && !!newEvent && host === grid
      const title = choose ? t('Nieuw maken') : create
      if (choose !== make.hasAttribute('aria-expanded') || moving) {
        const focus = choices.contains(active) ? make : active
        close()
        make.title = title
        make.setAttribute('aria-label', title)
        if (choose) make.setAttribute('aria-expanded', 'false')
        else make.removeAttribute('aria-expanded')
        if (moving) host.prepend(tools)
        const target = host === header && focus?.closest('.wp-calendar-period') ? links : focus
        target?.focus({ preventScroll: true })
      }
    }
    const filter = header.querySelector('.app-navigation-header__filter')
    if (filter && !filter.querySelector('.wp-calendar-search')) {
      const search = icon('search')
      search.classList.add('wp-calendar-search')
      filter.append(search)
    }
    sync()
    picker?.addEventListener('input', sync)
    picker?.addEventListener('change', sync)
    place()
    watcher = new MutationObserver(() => {
      place()
      sync()
      if (native && grid) weekLabels(grid)
    })
    if (drawer) watcher.observe(drawer, { attributes: true, attributeFilter: ['class'] })
    if (grid && native) watcher.observe(grid, { subtree: true, attributes: true, attributeFilter: ['data-date'] })
    if (picker)
      watcher.observe(picker, {
        attributes: true,
        attributeFilter: ['value', 'aria-label'],
        childList: true,
        subtree: true,
      })
  }
}
