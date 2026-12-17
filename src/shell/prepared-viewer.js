// SPDX-License-Identifier: AGPL-3.0-or-later
// Keep Office, folders, downloads and custom file actions on their native
// routes. A ready, unused copy of Files can supply the standard NC Viewer.
const accepted = new Set([
  'text/plain',
  'text/markdown',
  'text/x-web-markdown',
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
  'image/gif',
])

export function supportedFile(file, url, viewer) {
  return !!(
    file &&
    accepted.has(file.type) &&
    typeof file.path === 'string' &&
    file.path.startsWith('/') &&
    !url.search &&
    !url.hash &&
    /\/f\/([0-9]+)\/?$/.exec(url.pathname)?.[1] === String(file.id) &&
    typeof viewer?.open === 'function' &&
    viewer.mimetypes?.includes(file.type)
  )
}

function waitForViewer(doc) {
  return new Promise((resolve) => {
    const observer = new MutationObserver(check)
    function finish(ok) {
      observer.disconnect()
      clearTimeout(timer)
      resolve(ok)
    }
    function check() {
      if (doc.getElementById('viewer')) finish(true)
    }
    observer.observe(doc.body, { childList: true })
    const timer = setTimeout(() => finish(false), 2500)
    check()
  })
}

export async function usePreparedViewer({ preload, panes, url, verify, user, current }) {
  const pane = preload.unused('files')
  if (!pane || typeof verify !== 'function' || panes.has('document')) return null
  let timer, opening
  try {
    // Do not compete with a navigation already selected in the meantime.
    const expiry = new Promise((resolve) => {
      timer = setTimeout(() => resolve([]), 2200)
    })
    const [file] = await Promise.race([Promise.all([verify(), pane.ready]), expiry])
    if (!file || !current() || !pane.mounted || pane !== preload.unused('files') || panes.has('document')) return null
    const win = pane.frame.contentWindow
    const doc = win.document
    if (
      win.location.origin !== location.origin ||
      doc.body?.dataset.wpApp !== 'files' ||
      win._nc_initial_state?.get('#initial-state-onespace-navigation')?.user !== user
    )
      return null
    const viewer = win.OCA?.Viewer
    if (!supportedFile(file, url, viewer) || doc.querySelector('#viewer,dialog[open]')) return null
    // Promote only an unused frame. A visited folder and any existing editor
    // always retain their own DOM, history, pending changes and scroll position.
    preload.take(pane)
    panes.delete('files')
    pane.key = 'document'
    pane.frame.dataset.wpPane = 'document'
    pane.frame.dataset.requested = 'true'
    pane.source = url.href
    panes.set(pane.key, pane)
    viewer.open({ path: file.path })
    opening = pane.opening = waitForViewer(doc)
    await opening
  } catch {
    return null
  } finally {
    clearTimeout(timer)
    if (opening && pane.opening === opening) delete pane.opening
  }
}
