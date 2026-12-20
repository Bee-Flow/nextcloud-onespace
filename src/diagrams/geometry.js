// SPDX-License-Identifier: AGPL-3.0-or-later
import { translatedBend } from './bends.js'
import { encloses, hierarchy, isContainer } from './containers.js'
import { clamp, minSize, snap } from './model.js'

export const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
export const center = (a) => ({ x: a.x + a.w / 2, y: a.y + a.h / 2 })
export function handlePoint(item, direction) {
  return {
    x: direction.includes('w') ? item.x : direction.includes('e') ? item.x + item.w : center(item).x,
    y: direction.includes('n') ? item.y : direction.includes('s') ? item.y + item.h : center(item).y,
  }
}

export function bounds(shapes) {
  if (!shapes.length) return null
  const x = Math.min(...shapes.map((item) => item.x))
  const y = Math.min(...shapes.map((item) => item.y))
  return {
    x,
    y,
    w: Math.max(...shapes.map((item) => item.x + item.w)) - x,
    h: Math.max(...shapes.map((item) => item.y + item.h)) - y,
  }
}

export function resize(shape, direction, point, page, grid) {
  let { x, y, w, h } = shape
  const px = snap(point.x, grid)
  const py = snap(point.y, grid)
  if (direction.includes('e')) w = clamp(px - x, minSize, page.width - x)
  if (direction.includes('s')) h = clamp(py - y, minSize, page.height - y)
  if (direction.includes('w')) {
    const right = x + w
    x = clamp(px, 0, right - minSize)
    w = right - x
  }
  if (direction.includes('n')) {
    const bottom = y + h
    y = clamp(py, 0, bottom - minSize)
    h = bottom - y
  }
  return { x, y, w, h }
}

function nearby(anchor, size, others, field, dimension) {
  let difference = 4
  let guide = null
  for (const other of others) {
    for (const fraction of [0, 0.5, 1]) {
      const expected = other[field] + fraction * other[dimension]
      const delta = expected - (anchor + fraction * size)
      if (Math.abs(delta) < Math.abs(difference)) {
        difference = delta
        guide = expected
      }
    }
  }
  return { value: guide == null ? anchor : Math.round(anchor + difference), guide }
}

export function move(page, ids, delta, grid) {
  const box = bounds(page.shapes.filter((item) => ids.has(item.id)))
  const others = page.shapes.filter((item) => !ids.has(item.id))
  const x = snap(box.x + delta.x, grid)
  const y = snap(box.y + delta.y, grid)
  const horizontal = nearby(x, box.w, grid ? others : [], 'x', 'w')
  const vertical = nearby(y, box.h, grid ? others : [], 'y', 'h')
  const dx = clamp(horizontal.value, 0, page.width - box.w) - box.x
  const dy = clamp(vertical.value, 0, page.height - box.h) - box.y
  const shapes = page.shapes.map((item) => (ids.has(item.id) ? { ...item, x: item.x + dx, y: item.y + dy } : item))
  const connectors = page.connectors.map((item) =>
    ids.has(item.from) && ids.has(item.to) ? translatedBend(item, page, dx, dy) : item,
  )
  return { page: { ...page, shapes, connectors }, guides: { x: horizontal.guide, y: vertical.guide } }
}

function distribute(shapes, box, field, size) {
  const sorted = shapes.toSorted((a, b) => a[field] - b[field])
  const gap = (box[size] - shapes.reduce((sum, item) => sum + item[size], 0)) / (sorted.length - 1)
  let cursor = box[field]
  const positions = new Map()
  for (const item of sorted) {
    positions.set(item.id, Math.round(cursor))
    cursor += item[size] + gap
  }
  return (item) => ({
    ...item,
    [field]: clamp(positions.get(item.id), box[field], box[field] + box[size] - item[size]),
  })
}

// Derive membership before changing any coordinates. Only outer selected
// frames own a translation, even when their children were selected too.
export function carryContents(page, next, roots) {
  const frames = roots.filter(isContainer)
  if (!frames.length) return next
  const positions = new Map(next.shapes.map((item) => [item.id, item]))
  const anchored = new Set(frames.map((item) => item.id))
  const shifts = new Map()
  for (const frame of frames) {
    const target = positions.get(frame.id)
    const delta = { x: target.x - frame.x, y: target.y - frame.y }
    if (!delta.x && !delta.y) continue
    for (const item of page.shapes) {
      if (item === frame || encloses(frame, item)) shifts.set(item.id, delta)
    }
  }
  if (!shifts.size) return next
  const shapes = next.shapes.map((item) => {
    const delta = shifts.get(item.id)
    if (!delta || anchored.has(item.id)) return item
    return {
      ...item,
      x: clamp(item.x + delta.x, 0, page.width - item.w),
      y: clamp(item.y + delta.y, 0, page.height - item.h),
    }
  })
  const connectors = next.connectors.map((item) => {
    const delta = shifts.get(item.from)
    return delta && delta === shifts.get(item.to) ? translatedBend(item, page, delta.x, delta.y) : item
  })
  return { ...next, shapes, connectors }
}

export function arrange(page, ids, operation) {
  const chosen = new Set(ids)
  const selected = page.shapes.filter(({ id }) => chosen.has(id))
  if (!selected.length) return page
  if (['back', 'front'].includes(operation)) {
    const rest = page.shapes.filter(({ id }) => !chosen.has(id))
    return { ...page, shapes: operation === 'back' ? [...selected, ...rest] : [...rest, ...selected] }
  }
  const { roots: shapes } = hierarchy(selected)
  if (shapes.length < 2) return page
  const box = bounds(shapes)
  const { x, y, w, h } = box
  const actions = {
    left: (item) => ({ ...item, x }),
    center: (item) => ({ ...item, x: x + Math.round((w - item.w) / 2) }),
    right: (item) => ({ ...item, x: x + w - item.w }),
    top: (item) => ({ ...item, y }),
    middle: (item) => ({ ...item, y: y + Math.round((h - item.h) / 2) }),
    bottom: (item) => ({ ...item, y: y + h - item.h }),
  }
  if (shapes.length >= 3) {
    actions.horizontal = distribute(shapes, box, 'x', 'w')
    actions.vertical = distribute(shapes, box, 'y', 'h')
  }
  if (!Object.hasOwn(actions, operation)) return page
  const roots = new Set(shapes)
  const moved = page.shapes.map((item) => {
    if (!roots.has(item)) return item
    const placed = actions[operation](item)
    return placed.x === item.x && placed.y === item.y ? item : placed
  })
  return carryContents(page, { ...page, shapes: moved }, shapes)
}
