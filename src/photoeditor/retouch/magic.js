// SPDX-License-Identifier: AGPL-3.0-or-later
import { clamp } from '../geometry.js'

function index(point, width, height) {
  return clamp(Math.floor(point.y), 0, height - 1) * width + clamp(Math.floor(point.x), 0, width - 1)
}

// Always compare against the original seed. Comparing against the last pixel
// lets a single click leak across an entire gradient.
export function magicWand({ data, width, height }, seed, tolerance, connected) {
  const start = index(seed, width, height)
  const mask = new Uint8Array(width * height)
  const rgba = data.subarray(start * 4, start * 4 + 4)
  const threshold = 3 * tolerance ** 2
  function match(i) {
    const p = i * 4
    if (Math.abs(data[p + 3] - rgba[3]) > tolerance) return false
    const r = data[p] - rgba[0]
    const g = data[p + 1] - rgba[1]
    const b = data[p + 2] - rgba[2]
    return r * r + g * g + b * b <= threshold
  }
  if (!connected) {
    for (let i = 0; i < mask.length; i++) if (match(i)) mask[i] = 255
    return mask
  }
  // The working image is bounded. An explicit queue avoids recursion on
  // a solid background and visits each matching pixel only once.
  const queue = new Uint32Array(mask.length)
  let length = 0
  function visit(i) {
    if (mask[i] || !match(i)) return
    mask[i] = 255
    queue[length++] = i
  }
  visit(start)
  for (let n = 0; n < length; n++) {
    const i = queue[n]
    if (i % width) visit(i - 1)
    if (i % width !== width - 1) visit(i + 1)
    if (i >= width) visit(i - width)
    if (i < mask.length - width) visit(i + width)
  }
  return mask
}

const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
function evenPath(points) {
  const segments = points.map((a, i) => distance(a, points[(i + 1) % points.length]))
  const total = segments.reduce((a, b) => a + b, 0)
  const count = Math.min(4096, Math.ceil(total / 1.35))
  const step = total / count
  const path = []
  let progress = 0
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]
    const length = segments[i]
    while (progress < length && path.length < count) {
      const t = progress / length
      path.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
      progress += step
    }
    progress -= length
  })
  return path
}

function normal(path, i) {
  const near = path[(i + path.length - 2) % path.length]
  const far = path[(i + 2) % path.length]
  const d = distance(near, far) || 1
  return { x: (far.y - near.y) / d, y: (near.x - far.x) / d }
}

function gradient(image, x, y, n) {
  const { data, width, height } = image
  const a = index({ x: x - n.x * 0.95, y: y - n.y * 0.95 }, width, height) * 4
  const b = index({ x: x + n.x * 0.95, y: y + n.y * 0.95 }, width, height) * 4
  const r = data[a] - data[b]
  const g = data[a + 1] - data[b + 1]
  const blue = data[a + 2] - data[b + 2]
  const alpha = data[a + 3] - data[b + 3]
  return Math.min(1, Math.hypot(r, g, blue, alpha) / 160)
}

function nextCost(costs, j) {
  let prev = j,
    best = costs[j]
  for (let k = Math.max(0, j - 3); k <= Math.min(j + 3, costs.length - 1); k++) {
    const cost = costs[k] + 0.095 * (j - k) ** 2
    if (cost < best) {
      best = cost
      prev = k
    }
  }
  return { prev, best }
}

// Search a strip on either side of the drawn outline. A smooth path through
// high-contrast boundaries wins over isolated flecks, with a bias to stay on
// the hand-drawn line on flat or low-contrast areas.
export function magneticLasso(image, points, radius) {
  if (!radius || points.length < 3) return points
  const path = evenPath(points)
  if (path.length < 8) return points
  const range = clamp(Math.round(radius), 1, 24)
  const count = range * 2 + 1
  const padding = Math.min(path.length, 32)
  const steps = path.length + padding * 2
  const links = new Uint8Array(steps * count)
  const normals = path.map((_, i) => normal(path, i))
  let costs = new Float64Array(count)
  let next = new Float64Array(count)
  for (let s = 0; s < steps; s++) {
    const i = (s + path.length - padding) % path.length
    const p = path[i],
      n = normals[i]
    for (let j = 0; j < count; j++) {
      const delta = j - range
      const { prev, best } = nextCost(costs, j)
      const edge = gradient(image, p.x + n.x * delta, p.y + n.y * delta, n)
      next[j] = best + 0.5 * (delta / range) ** 2 - edge
      links[s * count + j] = prev
    }
    ;[costs, next] = [next, costs]
  }
  let pick = costs.indexOf(Math.min(...costs))
  const answer = Array(path.length)
  for (let s = steps - 1; s >= padding; s--) {
    const i = s - padding
    if (i < path.length) {
      const offset = pick - range
      answer[i] = {
        x: clamp(path[i].x + normals[i].x * offset, 0, image.width),
        y: clamp(path[i].y + normals[i].y * offset, 0, image.height),
      }
    }
    pick = links[s * count + pick]
  }
  return answer
}
