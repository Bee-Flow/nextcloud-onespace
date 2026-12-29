// SPDX-License-Identifier: AGPL-3.0-or-later
import { hasMailCalendar, isMailPane } from './mail.js'
import { local, workspaceUrls } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'

function initialApp(current, hash, links) {
  if (current === moduleId) return 'home'
  if (current === 'onespace_calendar' || current === 'beeflow_agenda') return 'calendar'
  if (isMailPane(current)) {
    const calendar = hasMailCalendar(current, links)
    return calendar && /^#\/agenda(?:\/|$)/.test(hash) ? 'calendar' : 'mail'
  }
  return current
}

export function createHistory(state, apps, panel) {
  const { current, links } = state
  const panelId = panel?.id || ''
  const directPanel = panel && current === panel.app && local(links[panelId])?.pathname === location.pathname
  const rootApp = directPanel ? panelId : initialApp(current, location.hash, links)
  const routes = workspaceUrls({
    initial: location.href,
    home: local(links[moduleId]),
    apps,
    root: rootApp,
    workspace: current === moduleId,
    embedded: directPanel,
    assistant: panelId,
    alias: panel?.alias,
  })
  const read = () => {
    const view = routes.read(location.hash)
    if (view.original && isMailPane(current) && !directPanel) view.app = initialApp(current, location.hash, links)
    return view
  }
  function remember(view, replace) {
    const url = routes.url(view)
    if (new URL(url, location.href).href !== location.href)
      history[replace ? 'replaceState' : 'pushState'](history.state, '', url)
  }

  function start({ go, mark, session }) {
    let lastLocation = location.href
    const update = () => {
      const view = read()
      const same = session.entry?.app === view.app && session.entry?.path === view.path
      // The full panel view sits over the current editor. A Back action
      // restores that exact surface without replacing its iframe or draft.
      if (document.body.dataset.wpView === panelId && view.app !== panelId && same) {
        lastLocation = location.href
        mark(session.entry)
        return
      }
      if (location.href === lastLocation && view.app === document.body.dataset.wpView && same) return
      lastLocation = location.href
      go(view, true)
    }
    window.addEventListener('popstate', update)
    window.addEventListener('hashchange', update)
    const initial = read()
    go(initial, true)
    // Replace old bookmarks in place. The frame keeps its native URL.
    if (
      routes.canonical ||
      (current === moduleId && initial.app === panelId) ||
      (!initial.original && apps.get(initial.app)?.parent)
    )
      remember(initial, true)
  }

  return { rootApp, directPanel, remember, start }
}
