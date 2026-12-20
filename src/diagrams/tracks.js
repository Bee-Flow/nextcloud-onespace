// SPDX-License-Identifier: AGPL-3.0-or-later
import { crosses } from './detour.js'
import { center } from './geometry.js'

// Treat both directions as one bundle. Straight lines and user-defined
// waypoints retain their exact geometry.
export function parallelGroups(links) {
  const groups = new Map()
  for (const link of links) {
    if (link.route !== 'orthogonal' || link.bendX != null) continue
    const key = [link.from, link.to].sort().join('/')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(link)
  }
  const first = new Map()
  for (const group of groups.values()) if (group.length > 1) first.set(group[0].id, group)
  return first
}

function normal(a, b) {
  return { x: Math.sign(a.y - b.y), y: Math.sign(b.x - a.x) }
}

// A port slides along the face of the card. Clip it back to sloping or
// rounded boundaries while preserving the axis of its incoming segment.
function port(point, shape, vertical) {
  const c = center(shape)
  const axis = vertical ? 'y' : 'x'
  const span = (vertical ? shape.h : shape.w) / 2
  const offset = vertical ? Math.abs(point.x - c.x) : Math.abs(point.y - c.y)
  const half = (vertical ? shape.w : shape.h) / 2
  const ratio = offset / half
  let inset = 0
  if (shape.type === 'decision') inset = span * ratio
  if (shape.type === 'ellipse') inset = span * (1 - Math.sqrt(1 - ratio * ratio))
  if (shape.type === 'terminator') {
    const radius = Math.min(half, span)
    const d = Math.max(0, offset - (half - radius))
    inset = radius - Math.sqrt(radius * radius - d * d)
  }
  point[axis] -= Math.sign(point[axis] - c[axis]) * inset
}

function shift(points, normals, distance, a, b) {
  const line = points.map((p, i) => {
    const before = normals[i - 1],
      after = normals[i]
    return {
      x: p.x + (before?.x || after?.x || 0) * distance,
      y: p.y + (before?.y || after?.y || 0) * distance,
    }
  })
  port(line[0], a, normals[0].x !== 0)
  port(line.at(-1), b, normals.at(-1).x !== 0)
  return line
}

// Offset one routed path as a whole, including its elbows. Narrow a bundle
// if the outer track would hit a card, leave the page or reverse a segment.
export function spread(group, points, a, b, page, paths) {
  if (points.length < 2) return
  const normals = points.slice(1).map((p, i) => normal(points[i], p))
  const face = (item, axis) => (axis.x ? item.w : item.h)
  const span = Math.min(face(a, normals[0]), face(b, normals.at(-1)))
  const spacing = Math.min(32, (span * 0.5) / (group.length - 1))
  const clear = (line) => {
    for (const [i, p] of line.entries()) {
      if (p.x < 0 || p.y < 0 || p.x > page.width || p.y > page.height) return false
      if (i) {
        const n = normal(line[i - 1], p)
        if (n.x !== normals[i - 1].x || n.y !== normals[i - 1].y) return false
      }
    }
    return !page.occupied.some((item) => item !== a && item !== b && crosses(line, item))
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    const step = spacing / 2 ** attempt
    const lines = group.map((_, i) => shift(points, normals, (i - (group.length - 1) / 2) * step, a, b))
    if (!lines.every(clear)) continue
    const axis = normals[0]
    const aligned = normals.every((n) => n.x === axis.x && n.y === axis.y)
    group.forEach((link, i) => {
      const points = link.from === a.id ? lines[i] : lines[i].reverse()
      const side = i === 0 ? -1 : i === group.length - 1 ? 1 : 0
      const outside = aligned && side ? { x: side * axis.x, y: side * axis.y, step } : null
      paths.set(link.id, { points, outside })
    })
    return
  }
}
