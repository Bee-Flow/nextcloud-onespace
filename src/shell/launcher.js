// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'

import { button, node } from './dom.js'
import { createLauncherView, bindLauncher, link } from './launcher-view.js'

const keywords = {
  planner: 'deck kanban board bord sprint planning poker',
  tasks: 'my tasks mijn taken todo to do taak',
  diagrams: 'diagram visio vsdx graphml flowchart schema',
  photoeditor: 'image photo editor photos foto bewerken',
  whiteboards: 'whiteboard miro canvas brainstorm workshop',
  calendar: 'kalender calendar afspraaklinks afspraken vergadering boekingen bookings meeting plannen',
  spreed: 'chat gesprekken',
}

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
  function setCurrent(id) {
    active = id
    const entry = apps.get(id)
    currentLabel.textContent = id === 'home' ? '' : entry?.name || ''
    for (const el of [...shortcuts.children, ...choices.querySelectorAll('a')]) {
      if (el.dataset.app === id) el.setAttribute('aria-current', 'page')
      else el.removeAttribute('aria-current')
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
    draw()
  }
  function draw() {
    const term = search.value.toLocaleLowerCase().trim()
    // Keep a single tile and pin for the parent app. Searching specifically
    // for a child such as "My tasks" opens that view directly.
    const matches = new Map()
    for (const app of apps.values()) {
      if (!(app.name + ' ' + (keywords[app.id] || '')).toLocaleLowerCase().includes(term)) continue
      const id = app.parent || app.id
      if (apps.has(id) && (!app.parent || !matches.has(id))) matches.set(id, app)
    }
    const tiles = [...matches].map(([id, target]) => {
      const entry = apps.get(id)
      const tile = node('div', 'wp-app-tile')
      tile.append(link(entry, target))
      if (entry.id !== 'home' && !entry.external) {
        const pinned = pins.includes(entry.id)
        const pin = button(
          null,
          'pin',
          'wp-pin',
          (pinned ? t('Losmaken van appbalk') : t('Vastzetten in appbalk')) + ' · ' + entry.name,
        )
        pin.setAttribute('aria-pressed', String(pinned))
        pin.dataset.pin = entry.id
        pin.addEventListener('click', () => {
          pins = pinned ? pins.filter((id) => id !== entry.id) : [...pins, entry.id]
          save()
          ;[...choices.querySelectorAll('.wp-pin')].find((el) => el.dataset.pin === entry.id)?.focus()
        })
        tile.append(pin)
      }
      return tile
    })
    choices.replaceChildren(...tiles)
    if (!tiles.length) choices.append(node('p', '', t('Geen apps gevonden.')))
    setCurrent(active)
    showUnread(unread)
  }

  const toggle = bindLauncher(view, apps, go, draw)
  reset.addEventListener('click', () => {
    pins = defaults.slice()
    save()
  })
  drawRail()
  return { setCurrent, showUnread, toggle, rail }
}
