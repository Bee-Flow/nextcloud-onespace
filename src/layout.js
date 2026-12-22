// SPDX-License-Identifier: AGPL-3.0-or-later
import { moduleId, readInitialState } from './shared/initial-state.js'
import { applyTheme } from './shared/theme.js'
import { loadPanel, panelEntry } from './shared/workspace-panel.js'
import { connectNative } from './shell/native.js'
import { connectEmbedded } from './shell/bridge.js'
import { mountWorkspace } from './shell/workspace.js'

function setup() {
  const state = readInitialState('navigation', null)
  const header = document.querySelector('#body-user > #header .header-start')
  if (!header || !state?.links?.[moduleId] || document.body.classList.contains('wp-modern')) return
  const { current, user } = state
  document.body.dataset.wpApp = current
  applyTheme(document, state.theme)
  document.body.classList.add('wp-modern')
  if (current === moduleId) document.body.classList.add('wp-home')
  // An app running in a pane keeps its own original JS context, styles and CSP.
  // Never send a URL, content or events to an unknown parent.
  const embedded =
    window.parent !== window &&
    window.frameElement?.hasAttribute('data-wp-pane') &&
    window.parent.oneSpaceHost?.user === user
  const panel = panelEntry(state)
  const adapter = window.top === window && panel ? loadPanel(panel) : null
  connectNative(state, embedded)

  if (embedded) return connectEmbedded(state, panel?.id)
  if (state.apps) mountWorkspace({ state, header, panel, adapter })
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, { once: true })
else setup()
