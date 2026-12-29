// SPDX-License-Identifier: AGPL-3.0-or-later
import { localView } from './bridge.js'
import { moduleId } from '../shared/initial-state.js'
import { applyTheme } from '../shared/theme.js'
import { node } from './dom.js'
import { isMailOrCalendarPane, selectMail } from './mail.js'
import { preloader } from './preload.js'
import { waitForApp, reloadParent } from './pane-ready.js'

const editorSelector =
  '#viewer, #iframeEditor, #euroofficeFrame, #euroofficeViewerFrame, #richdocumentsframe, .app-eurooffice #app > iframe'
export const hasEditor = (pane) => Boolean(pane?.frame.contentDocument?.querySelector(editorSelector))

export function createPanes({ state, apps, session, onResume, mark }) {
  const { current: topKey, enabled } = state
  const stage = node('div')
  stage.id = 'wp-stage'

  document.body.append(stage)
  const panes = new Map()
  const mainContent = () => document.querySelector('body > #content,body > #content-vue')
  const isLive = (frame) => frame?.parentNode === stage && !frame.inert
  const preload = preloader({
    apps,
    root: topKey,
    panes,
    createPane,
    enabled: enabled && state.preload !== false,
    canLoad(intent) {
      if (
        !session.allowShell ||
        location.search ||
        session.activeKey === 'document' ||
        document.body.matches('.wp-switching,.wp-assistant-cover,.wp-assistant-docked')
      )
        return false
      if (!intent && !['home', 'dashboard', 'files'].includes(session.entry?.app)) return false
      // A file editor, dialog or active input takes priority, also when the
      // current native application runs in its own browsing context.
      try {
        const doc = session.activeKey === topKey ? document : panes.get(session.activeKey)?.frame.contentDocument
        return (
          !!doc?.body &&
          doc.location.origin === location.origin &&
          !doc.activeElement?.matches('input,textarea,[contenteditable=true]') &&
          !doc.querySelector(editorSelector + ',dialog[open],[aria-modal=true]:not([hidden]),body.eurooffice-inline')
        )
      } catch {
        return false
      }
    },
  })
  function createPane(info, src) {
    const frame = node('iframe', 'wp-app-pane')
    const key = info.key
    frame.title = info.name
    frame.setAttribute('data-wp-pane', key)
    frame.setAttribute(
      'allow',
      "camera 'self'; microphone 'self'; display-capture 'self'; fullscreen 'self'; clipboard-write 'self'",
    )
    frame.inert = true
    frame.src = src
    const pane = { frame, key, ready: null, source: src, waitForApp: (previous) => waitForApp(pane, previous) }
    stage.append(frame)
    pane.waitForApp()
    frame.addEventListener('load', () => {
      try {
        const doc = frame.contentDocument
        if (!frame.inert && doc?.body?.id === 'body-login') reloadParent()
        else if (isLive(frame) && !document.body.classList.contains('wp-switching')) onResume(doc)
      } catch {}
    })
    panes.set(key, pane)
    return pane
  }
  function reveal(view, info, pane) {
    const frame = pane?.frame
    const target = frame ? frame.contentWindow : window
    const nextKey = frame ? pane.key : topKey
    // A native host remains clickable outside the embedded Appearance dialog.
    // Do not carry an unsaved preview into another app.
    if (session.activeKey === moduleId && nextKey !== moduleId) applyTheme(document, state.theme)
    session.activeKey = nextKey
    session.entry = view
    // Keep the previous surface on screen until the next is actually mounted.
    // The change below happens in one frame, without clearing the header or rail.
    if (topKey === moduleId && frame) localView({ app: 'external', path: '' })
    for (const cached of panes.values()) {
      if (cached.frame !== frame && !cached.frame.inert && cached.key === moduleId) {
        try {
          cached.frame.contentWindow.showOneSpaceView?.({ app: 'external', path: '' })
        } catch {}
      }
      cached.frame.inert = cached.frame !== frame
      cached.frame.classList.toggle('wp-shown', cached.frame === frame)
    }
    const original = mainContent()
    if (original) original.inert = !!frame
    document.body.classList.toggle('wp-overlaid', !!frame)
    stage.classList.toggle('wp-has-view', !!frame)
    if (nextKey === moduleId) {
      if (frame) target.showOneSpaceView?.(view)
      else localView(view)
    }
    if (isMailOrCalendarPane(nextKey)) selectMail(target, view)
    if (frame) {
      frame.title = info.name
      try {
        target.dispatchEvent(new target.Event('resize'))
      } catch {}
    } else if (nextKey !== moduleId) {
      window.dispatchEvent(new Event('resize'))
    }
    mark(view)
    preload.pause()
  }

  return { panes, stage, preload, isLive, createPane, reveal }
}
