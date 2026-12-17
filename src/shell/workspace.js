// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
import { node } from './dom.js'
import { catalogue } from './catalogue.js'
import { launcher } from './launcher.js'
import { connectHeader } from './header.js'
import { connectHost } from './bridge.js'
import { watchMail } from './mail.js'
import { createPanes } from './panes.js'
import { createPanelHost } from './panel-host.js'
import { createSwitchStatus } from './switch-status.js'
import { createNavigation } from './navigation.js'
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

  const originalTitle = document.title
  const routes = createHistory(state, apps, provider)
  const { remember, rootApp } = routes
  const controller = launcher(header, apps, user, (app, path, focus) =>
    focus ? navigation.launch({ app, path }) : navigation.go({ app, path }),
  )
  const recordRecent = connectHeader(state, apps, (input) => navigation.launch(input))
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
    controller.setCurrent(primary)
    recordRecent(primary)
    document.body.dataset.wpView = view.app
    if (current === moduleId || session.activeKey !== current)
      document.title = view.app === 'home' ? 'OneSpace' : (apps.get(view.app)?.name || t('Start')) + ' · OneSpace'
    else document.title = originalTitle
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
