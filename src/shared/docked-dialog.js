// SPDX-License-Identifier: AGPL-3.0-or-later
// Native dialog modality belongs to the whole document. For a docked chat in
// that same document, keep the editor scoped to its app instead. The editor
// and the side panel stay reachable with a keyboard. Nested confirmations remain modal.
const releases = new WeakMap()
export function showEditor(dialog) {
  if (!dialog || dialog.open) return
  releases.get(dialog)?.()
  const doc = dialog.ownerDocument
  const root = dialog.parentElement
  if (
    doc.defaultView !== window.top ||
    !root?.matches('#wp-planner,#wp-tasks') ||
    !doc.body.classList.contains('wp-assistant-docked') ||
    !doc.querySelector('[data-wp-assistant-panel]:not([hidden])') ||
    doc.querySelector('dialog[open]')
  ) {
    dialog.showModal()
    return
  }
  const inert = new Set()
  const prior = doc.activeElement
  const shade = doc.createElement('div')
  shade.className = 'wp-editor-shade'
  shade.setAttribute('aria-hidden', 'true')
  shade.addEventListener('click', () => dialog.dispatchEvent(new Event('cancel', { cancelable: true })))
  dialog.classList.add('wp-docked-editor')
  dialog.before(shade)
  function guard() {
    if (!dialog.isConnected || !dialog.open) return release()
    for (const child of root.children) {
      if (child === shade || child === dialog || child.matches('dialog,[inert],[role=status],[role=alert]')) continue
      child.inert = true
      inert.add(child)
    }
  }
  const observer = new MutationObserver(guard)
  function release() {
    observer.disconnect()
    dialog.removeEventListener('close', release)
    dialog.classList.remove('wp-docked-editor')
    releases.delete(dialog)
    shade.remove()
    for (const el of inert) el.inert = false
    if (prior?.isConnected && doc.activeElement === doc.body) prior.focus({ preventScroll: true })
  }
  releases.set(dialog, release)
  dialog.addEventListener('close', release, { once: true })
  dialog.show()
  guard()
  observer.observe(root, { childList: true })
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
}
