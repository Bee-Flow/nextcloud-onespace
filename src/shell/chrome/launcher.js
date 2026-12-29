// SPDX-License-Identifier: AGPL-3.0-or-later
import { n, t } from '../../shared/i18n.js'
import { button, node } from '../dom.js'
import { createLauncherView, link } from './launcher-view.js'
import { bindLauncher } from './controls.js'
import { searchApps } from './search.js'

export function launcher(header, apps, user, go) {
  const view = createLauncherView(header, apps, go)
  const { currentLabel, rail, shortcuts, search, choices, reset } = view
  const assistant = [...apps.values()].find((app) => app.assistant)?.id
  const defaults = ['files', 'mail', 'calendar', 'planner', 'spreed', 'contacts', 'notes', assistant].filter((id) =>
    apps.has(id),
  )
  const storage = 'wp-pinned:' + location.pathname.split('/apps/')[0] + ':' + user
  let pins = defaults.slice()
  try {
    const list = JSON.parse(localStorage.getItem(storage))
    if (Array.isArray(list))
      pins = [...new Set(list.map((id) => apps.get(id)?.parent || id))].filter((id) => id !== 'home' && apps.has(id))
  } catch {
    /* No persistent storage in a private window. */
  }
  let active = '',
    unread = ''
  function setCurrent(viewId) {
    active = viewId
    const id = apps.get(viewId)?.parent || viewId
    const entry = apps.get(id)
    for (const el of [...shortcuts.children, ...choices.querySelectorAll('a')]) {
      const current = el.dataset.view ? el.dataset.view === viewId : el.dataset.app === id
      if (current) el.setAttribute('aria-current', 'page')
      else el.removeAttribute('aria-current')
    }
    const current = shortcuts.querySelector('[aria-current]')
    view.more.classList.toggle('wp-active', !current && !!entry)
    view.more.title = current ? '' : entry?.name || ''
    if (current && shortcuts.scrollHeight > shortcuts.clientHeight) {
      current.scrollIntoView({ block: 'nearest' })
    }
    const mobile = shortcuts.querySelectorAll('a')
    const visible = [...mobile].slice(0, 4)
    if (!visible.some((x) => x.dataset.app === id) && mobile.length > 4) {
      const match = [...mobile].find((x) => x.dataset.app === id)
      if (match) visible[3] = match
    }
    mobile.forEach((a) => a.classList.toggle('wp-mobile-pin', visible.includes(a)))
  }
  function showUnread(count) {
    unread = count
    for (const el of [
      ...shortcuts.querySelectorAll('[data-app=mail]'),
      ...choices.querySelectorAll('[data-app=mail]'),
    ]) {
      if (count) {
        el.dataset.count = count
        el.setAttribute('aria-label', t('Mail, {count} ongelezen', { count }))
      } else {
        delete el.dataset.count
        el.removeAttribute('aria-label')
      }
    }
  }
  function drawRail() {
    shortcuts.replaceChildren(...['home', ...pins].map((id) => link(apps.get(id))))
    setCurrent(active)
    showUnread(unread)
  }
  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify(pins))
    } catch {}
    drawRail()
    for (const pin of choices.querySelectorAll('.wp-pin')) updatePin(pin)
  }
  function updatePin(pin) {
    const id = pin.dataset.pin
    const pinned = pins.includes(id)
    const action = pinned ? t('Losmaken van appbalk') : t('Vastzetten in appbalk')
    pin.setAttribute('aria-pressed', String(pinned))
    pin.title = action + ' · ' + apps.get(id).name
    pin.setAttribute('aria-label', pin.title)
  }
  function createTile(id, target) {
    const entry = apps.get(id)
    const tile = node('div', 'wp-app-tile')
    tile.append(link(entry, target))
    if (id === 'home' || entry.external) return tile
    const pin = button(null, 'pin', 'wp-pin')
    pin.dataset.pin = id
    updatePin(pin)
    pin.addEventListener('click', () => {
      pins = pins.includes(id) ? pins.filter((item) => item !== id) : [...pins, id]
      save()
    })
    tile.append(pin)
    return tile
  }
  function draw() {
    const matches = searchApps(apps, search.value)
    view.clear.hidden = !search.value
    view.count.textContent = search.value.trim()
      ? n('1 resultaat', '{count} resultaten', matches.size)
      : n('1 app', '{count} apps', matches.size)
    const tiles = [...matches].map(([id, target]) => createTile(id, target))
    choices.replaceChildren(...tiles)
    if (!tiles.length) {
      const empty = node('div', 'wp-empty')
      const clear = button(t('Zoekopdracht wissen'), null, 'wp-show-all')
      clear.addEventListener('click', () => view.clear.click())
      empty.append(node('p', '', t('Geen apps gevonden.')), clear)
      choices.append(empty)
    }
    setCurrent(active)
    showUnread(unread)
  }

  const toggle = bindLauncher(view, apps, go, draw)
  reset.addEventListener('click', () => {
    pins = defaults.slice()
    save()
  })
  drawRail()
  return { setCurrent, showUnread, toggle, rail, currentLabel }
}
