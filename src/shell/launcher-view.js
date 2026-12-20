// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { local } from '../shared/workspace-url.js'
import { button, icon, node, setupIcons } from './dom.js'
function modified(e) {
  return e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button
}

export function createLauncherView(header, apps, go) {
  setupIcons()
  const top = node('div', 'wp-top')
  const menu = button(null, 'waffle', 'wp-waffle', t('Appkiezer openen'))
  const brand = node('a', 'wp-brand')
  brand.href = apps.get('home').href
  brand.dataset.app = 'home'
  brand.setAttribute('aria-label', t('OneSpace · Start'))
  brand.title = 'OneSpace'
  brand.append(icon('brand'), node('span', '', 'OneSpace'))
  const currentLabel = node('span', 'wp-current')
  top.append(menu, brand, currentLabel)
  header.prepend(top)
  for (const el of header.querySelectorAll('#nextcloud,#header-start__appmenu,.app-menu')) {
    if (!top.contains(el)) el.inert = true
  }

  const rail = node('nav')
  rail.id = 'wp-rail'
  rail.setAttribute('aria-label', t('Snel naar'))
  const shortcuts = node('div', 'wp-pinned')
  const more = button(t('Alle apps'), 'grid', 'wp-all')
  const prefs = node('a', 'wp-preferences')
  prefs.append(icon('settings'), t('Weergave'))
  prefs.href = apps.get('home').href + '#weergave'
  prefs.addEventListener('click', (event) => {
    if (!modified(event)) {
      event.preventDefault()
      go('home', 'weergave')
    }
  })
  rail.append(shortcuts, more, prefs)
  document.querySelector('#header').after(rail)

  const panel = node('dialog')
  panel.id = 'wp-launcher'
  panel.setAttribute('aria-label', t('Apps van OneSpace'))
  const close = button(null, 'close', 'wp-panel-close', t('Sluiten'))
  const heading = node('div', 'wp-panel-title')
  heading.append(node('h2', '', t('Alle apps')), close)
  const field = node('label', 'wp-appsearch')
  const search = node('input')
  search.type = 'search'
  search.autocomplete = 'off'
  search.placeholder = t('Een app zoeken')
  search.setAttribute('aria-label', t('Een app zoeken'))
  field.append(icon('search'), search)
  const choices = node('div', 'wp-choices')
  const footer = node('div', 'wp-panel-foot')
  const reset = button(t('Standaard herstellen'), null, 'wp-restore')
  footer.append(node('span', '', t('Vastzetten in de appbalk')), reset)
  panel.append(heading, field, choices, footer)
  document.body.append(panel)

  return { top, menu, currentLabel, rail, shortcuts, more, panel, close, search, choices, reset }
}

export function bindLauncher(view, apps, go, draw) {
  const { top, menu, shortcuts, more, panel, close, search, choices } = view
  function activate(event) {
    const link = event.target.closest('a[data-app]')
    const info = apps.get(link?.dataset.app)
    if (!info || modified(event) || info.external) return
    event.preventDefault()
    const fromLauncher = panel.open
    if (fromLauncher) panel.close()
    const target = apps.get(link.dataset.view)
    go(target?.parent === info.id ? target.id : info.id, '', fromLauncher)
  }
  for (const root of [top, shortcuts, choices]) root.addEventListener('click', activate)
  function toggle() {
    if (panel.open) {
      panel.close()
      return
    }
    search.value = ''
    draw()
    panel.showModal()
    search.focus({ preventScroll: true })
    for (const el of [more, menu]) el.setAttribute('aria-expanded', 'true')
  }
  for (const btn of [more, menu]) {
    btn.setAttribute('aria-haspopup', 'dialog')
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-controls', panel.id)
    btn.addEventListener('click', toggle)
  }
  close.addEventListener('click', () => panel.close())
  panel.addEventListener('close', () => {
    for (const el of [more, menu]) el.setAttribute('aria-expanded', 'false')
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const rect = panel.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      panel.close()
  })
  search.addEventListener('input', draw)
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      panel.close()
      return
    }
    const all = [...choices.querySelectorAll('a')]
    if (e.target === search && e.key === 'Enter') {
      e.preventDefault()
      all[0]?.click()
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
    if (e.target === search && e.key !== 'ArrowDown') return
    e.preventDefault()
    const i = all.indexOf(document.activeElement)
    const columns = getComputedStyle(choices).gridTemplateColumns.split(' ').length
    const dir = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 }
    const next = i < 0 ? 0 : i + dir[e.key]
    if (next < 0) search.focus()
    else all[Math.min(next, all.length - 1)]?.focus()
  })

  return toggle
}

export function link(entry, target = entry) {
  const a = node('a', 'wp-shortcut')
  a.href = target.href
  a.dataset.app = entry.id
  if (entry.external) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  let image = icon(entry.symbol || 'grid')
  if (!entry.symbol && entry.icon && local(entry.icon)) {
    image = node('img', entry.assistant ? 'wp-assistant-logo' : 'wp-custom-icon')
    image.src = entry.icon
    image.alt = ''
  }
  const label = node('span', '', entry.name)
  a.append(image, label)
  a.title = entry.name
  if (target !== entry) {
    a.dataset.view = target.id
    label.append(node('br'), node('small', '', target.name))
    a.title += ' · ' + target.name
  }
  return a
}
