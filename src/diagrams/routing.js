// SPDX-License-Identifier: AGPL-3.0-or-later
import { center } from './geometry.js'
import { isContainer } from './containers.js'
import { connectorLabel } from './connectorLabels.js'
import { detour } from './detour.js'
import { parallelGroups, spread } from './tracks.js'

function boundary(item, towards) {
  const { x, y } = center(item)
  const dx = towards.x - x
  const dy = towards.y - y
  const ax = (Math.abs(dx) * 2) / item.w
  const ay = (Math.abs(dy) * 2) / item.h
  let scale = Math.max(ax, ay)
  if (item.type === 'decision') scale = ax + ay
  if (item.type === 'ellipse') scale = Math.hypot(ax, ay)
  if (item.type === 'data') scale = Math.max(ay, ax / 0.86)
  if (item.type === 'document' && dy > 0) scale = Math.max(ax, ay / 0.72)
  return { x: x + dx / (scale || 1), y: y + dy / (scale || 1) }
}

function orthogonal(a, b, width) {
  const start = center(a)
  const end = center(b)
  const xGap = Math.abs(end.x - start.x) - (a.w + b.w) / 2
  const yGap = Math.abs(end.y - start.y) - (a.h + b.h) / 2
  if (xGap > 35 && yGap > 35 && a.type === 'decision') {
    const elbow = { x: start.x, y: end.y }
    return [boundary(a, elbow), elbow, boundary(b, elbow)]
  }
  if (xGap < 10 && yGap < 10) {
    const right = Math.max(a.x + a.w, b.x + b.w) + 22
    const x = right <= width - 4 ? right : Math.max(4, Math.min(a.x, b.x) - 22)
    const upper = { x, y: start.y }
    const lower = { x, y: end.y }
    return [boundary(a, upper), upper, lower, boundary(b, lower)]
  }
  if (yGap >= 10 && (xGap < 10 || yGap > 50)) {
    const y = (end.y > start.y ? a.y + a.h + b.y : b.y + b.h + a.y) / 2
    const first = { x: start.x, y }
    const last = { x: end.x, y }
    return [boundary(a, first), first, last, boundary(b, last)]
  }
  const x = (end.x > start.x ? a.x + a.w + b.x : b.x + b.w + a.x) / 2
  const first = { x, y: start.y }
  const last = { x, y: end.y }
  return [boundary(a, first), first, last, boundary(b, last)]
}

function viaPoint(a, b, via, straight) {
  if (straight) return [boundary(a, via), via, boundary(b, via)]
  const start = center(a)
  const end = center(b)
  const between = (v, u, w) => v >= Math.min(u, w) && v <= Math.max(u, w)
  const outside = (shape) => Math.abs(via.y - center(shape).y) >= shape.h / 2
  // Prefer one shared run across the waypoint. At a corner, use
  // perpendicular runs so the line never doubles back on itself.
  const horizontal = between(via.x, start.x, end.x) && outside(a) && outside(b)
  const vertical = !horizontal && between(via.y, start.y, end.y)
  const firstVertical = horizontal || (!vertical && outside(a))
  const lastVertical = horizontal || (!vertical && !firstVertical)
  const exit = (p, vert) => (vert ? { x: p.x, y: via.y } : { x: via.x, y: p.y })
  const first = exit(start, firstVertical)
  const last = exit(end, lastVertical)
  return [boundary(a, first), first, via, last, boundary(b, last)]
}

function midpoint(points) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y))
  let target = lengths.reduce((a, b) => a + b, 0) / 2
  for (const [i, length] of lengths.entries()) {
    if (target <= length && length > 0) {
      const ratio = target / length
      return {
        x: points[i].x + ratio * (points[i + 1].x - points[i].x),
        y: points[i].y + ratio * (points[i + 1].y - points[i].y),
      }
    }
    target -= length
  }
  return points[0]
}

function arrow(point, previous, width) {
  if (!previous) return ''
  const angle = Math.atan2(point.y - previous.y, point.x - previous.x)
  const length = width + 7
  const x = Math.cos(angle) * length
  const y = Math.sin(angle) * length
  return `M${point.x} ${point.y}l${-x - y * 0.45} ${-y + x * 0.45}l${y * 0.9} ${-x * 0.9}Z`
}

function roundedPath(points) {
  const values = (p) => p.x + ' ' + p.y
  let path = 'M' + values(points[0])
  for (let i = 1; i < points.length; i++) {
    const current = points[i]
    const before = points[i - 1]
    const after = points[i + 1]
    if (!after || before.x === after.x || before.y === after.y) {
      path += 'L' + values(current)
      continue
    }
    const distance = (other) => Math.hypot(current.x - other.x, current.y - other.y)
    const radius = Math.min(13, distance(before) / 2, distance(after) / 2)
    const near = (p) =>
      values({
        x: current.x + ((p.x - current.x) * radius) / distance(p),
        y: current.y + ((p.y - current.y) * radius) / distance(p),
      })
    path += 'L' + near(before) + 'Q' + values(current) + ' ' + near(after)
  }
  return path
}

function space(nodes, width = 12000, height = 12000) {
  const shapes = [...nodes.values()].filter((item) => !isContainer(item))
  return { shapes, occupied: [...shapes], width, height, remaining: 12000 }
}

function automatic(a, b, page) {
  const direct = orthogonal(a, b, page.width)
  const other = detour(a, b, direct, page)
  if (!other || other === direct) return direct
  other[0] = boundary(a, other[1])
  other[other.length - 1] = boundary(b, other.at(-2))
  return other
}

function distinct(line) {
  return line.filter((point, i) => i === 0 || point.x !== line[i - 1].x || point.y !== line[i - 1].y)
}

export function route(link, nodes, page = space(nodes), track) {
  const a = nodes.get(link.from)
  const b = nodes.get(link.to)
  const manual = link.bendX != null ? { x: link.bendX, y: link.bendY } : null
  const straight = link.route === 'straight'
  const line = manual
    ? viaPoint(a, b, manual, straight)
    : straight
      ? [boundary(a, center(b)), boundary(b, center(a))]
      : track?.points || automatic(a, b, page)
  const points = distinct(line)
  const middle = midpoint(points)
  return {
    path: roundedPath(points),
    points,
    arrows:
      (link.arrows === 'both' ? arrow(points[0], points[1], link.strokeWidth) : '') +
      (link.arrows !== 'none' ? arrow(points.at(-1), points.at(-2), link.strokeWidth) : ''),
    ...connectorLabel(link.label, points, middle, page, track?.outside),
    bend: manual || middle,
  }
}

// Document edits and drag previews replace the page. A snapshot shares routes
// between the scene, selection handles, inline text editor and exported artwork.
const cache = new WeakMap()
export function pageRoutes(page) {
  if (cache.has(page)) return cache.get(page)
  const nodes = new Map(page.shapes.map((item) => [item.id, item]))
  const context = space(nodes, page.width, page.height)
  const groups = parallelGroups(page.connectors)
  const tracks = new Map()
  const lines = new Map()
  for (const item of page.connectors) {
    const group = groups.get(item.id)
    if (group) {
      const a = nodes.get(item.from),
        b = nodes.get(item.to)
      spread(group, distinct(automatic(a, b, context)), a, b, context, tracks)
    }
    lines.set(item.id, route(item, nodes, context, tracks.get(item.id)))
  }
  cache.set(page, lines)
  return lines
}
