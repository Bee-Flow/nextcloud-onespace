// SPDX-License-Identifier: AGPL-3.0-or-later
import { workspacePath } from './workspace-url.js'

export function navigate(app, path = '', replace = false) {
  const request = new CustomEvent('wp:navigate', {
    detail: { app, path: String(path || '').replace(/^\/+/, ''), replace },
    cancelable: true,
  })
  if (window.dispatchEvent(request)) {
    const next = '#/' + workspacePath(app, request.detail.path)
    if (replace) location.replace(next)
    else location.hash = next
  }
}

export function openResource(url, verify = null) {
  if (window.dispatchEvent(new CustomEvent('wp:file', { detail: { url, verify }, cancelable: true })))
    location.assign(url)
}
