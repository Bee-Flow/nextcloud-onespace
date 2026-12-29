// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { appIcon, button, icon, node, setupIcons } from '../dom.js'
import { modified } from './controls.js'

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

  return { top, menu, currentLabel, rail, shortcuts, more, ...createPanel() }
}

function createPanel() {
  const panel = node('dialog')
  panel.id = 'wp-launcher'
  panel.setAttribute('aria-label', t('Apps van OneSpace'))
  const close = button(null, 'close', 'wp-panel-close', t('Sluiten'))
  const heading = node('div', 'wp-panel-title')
  const count = node('span', 'wp-app-count')
  count.setAttribute('role', 'status')
  heading.append(node('h2', '', t('Alle apps')), count, close)
  const field = node('div', 'wp-appsearch')
  const search = node('input')
  search.type = 'search'
  search.autocomplete = 'off'
  search.placeholder = t('Een app zoeken')
  search.setAttribute('aria-label', t('Een app zoeken'))
  search.enterKeyHint = 'go'
  search.spellcheck = false
  const clear = button(null, 'close', 'wp-clear', t('Zoekopdracht wissen'))
  field.append(icon('search'), search, clear)
  const choices = node('div', 'wp-choices')
  const footer = node('div', 'wp-panel-foot')
  const reset = button(t('Standaard herstellen'), null, 'wp-restore')
  const hint = node('span', '', t('Vastzetten in de appbalk'))
  hint.prepend(icon('pin'))
  footer.append(hint, reset)
  panel.append(heading, field, choices, footer)
  document.body.append(panel)

  return { panel, close, search, clear, count, choices, reset }
}

export function link(entry, target = entry) {
  const a = node('a', 'wp-shortcut')
  a.href = target.href
  a.dataset.app = entry.id
  if (entry.external) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  const image = appIcon(entry)
  const label = node('span', '', entry.name)
  a.append(image, label)
  a.title = entry.name
  if (target !== entry) {
    a.dataset.view = target.id
    label.append(node('br'), node('small', '', target.name))
    a.title += ' · ' + target.name
  }
  if (entry.external) {
    const hint = icon('launch')
    hint.classList.add('wp-external')
    a.append(hint)
    a.title += ' · ' + t('Openen in nieuw tabblad')
    a.setAttribute('aria-label', a.title)
  }
  return a
}
