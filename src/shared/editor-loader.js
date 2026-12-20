// SPDX-License-Identifier: AGPL-3.0-or-later
import { local } from './workspace-url.js'

let modulePromise
function asset(href, path) {
  const url = local(href)
  if (
    !url ||
    url.hash ||
    !url.pathname.endsWith('/onespace/' + path) ||
    !/^\?v=[0-9]+(?:\.[0-9]+){1,3}$/.test(url.search)
  )
    throw new Error('Editor unavailable')
  return url.href
}

// Do not download the editors on Home, Files or a preloaded, hidden workspace.
export async function loadEditors(assets) {
  if (modulePromise) return modulePromise
  const script = asset(assets?.script, 'js/editors.js')
  const style = asset(assets?.style, 'css/editors.css')
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = style
  const css = new Promise((resolve, reject) => {
    link.onload = resolve
    link.onerror = reject
    document.head.append(link)
  })
  let timer
  modulePromise = Promise.race([
    Promise.all([import(/* @vite-ignore */ script), css]),
    new Promise((_, reject) => {
      timer = setTimeout(reject, 20000)
    }),
  ])
    .then(([entry]) => {
      if (typeof entry.mount !== 'function') throw new Error('Editor unavailable')
      return entry.mount
    })
    .catch((error) => {
      modulePromise = null
      link.remove()
      throw error
    })
    .finally(() => clearTimeout(timer))
  return modulePromise
}
