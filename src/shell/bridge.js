// SPDX-License-Identifier: AGPL-3.0-or-later
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
import { applyTheme, themeId } from '../shared/theme.js'
import { t } from '../shared/i18n.js'
import { node } from './dom.js'
import { watchMail } from './mail.js'

function mailShortcuts(links, go) {
  const mail = links.onespace_mail || links.beeflow_mail
  const calendar = links.beeflow_mail || (links.onespace_calendar ?? (links.onespace_mail && links.calendar))
  if (!mail && !calendar) return
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || !e.ctrlKey || !e.shiftKey || e.altKey || e.metaKey || e.isComposing || e.repeat) return
    if (
      e.target.isContentEditable ||
      e.target.closest?.('input,textarea,select,[role="textbox"],dialog,[aria-modal=true]')
    )
      return
    if (!(e.code === 'Digit1' && mail) && !(e.code === 'Digit2' && calendar)) return
    e.preventDefault()
    go({ app: e.code === 'Digit1' ? 'mail' : 'calendar' })
  })
}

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
  mailShortcuts(state.links, (view) => notify('navigate', view))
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
  if (current === moduleId) {
    window.addEventListener('wp:theme-preview', (e) => notify('previewTheme', e.detail))
    window.addEventListener('wp:preference-failed', () => notify('preferenceFailed'))
  }
  window.addEventListener('wp:preference-saved', (e) => notify('preference', e.detail))
  watchMail(state, (app, count) => notify('mail', app, count))
  window.showOneSpaceView = localView
  notify('mounted')
}

// Inactive preloaded panes may report readiness and their unread count.
// They must never initiate navigation or send context to a provider.
export function connectHost({ state, apps, views, navigation, panel, currentMail, session }) {
  const { user, current, links } = state
  const { panes, isLive, stage, preload } = views
  const { go, openDocument } = navigation
  const { id: panelId, invoke } = panel
  function userPane(frame) {
    const doc = frame.contentDocument
    const nav = doc?.defaultView?._nc_initial_state?.get('#initial-state-onespace-navigation')
    return nav?.user === user && doc?.body?.classList.contains('wp-pane') ? doc : null
  }
  function isHome(frame) {
    return (
      frame?.parentNode === stage &&
      panes.get(moduleId)?.frame === frame &&
      userPane(frame)?.body.dataset.wpApp === moduleId
    )
  }
  function preferenceFailed() {
    document.getElementById('wp-preference-error')?.remove()
    const notice = node('div', '', t('Weergave kon niet worden opgeslagen.'))
    notice.id = 'wp-preference-error'
    notice.setAttribute('role', 'alert')
    document.body.append(notice)
    setTimeout(() => notice.remove(), 6500)
  }
  function syncTheme(theme) {
    if (theme === undefined) return
    state.theme = themeId(theme)
    applyTheme(document, state.theme)
    for (const { frame } of panes.values()) {
      const doc = userPane(frame)
      if (doc) applyTheme(doc, state.theme)
    }
  }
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
    previewTheme(frame, theme) {
      if (isLive(frame) && panes.get(moduleId)?.frame === frame) applyTheme(document, theme)
    },
    preference(frame, value) {
      if (isLive(frame)) panel.preference(value)
      // Saving can finish after the user switches apps. Only the registered
      // Home document can synchronize a saved palette while inactive.
      if (isHome(frame)) syncTheme(value?.theme)
    },
    preferenceFailed(frame) {
      if (isHome(frame)) preferenceFailed()
    },
    activity(frame) {
      if (isLive(frame)) preload.pause()
    },
    mounted(frame) {
      if (frame.parentNode !== stage) return
      const pane = panes.get(frame.dataset.wpPane)
      if (pane?.frame === frame) {
        const doc = userPane(frame)
        if (doc) applyTheme(doc, state.theme)
        pane.check?.()
      }
    },
  }
  window.addEventListener('wp:navigate', (event) => {
    if (!apps.has(event.detail.app)) return
    event.preventDefault()
    go(event.detail)
  })
  window.addEventListener('wp:preference-failed', preferenceFailed)
  window.addEventListener('wp:preference-saved', (event) => {
    panel.preference(event.detail)
    syncTheme(event.detail?.theme)
  })
  // Delegate explicit, trusted document actions from the start page.
  window.addEventListener('wp:file', (e) => {
    if (!session.allowShell || current !== moduleId || !local(e.detail?.url)) return
    e.preventDefault()
    openDocument(e.detail)
  })
  mailShortcuts(links, go)
}
