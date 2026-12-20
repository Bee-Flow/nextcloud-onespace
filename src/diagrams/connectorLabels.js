// SPDX-License-Identifier: AGPL-3.0-or-later
import { intersects } from './model.js'
import { textLines } from './labels.js'

export function connectionName(item, endpoint) {
  const direction = item.arrows === 'both' ? ' ↔ ' : item.arrows === 'none' ? ' — ' : ' → '
  const link = endpoint(item.from) + direction + endpoint(item.to)
  return item.label ? item.label + ' · ' + link : link
}

function segments(points) {
  return points
    .slice(1)
    .map((b, i) => {
      const a = points[i]
      const dx = b.x - a.x
      const dy = b.y - a.y
      return { x: a.x + dx / 2, y: a.y + dy / 2, dx, dy, length: Math.hypot(dx, dy) }
    })
    .sort((a, b) => b.length - a.length)
}

function* candidates(points, w, h) {
  const longest = segments(points).slice(0, 4)
  for (const { x, y, dx, dy } of longest) {
    yield { x, y }
    yield { x: x + dx / 4, y: y + dy / 4 }
    yield { x: x - dx / 4, y: y - dy / 4 }
  }
  for (const { x, y, dx, dy } of longest) {
    const horizontal = Math.abs(dx) >= Math.abs(dy)
    for (const side of [-1, 1]) {
      if (horizontal) yield { x, y: y + side * (h / 2 + 5) }
      else yield { x: x + side * (w / 2 + 5), y }
    }
  }
}

function measure(text, points, middle) {
  const size = (w) => textLines(text, { ...middle, w, h: 55 }, 15, false)
  const normal = size(200)
  if (points.some((p) => p.y !== middle.y)) return normal
  // A short horizontal gap may fit the whole caption on two or three lines.
  // Leave room for arrowheads, and never shorten the text just to squeeze it in.
  const available = Math.abs(points.at(-1).x - points[0].x) - 30
  if (available < 30 || available >= normal.width) return normal
  const wrapped = size(available)
  return wrapped.lines.at(-1).endsWith('…') ? normal : wrapped
}

// Keep captions in the middle when possible, then try another part of the same
// line before placing text beside it. Never move a waypoint to move a caption.
export function connectorLabel(text, points, middle, page, outside) {
  if (!text) return { label: middle }
  const lines = measure(text, points, middle)
  const w = lines.width + 16
  const h = lines.height + 10
  const box = ({ x, y }) => ({ x: x - w / 2, y: y - h / 2, w, h })
  const free = (point) => {
    const rect = box(point)
    return (
      rect.x >= 0 &&
      rect.y >= 0 &&
      rect.x + w <= page.width &&
      rect.y + h <= page.height &&
      !page.occupied.some((other) => intersects(rect, other))
    )
  }
  let label = middle
  // Wide captions must not obscure the neighboring parallel line. Try
  // the outer side first when the gap is too narrow for both captions.
  if (outside && (outside.x ? w : h) > outside.step) {
    const candidate = { x: middle.x + outside.x * (w / 2 + 5), y: middle.y + outside.y * (h / 2 + 5) }
    if (free(candidate)) label = candidate
  }
  if (!free(label)) {
    for (const point of candidates(points, w, h)) {
      if (free(point)) {
        label = point
        break
      }
    }
  }
  page.occupied.push(box(label))
  return { label, caption: { ...lines, x: label.x, y: lines.y + label.y - middle.y } }
}
