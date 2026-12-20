// SPDX-License-Identifier: AGPL-3.0-or-later
import { bounds, center } from './geometry.js'
import { intersects } from './model.js'

// Search only when an ordinary elbow would hit another shape. Axes come from
// card edges, not pixels, so even a 12,000 px page has a small search space.
const gap = 20
const clearance = 7
const turn = 30
const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

function hits(a, b, box) {
  return (
    Math.min(a.x, b.x) < box.x + box.w + clearance &&
    Math.max(a.x, b.x) > box.x - clearance &&
    Math.min(a.y, b.y) < box.y + box.h + clearance &&
    Math.max(a.y, b.y) > box.y - clearance
  )
}

export function crosses(path, box) {
  for (let i = 1; i < path.length; i++) {
    if (hits(path[i - 1], path[i], box)) return true
  }
  return false
}

function ports(shape, boxes, page) {
  const c = center(shape)
  const exits = [
    { x: c.x, y: shape.y - gap, axis: 'y' },
    { x: shape.x + shape.w + gap, y: c.y, axis: 'x' },
    { x: c.x, y: shape.y + shape.h + gap, axis: 'y' },
    { x: shape.x - gap, y: c.y, axis: 'x' },
  ]
  return exits.filter(
    (p) =>
      p.x >= 4 &&
      p.y >= 4 &&
      p.x <= page.width - 4 &&
      p.y <= page.height - 4 &&
      !boxes.some((box) => box !== shape && hits(c, p, box)),
  )
}

function rails(boxes, a, b, field, size, limit) {
  const positions = new Set([4, limit - 4, a[field], b[field]])
  for (const box of boxes) {
    positions.add(Math.max(4, Math.floor(box[field]) - gap))
    positions.add(Math.min(limit - 4, Math.ceil(box[field] + box[size]) + gap))
  }
  return [...positions].sort((a, b) => a - b)
}

function enqueue(queue, item) {
  let lo = 0
  let hi = queue.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (queue[mid].score <= item.score) hi = mid
    else lo = mid + 1
  }
  queue.splice(lo, 0, item)
}

function corners(step, end) {
  const path = [end]
  while (step) {
    const { x, y } = step
    const next = path.at(-1)
    const after = path.at(-2)
    if (after && ((x === next.x && x === after.x) || (y === next.y && y === after.y))) path.pop()
    path.push({ x, y })
    step = step.previous
  }
  return path.reverse()
}

function search(start, end, exits, entries, boxes, page) {
  const xs = rails(boxes, start, end, 'x', 'w', page.width)
  const ys = rails(boxes, start, end, 'y', 'h', page.height)
  const costs = new Map()
  const queue = []
  function add(i, j, axis, previous) {
    const x = xs[i]
    const y = ys[j]
    if (x == null || y == null) return
    const next = { x, y, i, j, axis, previous }
    const cost = previous.cost + distance(previous, next) + (previous.axis !== axis ? turn : 0)
    // Keep the arrival direction in the state. Turning on the next step costs more.
    const id = (j * xs.length + i) * 2 + Number(axis === 'y')
    if (costs.get(id) <= cost) return
    if (previous.previous && boxes.some((box) => hits(previous, next, box))) return
    costs.set(id, cost)
    enqueue(queue, { ...next, cost, id, score: cost + distance(next, end) })
  }
  for (const exit of exits)
    add(xs.indexOf(exit.x), ys.indexOf(exit.y), exit.axis, { ...start, axis: exit.axis, cost: 0 })
  let best
  let score = Infinity
  for (let n = 0; queue.length && n < 400 && page.remaining > 0; n++) {
    page.remaining--
    const step = queue.pop()
    if (step.score >= score) break
    if (costs.get(step.id) < step.cost) continue
    const entry = entries.find((p) => p.x === step.x && p.y === step.y)
    if (entry) {
      const total = step.score + (entry.axis !== step.axis ? turn : 0)
      if (total < score) {
        best = step
        score = total
      }
    }
    add(step.i + 1, step.j, 'x', step)
    add(step.i - 1, step.j, 'x', step)
    add(step.i, step.j + 1, 'y', step)
    add(step.i, step.j - 1, 'y', step)
  }
  return best && corners(best, end)
}

// The common case is a row or column of services. A two-corner bypass
// here avoids building a grid at all, including during drag previews.
function aligned(a, b, obstacles, page, free) {
  const start = center(a)
  const end = center(b)
  if (start.x !== end.x && start.y !== end.y) return
  const axis = start.y === end.y ? 'y' : 'x'
  const box = bounds([a, b, ...obstacles])
  const size = axis === 'y' ? 'h' : 'w'
  const limit = axis === 'y' ? page.height : page.width
  const low = Math.floor(box[axis]) - gap
  const high = Math.ceil(box[axis] + box[size]) + gap
  const tracks = start[axis] - low > high - start[axis] ? [high, low] : [low, high]
  for (const track of tracks) {
    if (track < 4 || track > limit - 4) continue
    const candidate = [start, { ...start, [axis]: track }, { ...end, [axis]: track }, end]
    if (free(candidate)) return candidate
  }
}

function avoid(a, b, path, page, objects) {
  if (!page.remaining) return
  const blocked = (path, shape) => shape !== a && shape !== b && crosses(path, shape)
  const obstacles = objects.filter((shape) => blocked(path, shape))
  if (!obstacles.length) return path
  const free = (points) => !objects.some((shape) => blocked(points, shape))
  const bypass = aligned(a, b, obstacles, page, free)
  if (bypass) return bypass
  const exits = ports(a, objects, page)
  const entries = ports(b, objects, page)
  if (!exits.length || !entries.length) return
  const { x, y, w, h } = bounds([a, b])
  const nearby = { x: x - 140, y: y - 140, w: w + 280, h: h + 280 }
  const boxes = new Set([a, b, ...obstacles.slice(0, 18)])
  for (const shape of objects) {
    if (boxes.size >= 20) break
    if (intersects(shape, nearby)) boxes.add(shape)
  }
  const candidate = search(center(a), center(b), exits, entries, [...boxes], page)
  // The graph is local. Check against every shape before accepting a shortcut.
  if (candidate && free(candidate)) return candidate
}

// Let later automatic lines pass around earlier captions. If their clearances
// close the last passage, keeping the line out of cards takes priority.
export function detour(a, b, path, page) {
  const result = avoid(a, b, path, page, page.occupied)
  if (result || page.occupied.length === page.shapes.length) return result
  return avoid(a, b, path, page, page.shapes)
}
