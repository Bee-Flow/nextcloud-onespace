// SPDX-License-Identifier: AGPL-3.0-or-later
// Only a registered, installed provider can declare an entry. Never turn
// a URL from a navigation item, message or user preference into a script.
function localUrl(value) {
  if (typeof value !== 'string' || !value) return null
  try {
    const url = new URL(value, location.href)
    if (url.origin === location.origin && !url.username && !url.password) return url
  } catch { /* malformed extension metadata */ }
  return null
}

export function panelEntry(state) {
  const panel = state?.panel
  if (!panel || state.enabled === false ||
      !['provider','id','alias','name'].every(key => typeof panel[key] === 'string') ||
      !/^[a-z][a-z0-9_]{0,63}$/.test(panel.provider) ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(panel.id) || !/^[a-z][a-z0-9_-]{0,63}$/.test(panel.alias) ||
      !panel.name.trim() || !Array.isArray(state.apps)) return null
  const app = state.apps.find(entry => entry?.id === panel.id)
  if (!app || typeof app.app !== 'string' || !app.app || app.href !== state.links?.[panel.id]) return null
  const href = localUrl(app.href)
  const icon = localUrl(panel.icon)
  const script = localUrl(panel.script)
  if (!href || href.search || href.hash || !icon || !script || script.hash ||
      !script.pathname.endsWith('/' + panel.provider + '/js/assistant.js') ||
      !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(script.search)) return null
  return {...panel, app:app.app, href:href.href, icon:icon.href, script:script.href}
}

export function requestDraft(kind, title, href = '') {
  window.dispatchEvent(new CustomEvent('wp:assistant', {detail:{kind, title, href}}))
}

export async function loadPanel(panel) {
  let timer
  try {
    const adapter = await Promise.race([
      import(/* @vite-ignore */ panel.script),
      new Promise(resolve => {timer = setTimeout(resolve, 4000)}),
    ])
    if (adapter?.apiVersion === 1 && typeof adapter.connect === 'function') return adapter.connect
  } catch {
    // A missing optional asset must not break native navigation.
  } finally { clearTimeout(timer) }
}
