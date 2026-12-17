// SPDX-License-Identifier: AGPL-3.0-or-later
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
import { watchMail } from './mail.js'

export function localView(view) {
  window.oneSpaceView = view
  window.dispatchEvent(new CustomEvent('wp:view', { detail: view }))
  if (view.app === 'home' && view.path === 'weergave') window.dispatchEvent(new Event('wp:preferences'))
  window.dispatchEvent(new Event('resize'))
}

// Only the checked same-user host in layout.js can receive pane events.
export function connectEmbedded(state, panelId) {
  const { current, enabled } = state
  document.body.classList.add('wp-pane')
  const target = window.parent.oneSpaceHost
  if (panelId && target.panelId === panelId && target.assistantReady) document.body.classList.add('wp-assistant-ready')
  const notify = (method, ...args) => target[method]?.(window.frameElement, ...args)
  window.addEventListener('wp:navigate', (event) => {
    event.preventDefault()
    notify('navigate', event.detail)
  })
  window.addEventListener('wp:file', (e) => {
    if (!local(e.detail?.url) || !enabled) return
    e.preventDefault()
    notify('file', e.detail)
  })
  window.addEventListener('keydown', (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === 'k' &&
      !e.altKey &&
      !e.shiftKey &&
      !e.defaultPrevented &&
      !e.target.closest('input,textarea,[contenteditable=true]')
    ) {
      e.preventDefault()
      notify('search')
    }
  })
  if (panelId && target.panelId === panelId)
    window.addEventListener('wp:assistant', (event) => notify('assistant', event.detail))
  if (enabled && state.preload !== false) {
    for (const name of ['keydown', 'pointerdown', 'wheel'])
      document.addEventListener(name, () => notify('activity'), { capture: true, passive: true })
  }
  window.addEventListener('wp:preference-saved', (e) => notify('preference', e.detail))
  if (current === 'beeflow_mail') watchMail((app, count) => notify('mail', app, count))
  window.showOneSpaceView = localView
  notify('mounted')
}

// Inactive preloaded panes may report readiness and their unread count.
// They must never initiate navigation or send context to a provider.
export function connectHost({ state, apps, views, navigation, panel, currentMail, session }) {
  const { user, current, links } = state
  const { panes, isLive, stage, preload } = views
  const { go, openDocument } = navigation
  const { id: panelId, invoke, preference } = panel
  window.oneSpaceHost = {
    user,
    panelId,
    get assistantReady() {
      return panel.active
    },
    assistant(frame, detail) {
      if (isLive(frame) && !document.body.classList.contains('wp-assistant-cover')) invoke('draft', detail)
    },
    file(frame, detail) {
      if (isLive(frame) && local(detail?.url)) openDocument(detail)
    },
    navigate(frame, detail) {
      if (isLive(frame)) go(detail)
    },
    mail(frame, app, count) {
      if (frame?.parentNode === stage) currentMail(app, count, frame)
    },
    search(frame) {
      if (isLive(frame)) document.querySelector('#header .unified-search-input__field')?.click()
    },
    preference(frame, value) {
      if (isLive(frame)) preference(value)
    },
    activity(frame) {
      if (isLive(frame)) preload.pause()
    },
    mounted(frame) {
      if (frame.parentNode !== stage) return
      const pane = panes.get(frame.dataset.wpPane)
      if (pane?.frame === frame) pane.check?.()
    },
  }
  window.addEventListener('wp:navigate', (event) => {
    if (!apps.has(event.detail.app)) return
    event.preventDefault()
    go(event.detail)
  })
  window.addEventListener('wp:preference-saved', (event) => preference(event.detail))
  // Delegate explicit, trusted document actions from the start page.
  window.addEventListener('wp:file', (e) => {
    if (!session.allowShell || current !== moduleId || !local(e.detail?.url)) return
    e.preventDefault()
    openDocument(e.detail)
  })
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || !e.ctrlKey || !e.shiftKey || e.altKey || !links.beeflow_mail) return
    if (e.code === 'Digit1' || e.code === 'Digit2') {
      e.preventDefault()
      go({ app: e.code === 'Digit1' ? 'mail' : 'calendar' })
    }
  })
}
