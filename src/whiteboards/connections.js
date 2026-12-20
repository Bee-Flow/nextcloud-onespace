// SPDX-License-Identifier: AGPL-3.0-or-later
import { centerOf, clamp, coordinate, distance, drawnItem, precision, translated } from './geometry.js'
import { newId } from './model.js'

export const canLink = (item) => item && ['note', 'text', 'rectangle', 'ellipse', 'diamond'].includes(item.type)
export const connected = (item) => item.type === 'arrow' && Boolean(item.from || item.to)

export function linkTarget(items, point, exclude = '') {
  return items.findLast(
    (item) =>
      canLink(item) &&
      item.id !== exclude &&
      point.x >= item.x &&
      point.x <= item.x + item.w &&
      point.y >= item.y &&
      point.y <= item.y + item.h,
  )
}

// Intersect the center-to-center line with the outline of each connected object.
function edge(item, toward) {
  const center = centerOf(item)
  const dx = toward.x - center.x
  const dy = toward.y - center.y
  const x = Math.abs(dx) / (item.w / 2)
  const y = Math.abs(dy) / (item.h / 2)
  const factor = item.type === 'ellipse' ? Math.hypot(x, y) : item.type === 'diamond' ? x + y : Math.max(x, y)
  const fraction = Math.min(1, 1 / factor + 7 / Math.max(1, distance(center, toward)))
  return { x: center.x + dx * fraction, y: center.y + dy * fraction }
}
function ends(arrow) {
  const { x, y, w, h, flipX, flipY } = arrow
  return [
    { x: x + (flipX ? w : 0), y: y + (flipY ? h : 0) },
    { x: x + (flipX ? 0 : w), y: y + (flipY ? 0 : h) },
  ]
}

export function resolveLink(arrow, index) {
  if (!connected(arrow)) return arrow
  const from = index.get(arrow.from)
  const to = index.get(arrow.to)
  const [a, b] = ends(arrow)
  const start = canLink(from) ? edge(from, canLink(to) ? centerOf(to) : b) : a
  const end = canLink(to) ? edge(to, canLink(from) ? centerOf(from) : a) : b
  return {
    ...arrow,
    x: precision(Math.min(start.x, end.x)),
    y: precision(Math.min(start.y, end.y)),
    w: Math.max(1, precision(Math.abs(end.x - start.x))),
    h: Math.max(1, precision(Math.abs(end.y - start.y))),
    flipX: end.x < start.x,
    flipY: end.y < start.y,
  }
}
function fallback(item) {
  return {
    ...item,
    x: coordinate(item.x),
    y: coordinate(item.y),
    w: clamp(item.w, 1, 20000),
    h: clamp(item.h, 1, 20000),
  }
}
export function attach(arrow, from, to) {
  const nodes = new Map()
  const linked = { ...arrow }
  if (canLink(from)) {
    linked.from = from.id
    nodes.set(from.id, from)
  }
  if (canLink(to)) {
    linked.to = to.id
    nodes.set(to.id, to)
  }
  return fallback(resolveLink(linked, nodes))
}
export function connect(from, to, color = '#617295') {
  return attach(drawnItem(centerOf(from), centerOf(to), 'arrow', color), from, to)
}
export function detach(arrow, index) {
  const result = fallback(resolveLink(arrow, index))
  delete result.from
  delete result.to
  return result
}
export function copyObjects(items, dx, dy) {
  const keys = new Map(items.map((item) => [item.id, newId()]))
  return items.map((item) => {
    const copy = translated({ ...fallback(item), id: keys.get(item.id), votes: {}, locked: false }, dx, dy)
    for (const end of ['from', 'to']) {
      if (keys.has(item[end])) copy[end] = keys.get(item[end])
      else delete copy[end]
    }
    return copy
  })
}
