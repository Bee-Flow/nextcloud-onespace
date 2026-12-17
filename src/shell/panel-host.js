// SPDX-License-Identifier: AGPL-3.0-or-later
import { panelEntry } from '../shared/workspace-panel.js'

// Own all optional extension hooks here. No feature or pane needs to
// depend on provider code, and a failed connection never blocks the shell.
export function createPanelHost({ state, apps, session, views, adapter, panelId, rootApp, openSharedApp, onRestore }) {
  const { user, current: topKey } = state
  const { panes, preload, isLive } = views
  let assistant
  function panelReady() {
    const active = session.allowShell && !!assistant
    document.body.classList.toggle('wp-assistant-ready', active)
    for (const { frame } of panes.values()) {
      const doc = frame.contentDocument
      const nav = doc?.defaultView?._nc_initial_state?.get('#initial-state-onespace-navigation')
      doc?.body?.classList.toggle('wp-assistant-ready', active && nav?.user === user && panelEntry(nav)?.id === panelId)
    }
  }
  function disconnect(candidate) {
    assistant = null
    try {
      candidate?.setEnabled?.(false)
    } catch {
      /* Already unavailable. */
    }
    panelReady()
    console.warn('OneSpace: optional assistant unavailable')
  }
  // An optional panel may be unavailable or replaced during a rolling update.
  // Never let a failing hook interrupt navigation or leave active controls.
  function invoke(method, ...args) {
    if (!assistant || (!session.allowShell && method !== 'setEnabled')) return false
    try {
      assistant[method](...args)
      return true
    } catch {
      disconnect(assistant)
      return false
    }
  }
  function preference(value) {
    const changed = session.allowShell !== !!value?.enabled
    session.allowShell = !!value?.enabled
    preload.configure(session.allowShell && value.preload !== false)
    if (changed) {
      invoke('setEnabled', session.allowShell)
      panelReady()
    }
  }
  // Only a direct request for the assistant may have to wait for its module.
  // Home and the native panes remain usable if that request stalls or fails.
  const ready = adapter
    ?.then((connect) => {
      if (!connect || !session.allowShell) return
      const candidate = connect({
        state,
        apps,
        isLive,
        openSharedApp,

        current: () => ({
          entry: session.entry,
          activeKey: session.activeKey,
          topKey,
          frame: panes.get(session.activeKey)?.frame,
          allowShell: session.allowShell,
        }),
        onRestore,
      })
      if (!candidate) return
      const hooks = ['change', 'open', 'draft', 'suspend', 'resume', 'setEnabled']
      if (!hooks.every((name) => typeof candidate[name] === 'function')) return disconnect(candidate)
      try {
        candidate.change(session.entry?.app || rootApp)
      } catch {
        return disconnect(candidate)
      }
      assistant = candidate
      window.addEventListener('wp:assistant', (event) => {
        if (session.activeKey === topKey && !document.body.classList.contains('wp-assistant-cover'))
          invoke('draft', event.detail)
      })
      panelReady()
    })
    .catch(() => disconnect(assistant))

  return {
    id: panelId,
    ready,
    invoke,
    preference,
    get active() {
      return session.allowShell && !!assistant
    },
  }
}
