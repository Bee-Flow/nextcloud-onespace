// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
import { resumeTaskPath } from '../shared/planner-path.js'
import { node } from './dom.js'
import { catalogue } from './catalogue.js'
import { launcher } from './chrome/launcher.js'
import { connectHeader } from './header/header.js'
import { connectHost } from './bridge.js'
import { watchMail } from './mail.js'
import { createPanes } from './panes.js'
import { createPanelHost } from './panel-host.js'
import { createSwitchStatus } from './switch-status.js'
import { createNavigation } from './navigation.js'
import { connectTitle } from './title.js'
import { createHistory } from './history.js'

export function mountWorkspace({ state, header, panel: provider, adapter }) {
  const { current, enabled, user } = state
  const session = { entry: null, activeKey: current, allowShell: enabled }
  document.body.classList.add('wp-with-rail', 'wp-shell')
  const apps = catalogue(state)
  if (state.mark && local(state.mark)) {
    const favicon = node('link')
    favicon.rel = 'icon'
    favicon.type = 'image/svg+xml'
    favicon.href = state.mark
    favicon.setAttribute('sizes', 'any')
    document.head.append(favicon)
  }

  const routes = createHistory(state, apps, provider)
  const { remember, rootApp } = routes
  // Only a click on the shared Planner shortcut resumes the last view.
  // Explicit links, new-item commands, history and extensions pick their own.
  let taskPath = null
  function shortcut(input, focus = true) {
    const resume = input.app === 'planner' && !input.path && taskPath !== null
    const target = resume ? { app: 'tasks', path: taskPath } : input
    return focus ? navigation.launch(target) : navigation.go(target)
  }
  const controller = launcher(header, apps, user, (app, path, focus) => shortcut({ app, path }, !!focus))
  const setTitle = connectTitle(controller.currentLabel, current !== moduleId)
  const recordRecent = connectHeader(state, apps, shortcut)
  const views = createPanes({ state, apps, session, mark, onResume: (doc) => panel.invoke('resume', doc) })
  const panel = createPanelHost({
    state,
    apps,
    session,
    views,
    adapter,
    panelId: provider?.id || '',
    rootApp,
    openSharedApp: (app, signal) => navigation.openSharedApp(app, signal),
    onRestore() {
      const restored = session.entry || { app: rootApp, path: '', original: rootApp !== 'home' }
      mark(restored)
      remember(restored, true)
    },
  })
  const status = createSwitchStatus({ views, rail: controller.rail, panel })
  const navigation = createNavigation({ state, apps, session, views, panel, status, routes, mark })

  function mark(view, fullPanel = false) {
    if (!fullPanel) panel.invoke('change', view.app)
    const primary = apps.get(view.app)?.parent || view.app
    if (primary === 'planner') taskPath = view.app === 'tasks' ? resumeTaskPath(view.path) : null
    controller.setCurrent(view.app)
    recordRecent(primary)
    document.body.dataset.wpView = view.app
    const native = current !== moduleId && session.activeKey === current && !fullPanel
    const label = primary === 'home' ? '' : apps.get(primary)?.name
    const title = view.app === 'tasks' ? primary : view.app
    setTitle(label, native ? null : view.app === 'home' ? '' : apps.get(title)?.name || t('Start'))
  }
  const currentMail = (app, count, frame) => {
    controller.showUnread(count)
    if (session.activeKey !== 'beeflow_mail' || !session.entry || !apps.has(app)) return
    if (frame && frame !== views.panes.get(session.activeKey)?.frame) return
    if (session.entry.app !== app) {
      session.entry = { app, path: '' }
      mark(session.entry)
      remember(session.entry, true)
    }
  }
  if (current === 'beeflow_mail') watchMail(currentMail)

  connectHost({ state, apps, views, navigation, panel, currentMail, session })
  routes.start({ go: navigation.go, mark, session })
}
