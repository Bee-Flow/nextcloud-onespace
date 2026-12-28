// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { appIcon, button, node } from '../dom.js'
import { bindQuickKeys } from './quick-keys.js'

const inputSelector = '.unified-search-input__input,.unified-search-modal__mobile-input input'

export function connectQuickAccess(header, apps, go) {
  let history = []
  const quick = node('section', 'wp-quick')
  quick.setAttribute('aria-label', t('Snel naar'))
  const recent = node('div', 'wp-quick-apps')
  const commands = node('div', 'wp-quick-commands')
  const heading = node('h2', 'wp-quick-title', t('Snel naar'))
  quick.append(heading, recent, node('h2', 'wp-quick-title', t('Nieuw maken')), commands)
  let field
  function closeSearch() {
    if (field?.isConnected)
      field.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
      )
    field?.blur()
    field = null
    quick.remove()
  }
  function launch(app, path = '') {
    closeSearch()
    go({ app, path })
  }
  for (const [app, title] of [
    ['tasks', t('Taak')],
    ['planner', t('Bord')],
    ['bookings', t('Afspraaklink')],
  ]) {
    if (!apps.has(app)) continue
    const action = button(title, apps.get(app).symbol, 'wp-quick-action')
    action.addEventListener('click', () => launch(app, 'nieuw'))
    commands.append(action)
  }
  function draw() {
    const pins = [...document.querySelectorAll('#wp-rail .wp-pinned a[data-app]')].map((a) => a.dataset.app)
    const keys = [...new Set([...history, ...pins, ...apps.keys()])].filter(
      (key) => key !== 'home' && apps.has(key) && !apps.get(key).external && !apps.get(key).parent,
    )
    recent.replaceChildren()
    for (const key of keys.slice(0, 5)) {
      const app = apps.get(key)
      const action = button(null, null, 'wp-quick-item', app.name)
      action.dataset.shortcut = key
      action.append(appIcon(app), node('span', '', app.name))
      action.addEventListener('click', () => launch(key))
      recent.append(action)
    }
  }
  function show() {
    const active = document.activeElement
    if (!active?.matches(inputSelector) || !header.contains(active) || active.value) return
    field = active
    const parent = field.closest('.unified-search-modal__header,.unified-search-menu')
    if (
      !parent ||
      parent.querySelector(
        '.unified-search-modal__header--has-content-below,.unified-search-modal__results .result-group',
      )
    ) {
      quick.remove()
      return
    }
    if (quick.parentElement !== parent) {
      draw()
      parent.append(quick)
      quick.scrollTop = 0
    }
  }
  header.addEventListener('focusin', (e) => {
    // Returning from a shortcut with Escape must leave the panel closed.
    if (e.target.matches(inputSelector) && !quick.contains(e.relatedTarget)) requestAnimationFrame(show)
  })
  // Closing a native result list with Escape can leave the empty field
  // focused. A second click must still reopen the shortcut list.
  header.addEventListener('click', (e) => {
    if (e.target.matches(inputSelector) && !quick.isConnected && !e.target.value) requestAnimationFrame(show)
  })
  header.addEventListener('input', (e) => {
    if (!e.target.matches(inputSelector)) return
    if (e.target.value) quick.remove()
    else requestAnimationFrame(show)
  })
  header.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      if (!quick.contains(document.activeElement) && document.activeElement !== field) quick.remove()
    })
  })
  quick.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) e.preventDefault()
  })
  bindQuickKeys(header, quick, () => field, show)
  return (key) => {
    if (!key || key === 'home' || !apps.has(key)) return
    history = [key, ...history.filter((id) => id !== key)].slice(0, 5)
  }
}
