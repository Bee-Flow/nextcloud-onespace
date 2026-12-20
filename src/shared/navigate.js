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

// Let links keep their native target when the shell is disabled.
export function previewResource(url, verify = null) {
  return !window.dispatchEvent(new CustomEvent('wp:file', { detail: { url, verify }, cancelable: true }))
}

export function openResource(url, verify = null) {
  if (!previewResource(url, verify)) location.assign(url)
}
