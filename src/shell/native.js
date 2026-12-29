// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { connectRecommendations } from './files-recommendations.js'
import { calendarNavigation } from './calendar.js'
import { isMailOrCalendarPane, isMailPane, mailRoot } from './mail.js'
import { watchMessageFrames } from './mail-frame.js'
import { connectPhotos } from './photos.js'
import { panelEntry, requestDraft } from '../shared/workspace-panel.js'
import { moduleId } from '../shared/initial-state.js'
import { button, node, setupIcons } from './dom.js'
import { local } from '../shared/workspace-url.js'

// Add shortcuts only to the actual toolbars. Keep all app-owned controls,
// dialogs, hotkeys and editors in the original application.
export function connectNative(state, embedded) {
  const { current, links } = state
  if (current === moduleId) return
  if (current === 'mail') watchMessageFrames()
  if (current === 'files') connectRecommendations()
  if (current === 'photos' && state.enabled && links.files && local(links[moduleId])) connectPhotos()
  const send = (app, path = '', draft) => {
    window.dispatchEvent(new CustomEvent('wp:navigate', { detail: { app, path, draft }, cancelable: true }))
  }
  const cleanPath = (value) => local(value)?.pathname.replace(/\/+$/, '')
  const paths = new Map()
  for (const [key, external] of Object.entries(links)) {
    const path = cleanPath(external)
    if (!path) continue
    const name = isMailPane(key)
      ? 'mail'
      : { onespace: 'home', onespace_calendar: 'calendar', beeflow_agenda: 'calendar', deck: 'planner' }[key] || key
    paths.set(path, name)
  }
  // Internal links to an app root (e.g. Talk's Agenda openen) may use the
  // workspace. Preserve deep links, downloads and normal browser gestures.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return
    const anchor = e.target.closest('a[href]')
    if (
      !anchor ||
      anchor.hasAttribute('download') ||
      anchor.closest(
        '#wp-rail,#wp-launcher,#header,.bk__lijf,.message-main__text,.rich-contenteditable,[contenteditable=true]',
      )
    )
      return
    const url = local(anchor.href)
    if (!url || url.search || url.hash || !paths.has(cleanPath(url))) return
    if (anchor.target && anchor.target !== '_self' && !anchor.closest('.dashboard-section__action')) return
    const app = paths.get(cleanPath(url))
    if (app === current) return
    const event = new CustomEvent('wp:navigate', { detail: { app }, cancelable: true })
    if (!window.dispatchEvent(event)) e.preventDefault()
  })
  const toolbars = {
    spreed: '.dashboard-section__action',
    calendar:
      '.app-navigation-header,.datepicker-button-section,.new-event-today-view-section,button.new-event,.calendar-wrapper,.fc-col-header-cell[data-date]',
    beeflow_agenda: '.zij,.hoofd',
    mail: '#mail-thread-header,#mail-thread-header-fields',
  }
  const relevant = isMailOrCalendarPane(current)
    ? '.lees__kop,.zij,.zij__nieuw,.schil__weergave--agenda .hoofd'
    : toolbars[current]
  if (embedded && (current === 'files' || typeof relevant === 'string')) setupIcons()
  if (typeof relevant !== 'string') return
  function action(kind, label, detail, run) {
    const el = button(null, kind === 'tasks' ? 'plus' : kind, 'wp-native-action wp-action-' + kind, detail)
    if (kind === 'tasks') el.append(node('span', 'wp-task-short', t('Taak')))
    el.append(node('span', '', label))
    el.addEventListener('click', run)
    return el
  }
  const panel = panelEntry(state)
  function addPanelAction(area, kind, title) {
    if (!panel?.actions?.[kind] || !area || area.querySelector('.wp-assistant-action')) return
    const action = button(null, null, 'wp-native-action wp-assistant-action', panel.actions[kind])
    const logo = node('img', 'wp-assistant-logo')
    logo.src = panel.icon
    logo.alt = ''
    action.append(logo, node('span', '', panel.name))
    action.addEventListener('click', () => requestDraft(kind, title?.() || ''))
    const before = area.querySelector('.wp-action-bookings,.wp-action-tasks')
    if (before) before.after(action)
    else area.append(action)
  }
  const calendar =
    links.calendar &&
    (isMailOrCalendarPane(current) || ['calendar', 'beeflow_agenda'].includes(current)) &&
    calendarNavigation(current, {
      calendar: t('Agenda'),
      bookings: t('Afspraaklinks'),
      create: t('Afspraaklink maken'),
      open: () => send('bookings'),
      add: () => send('bookings', 'nieuw'),
    })
  function extras() {
    if (calendar) calendar()
    if (current === 'spreed') {
      const area = document.querySelector('.app-talk .event-section .dashboard-section__action')
      if (links.calendar && area && !area.querySelector('.wp-action-bookings')) {
        area.append(
          action('bookings', t('Afspraaklink maken'), t('Afspraaklink maken'), () => send('bookings', 'nieuw')),
        )
      }
      addPanelAction(area, 'spreed')
    }
    if (isMailPane(current) || current === 'mail') {
      const head = document.querySelector(
        current === 'mail' ? '#mail-message #mail-thread-header' : mailRoot + ' .lees .lees__kop',
      )
      if (!head) return
      const title = () =>
        head
          .querySelector(current === 'mail' ? '#mail-thread-header-fields h2' : '.lees__onderwerp')
          ?.textContent?.trim()
          .slice(0, 512) || ''
      if (!head.querySelector('.wp-action-tasks')) {
        head.append(
          action('tasks', t('Taak maken'), t('Taak maken van dit bericht'), () =>
            send('tasks', 'nieuw', { title: title() }),
          ),
        )
      }
      addPanelAction(head, 'mail', title)
    }
  }
  // Observe insertions of toolbars, not text, typing, chat messages or the
  // virtual mail list. A newly inserted parent can hold the entire view.
  const watcher = new MutationObserver((records) => {
    for (const entry of records)
      for (const child of entry.addedNodes) {
        if (child.nodeType === 1 && (child.matches(relevant) || child.querySelector(relevant))) {
          extras()
          return
        }
      }
  })
  // Mail replaces #content itself when mounting its Vue root.
  const root = current === 'mail' ? document.body : document.querySelector('#content') || document.body
  watcher.observe(root, { childList: true, subtree: true })
  extras()
}
