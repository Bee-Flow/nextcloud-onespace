// SPDX-License-Identifier: AGPL-3.0-or-later
import { diagramContext } from './commands.js'

function visibleWithin(container) {
  const box = container.getBoundingClientRect()
  const left = Math.max(0, box.left)
  const top = Math.max(0, box.top)
  const right = Math.min(window.innerWidth, box.right)
  const bottom = Math.min(window.innerHeight, box.bottom)
  return (node) => {
    const rect = node.getBoundingClientRect()
    return (
      Math.max(rect.left, left) < Math.min(rect.right, right) && Math.max(rect.top, top) < Math.min(rect.bottom, bottom)
    )
  }
}

function displayedItems(editor, root) {
  const ids = new Set()
  const viewport = root.querySelector('.od-viewport')
  if (!viewport || root.querySelector('.od-curtain')) return ids
  const inside = visibleWithin(viewport)
  // Limit the offer to drawing objects. Labels and icons in the library, the
  // inspector's object index, search fields and template thumbnails are private.
  for (const node of viewport.querySelectorAll('.od-sheet [data-item]')) {
    if (!inside(node)) continue
    const text = node.querySelector('text')
    if (text?.textContent && !inside(text)) continue
    ids.add(node.dataset.item)
  }
  for (const line of editor.page.connectors) {
    if (!ids.has(line.from) || !ids.has(line.to)) ids.delete(line.id)
  }
  return ids
}

export function pendingInput(root, canvas) {
  return Boolean(
    canvas?.busy ||
    root?.querySelector('.od-inspector :is(input:not([type="search"]),select,textarea):focus:not([readonly]):enabled'),
  )
}

export function visibleDiagramContext(editor, root, canvas) {
  if (!editor.ready || !root?.isConnected || !root.getClientRects().length) return { ready: false }
  const tabs = root.querySelector('.od-tabs')
  if (!tabs) return { ready: false }
  const visible = visibleWithin(tabs)
  const pages = new Set([...tabs.querySelectorAll('[data-page]')].filter(visible).map((tab) => tab.dataset.page))
  const pending = pendingInput(root, canvas)
  const ids = pending ? new Set() : displayedItems(editor, root)
  return { ...diagramContext(editor, 0, { ids, pages }), pending }
}
