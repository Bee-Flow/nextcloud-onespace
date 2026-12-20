// SPDX-License-Identifier: AGPL-3.0-or-later
import { canLink } from './connections.js'
import { bounds, centerOf, clamp, translated } from './geometry.js'
import { check, createItem, limit, maxBytes, maxItems, maxText } from './model.js'

const gap = 24
export const canGrid = (items) => items.length >= 2 && items.every((item) => !item.locked && canLink(item))

function tracks(sizes) {
  let total = 0
  const offsets = sizes.map((size) => {
    const start = total
    total += size + gap
    return start
  })
  return { offsets, total: total - gap }
}

// Preserve approximate reading order. Pack rows and columns according to
// their widest and tallest members, without resizing or recoloring labels.
export function grid(items) {
  check(canGrid(items))
  const columns = items.length === 3 ? 3 : Math.ceil(Math.sqrt(items.length))
  const sorted = items.toSorted((a, b) => a.y - b.y || a.x - b.x)
  const rows = []
  const widths = Array(columns).fill(0)
  for (let i = 0; i < items.length; i += columns) {
    const row = sorted.slice(i, i + columns).sort((a, b) => a.x - b.x)
    rows.push(row)
    row.forEach((item, index) => {
      widths[index] = Math.max(widths[index], item.w)
    })
  }
  const horizontal = tracks(widths)
  const vertical = tracks(rows.map((row) => Math.max(...row.map((item) => item.h))))
  const box = bounds(items)
  const left = clamp(box.x, -limit, limit - horizontal.total)
  const top = clamp(box.y, -limit, limit - vertical.total)
  return rows.flatMap((row, i) =>
    row.map((item, j) => ({ ...item, x: left + horizontal.offsets[j], y: top + vertical.offsets[i] })),
  )
}

export function pasteOptions(text, remaining) {
  if (!text || text.length > maxBytes) return null
  const lines = []
  for (const [part] of text.matchAll(/[^\r\n]+/g)) {
    const line = part.trim()
    if (line) lines.push(line)
    if (lines.length > maxItems) break
  }
  const single = text.length <= maxText && remaining > 0
  const multiple = lines.length > 1 && lines.length <= remaining && lines.every((line) => line.length <= maxText)
  return { text, lines, single, multiple }
}

export function makeNotes(options, split, color, at) {
  check(split ? options.multiple : options.single)
  const labels = split ? options.lines : [options.text]
  const entries = labels.map((text) => createItem('note', color ? { text, color } : { text }))
  const placed = split ? grid(entries) : entries
  const middle = centerOf(bounds(placed))
  const dx = clamp(at.x - middle.x, -limit, limit - middle.x * 2)
  const dy = clamp(at.y - middle.y, -limit, limit - middle.y * 2)
  return placed.map((item) => translated(item, dx, dy))
}
