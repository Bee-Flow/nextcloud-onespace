// SPDX-License-Identifier: AGPL-3.0-or-later
// The rail and new bookmarks use the parent app. Keep the original view
// keys inside the workspace for old links, drafts and extension actions.
const parents = new Map([
  ['bookings', 'calendar'],
  ['tasks', 'planner'],
])

export const workspaceParent = (app) => parents.get(app)

export function readWorkspacePath(value) {
  const [first, ...parts] = value.split('/')
  let app = first
  if (workspaceParent(parts[0]) === app) app = parts.shift()
  return { app, path: parts.join('/') }
}

export function workspacePath(app, path = '') {
  const parent = workspaceParent(app)
  return (parent ? parent + '/' : '') + app + (path ? '/' + path : '')
}

// Native apps own their URLs. A workspace opened from the authenticated
// embedded app can publish the same links as a workspace opened from Home.
export function workspaceUrls({ initial, home, apps, root, workspace, embedded, assistant, alias: preferred }) {
  const first = new URL(initial)
  const canonical =
    embedded &&
    !first.search &&
    home &&
    home.origin === first.origin &&
    !home.username &&
    !home.password &&
    !home.search &&
    !home.hash &&
    /\/apps\/onespace\/?$/.test(home.pathname)
  const own = workspace || !!canonical
  const base = canonical ? home.href : first.origin + first.pathname + first.search
  const alias = preferred && apps.has(assistant) && !apps.has(preferred) ? preferred : assistant
  function read(hash) {
    if (hash === '#weergave' && own) return { app: 'home', path: 'weergave' }
    const prefix = own && hash.startsWith('#/') ? '#/' : '#onespace/'
    if (hash.startsWith(prefix)) {
      const { app: id, path } = readWorkspacePath(hash.slice(prefix.length))
      const app = id === alias ? assistant : id
      if (apps.has(app) && !apps.get(app).external) return { app, path }
    }
    return { app: root, path: '', original: true }
  }
  function url(view) {
    if (view.original && !canonical) return initial
    if (own && view.app === 'home') return base + (view.path === 'weergave' ? '#weergave' : '')
    const id = view.app === assistant ? alias : view.app
    return base + (own ? '#/' : '#onespace/') + workspacePath(id, view.path)
  }
  return { read, url, canonical: !!canonical }
}

export function local(value) {
  if (typeof value !== 'string' || !value) return null
  try {
    const url = new URL(value, location.href)
    if (url.protocol === location.protocol && url.origin === location.origin && !url.username && !url.password)
      return url
  } catch {
    /* malformed extension metadata */
  }
  return null
}
