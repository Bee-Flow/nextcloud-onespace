// SPDX-License-Identifier: AGPL-3.0-or-later
import { isMailPane } from './mail.js'

// The official Mail client starts polling on mount. Only prepare clients that respect inert frames.
// Only known, local landing pages are eligible. In particular a link supplied
// by an external app, an editor, a chat and a shared URL must never execute here.
const roots = new Map([
  ['onespace', 'onespace'],
  ['files', 'files'],
  ['calendar', 'calendar'],
  ['onespace_calendar', 'onespace/calendar'],
  ['onespace_mail', 'onespace/mail'],
  ['beeflow_mail', 'beeflow_mail'],
  ['contacts', 'contacts'],
])
export function canPrepare(info, home) {
  if (!info || info.external || !roots.has(info.key)) return false
  try {
    const origin = new URL(home)
    const page = new URL(info.href, origin)
    if (page.origin !== origin.origin || page.username || page.password || page.search) return false
    const base = origin.pathname.replace(/\/apps\/onespace\/?$/, '').replace(/\/index\.php$/, '')
    const path = page.pathname.replace(/\/$/, '')
    const route = '/apps/' + roots.get(info.key)
    if (path !== base + route && path !== base + '/index.php' + route) return false
    if (info.key === 'onespace_calendar') return !page.hash || page.hash === '#/agenda'
    return !page.hash || (isMailPane(info.key) && ['#/agenda', '#/mail'].includes(page.hash))
  } catch {
    return false
  }
}

export function desktopBudget(env) {
  if (!env.online || env.hidden || env.saver || env.slow || env.cores < 4 || env.memory < 4) return 0
  if (!env.desktop) return 0
  return env.memory >= 8 && env.cores >= 6 ? 3 : 1
}

function budget() {
  const connection = navigator.connection
  return desktopBudget({
    online: navigator.onLine,
    hidden: document.hidden,
    desktop: matchMedia('(min-width: 1000px) and (hover:hover) and (pointer:fine)').matches,
    saver: connection?.saveData,
    slow: connection?.effectiveType?.includes('2g') || connection?.effectiveType === '3g',
    cores: navigator.hardwareConcurrency || 4,
    memory: navigator.deviceMemory || 4,
  })
}

// At most one idle load at a time. Never persist URLs, usage history or
// snapshots. A tab that is typing, editing or changing apps takes precedence.
export function preloader({ apps, root, panes, createPane, canLoad, enabled }) {
  let active = enabled,
    busy = false,
    timer,
    job,
    hover
  let last = performance.now()
  const queued = new Map()
  const attempted = new Set()
  const home = new URL(apps.get('home').href, location.href).href
  const allowed = (info) =>
    info && info.key !== root && !panes.has(info.key) && !attempted.has(info.key) && canPrepare(info, home)
  function release(pane) {
    if (queued.get(pane.key) !== pane) return
    clearTimeout(pane.expireIdle)
    queued.delete(pane.key)
    if (panes.get(pane.key) !== pane || !pane.frame.inert || pane.frame.dataset.requested === 'true') return
    panes.delete(pane.key)
    pane.abortWait?.()
    pane.frame.remove()
  }
  function take(pane) {
    if (!pane || queued.get(pane.key) !== pane) return
    queued.delete(pane.key)
    clearTimeout(pane.expireIdle)
  }
  function available(intent = false) {
    return active && !busy && window === window.top && budget() > queued.size && canLoad(intent)
  }
  function load(info, intent = false) {
    if (!available(intent) || !allowed(info)) return
    attempted.add(info.key)
    busy = true
    const pane = createPane(info, info.href)
    queued.set(pane.key, pane)
    pane.expireIdle = setTimeout(() => release(pane), 180000)
    pane.ready
      .catch(() => release(pane))
      .finally(() => {
        busy = false
        plan(480)
      })
  }
  function next() {
    job = null
    if (!available()) return
    if (performance.now() - last < 650) {
      plan(750)
      return
    }
    if (
      document.activeElement?.matches('input,textarea,[contenteditable=true]') ||
      document.querySelector('dialog[open],:popover-open,#viewer,.wp-quick,body.eurooffice-inline')
    )
      return
    // At most the first pinned landing pages, never a private conversation or
    // an editor. The joint Mail/Calendar route naturally occupies one slot.
    const pins = [...document.querySelectorAll('#wp-rail .wp-pinned a[data-app]')]
    const keys = pins.map((el) => el.dataset.app).filter((id) => ['home', 'files', 'mail', 'calendar'].includes(id))
    const entry = keys.map((id) => apps.get(id)).find(allowed)
    if (entry) load(entry)
  }
  function cancel() {
    clearTimeout(timer)
    if (job != null) window.cancelIdleCallback?.(job)
    job = null
  }
  function plan(ms = 750) {
    cancel()
    if (!active || busy || !budget()) return
    timer = setTimeout(() => {
      if (window.requestIdleCallback) job = window.requestIdleCallback(next)
      else next()
    }, ms)
  }
  function pause() {
    last = performance.now()
    clearTimeout(hover)
    plan()
  }
  function intent(e) {
    if (!active || busy || e.pointerType === 'touch' || !e.isTrusted) return
    const link = e.target.closest?.('#wp-rail a[data-app],#wp-launcher a[data-app],.wp-quick [data-shortcut]')
    if (link && link.contains(e.relatedTarget)) return
    clearTimeout(hover)
    if (!link) return
    const info = apps.get(link.dataset.app || link.dataset.shortcut)
    if (!allowed(info)) return
    hover = setTimeout(() => {
      if (link.matches(':hover,:focus-visible')) load(info, true)
    }, 120)
  }
  document.addEventListener('pointerover', intent, { passive: true })
  document.addEventListener('focusin', intent)
  for (const name of ['keydown', 'pointerdown', 'wheel'])
    document.addEventListener(name, pause, { capture: true, passive: true })
  function clear() {
    cancel()
    clearTimeout(hover)
    for (const pane of queued.values()) release(pane)
  }
  function recheck() {
    if (!budget()) clear()
    else pause()
  }
  document.addEventListener('visibilitychange', recheck)
  navigator.connection?.addEventListener?.('change', recheck)
  matchMedia('(min-width: 1000px) and (hover:hover) and (pointer:fine)').addEventListener('change', recheck)
  window.addEventListener('offline', recheck)
  window.addEventListener('online', recheck)
  window.addEventListener('pagehide', clear)
  if (document.readyState === 'complete') plan()
  else window.addEventListener('load', () => plan(), { once: true })
  return {
    take,
    unused(key) {
      const pane = queued.get(key)
      return pane && pane === panes.get(key) && pane.frame.inert && pane.frame.dataset.requested !== 'true'
        ? pane
        : null
    },
    pause,
    configure(value) {
      active = value
      if (!active) clear()
      else {
        attempted.clear()
        pause()
      }
    },
  }
}
