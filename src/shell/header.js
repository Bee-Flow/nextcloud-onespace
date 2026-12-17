// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { button, icon, node } from './dom.js'
import { local } from '../shared/workspace-url.js'

// Keep Nextcloud's native triggers, keyboard shortcuts, notification updates,
// search providers, filters and account actions. Add our own presentation and
// shortcuts only to the outer workspace, never to the individual app frames.
export function connectHeader(state, apps, go) {
  const header = document.querySelector('#body-user > #header')
  const end = header?.querySelector('.header-end')
  if (!end) return () => {}
  let history = []
  const quick = node('section', 'wp-quick')
  quick.setAttribute('aria-label', t('Snel naar'))
  const recent = node('div', 'wp-quick-apps')
  const commands = node('div', 'wp-quick-commands')
  const heading = node('h2', 'wp-quick-title', t('Snel naar'))
  quick.append(heading, recent, node('h2', 'wp-quick-title', t('Nieuw maken')), commands)
  const inputSelector = '.unified-search-input__input,.unified-search-modal__mobile-input input'
  const input = () => [...header.querySelectorAll(inputSelector)].find((el) => el.offsetWidth)
  function hide() {
    const field = input()
    if (field)
      field.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
      )
    field?.blur()
    quick.remove()
  }
  function launch(app, path = '') {
    hide()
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
      const logo = icon(app.symbol || 'grid')
      if (!app.symbol && app.icon && local(app.icon)) {
        const img = node('img', app.assistant ? 'wp-assistant-logo' : 'wp-custom-icon')
        img.src = app.icon
        img.alt = ''
        action.append(img)
      } else action.append(logo)
      action.append(node('span', '', app.name))
      action.addEventListener('click', () => launch(key))
      recent.append(action)
    }
  }
  function show() {
    const field = input()
    if (!field || field.value || document.activeElement !== field) {
      quick.remove()
      return
    }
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
    draw()
    parent.append(quick)
  }
  header.addEventListener('focusin', (e) => {
    if (e.target.matches(inputSelector)) requestAnimationFrame(show)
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
      if (!quick.contains(document.activeElement) && document.activeElement !== input()) quick.remove()
    })
  })
  quick.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) e.preventDefault()
  })
  header.addEventListener(
    'keydown',
    (e) => {
      if (!quick.isConnected || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'Escape') {
        quick.remove()
        if (!e.target.matches(inputSelector)) {
          e.preventDefault()
          e.stopPropagation()
          input()?.focus()
          hide()
        }
        return
      }
      const current = e.target.closest('button')
      const fromInput = e.target.matches(inputSelector)
      if (!fromInput && !quick.contains(current)) return
      if (fromInput && e.key !== 'ArrowDown') return
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      const all = [...quick.querySelectorAll('button')].filter((el) => el.offsetWidth)
      if (!all.length) return
      e.preventDefault()
      e.stopPropagation()
      const index = all.indexOf(current)
      const n = all.filter((el) => el.parentElement === recent).length
      let next = 0
      if (index >= 0) {
        if (e.key === 'ArrowLeft') next = index - 1
        if (e.key === 'ArrowRight') next = (index + 1) % all.length
        if (e.key === 'ArrowDown') next = index < n ? Math.min(all.length - 1, n + index) : -1
        if (e.key === 'ArrowUp') next = index < n ? -1 : index - n
      }
      if (next < 0) input()?.focus()
      else all[next]?.focus()
    },
    true,
  )
  const adorn = () => {
    const field = header.querySelector('.unified-search-input__input')
    const label = header.querySelector('.unified-search-input__label')
    if (field && label && label.textContent !== t('Zoeken in OneSpace')) {
      label.textContent = t('Zoeken in OneSpace')
      field.setAttribute('aria-label', t('Zoeken in apps, bestanden en berichten'))
    }
    for (const [id, symbol] of [
      ['notifications', 'bell'],
      ['contactsmenu', 'address'],
    ]) {
      const trigger = end.querySelector('#' + id + ' .header-menu__trigger')
      if (!trigger || trigger.querySelector('.wp-tool-symbol')) continue
      const svg = icon(symbol)
      svg.classList.add('wp-tool-symbol')
      trigger.append(svg)
    }
    const trigger = end.querySelector('#user-menu .header-menu__trigger')
    if (trigger && !trigger.querySelector('.wp-account')) {
      const identity = node('span', 'wp-account')
      identity.setAttribute('aria-hidden', 'true')
      const name = String(state.displayName || '').trim()
      if (name && !name.includes('@')) identity.append(node('span', 'wp-account-name', name))
      identity.append(icon('angle'))
      trigger.append(identity)
    }
  }
  // These apps mount asynchronously and can update their triggers in place.
  const watcher = new MutationObserver((changes) => {
    if (
      changes.some(
        (c) =>
          !c.target.closest?.('.header-menu__wrapper') &&
          [...c.addedNodes].some((el) => el.nodeType === 1 && !el.matches('.wp-account,.wp-tool-symbol')),
      )
    )
      adorn()
  })
  watcher.observe(end, { subtree: true, childList: true })
  const center = header.querySelector('.header-center')
  if (center) watcher.observe(center, { subtree: true, childList: true })
  adorn()
  return (key) => {
    if (!key || key === 'home' || !apps.has(key)) return
    history = [key, ...history.filter((id) => id !== key)].slice(0, 5)
  }
}
