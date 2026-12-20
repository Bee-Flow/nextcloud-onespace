// SPDX-License-Identifier: AGPL-3.0-or-later
import { createItem, limit } from './model.js'

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
export const precision = (value) => Math.round(value * 100) / 100
export const coordinate = (value) => clamp(precision(value), -limit, limit)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const centerOf = ({ x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2 })
export const intersects = (a, b) => a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y
export const contains = (a, b) => b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h

export function bounds(items, padding = 0) {
  if (!items.length) return null
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const { x, y, w = 0, h = 0 } of items) {
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x + w)
    bottom = Math.max(bottom, y + h)
  }
  return { x: left - padding, y: top - padding, w: right - left + padding * 2, h: bottom - top + padding * 2 }
}

export function translated(item, dx, dy) {
  return { ...item, x: coordinate(item.x + dx), y: coordinate(item.y + dy) }
}
export function centerItem(item, point) {
  const center = centerOf(item)
  return translated(item, point.x - center.x, point.y - center.y)
}
export function drawOrder(a, b) {
  // A frame remains behind its contents even if added after them.
  const layer = (item) => (item.type === 'frame' ? 0 : item.type === 'arrow' ? 1 : 2)
  return layer(a) - layer(b) || a.z - b.z || (a.id < b.id ? -1 : 1)
}

export function withContents(selection, items) {
  const frames = selection.filter((item) => item.type === 'frame')
  if (!frames.length) return selection
  const ids = new Set(selection.map((item) => item.id))
  return items.filter((item) => ids.has(item.id) || frames.some((frame) => contains(frame, item)))
}

function drawingBox(rect, min) {
  return {
    x: coordinate(rect.x),
    y: coordinate(rect.y),
    w: clamp(precision(rect.w), min, 20000),
    h: clamp(precision(rect.h), min, 20000),
  }
}

export function drawnItem(start, end, type, color, points = [], click = false) {
  const fields = color ? { color } : {}
  if (type !== 'pen' && click) return centerItem(createItem(type, fields), start)
  const arrow = type === 'arrow'
  const box = drawingBox(bounds(type === 'pen' ? points : [start, end]), arrow || type === 'pen' ? 1 : 44)
  if (arrow) Object.assign(fields, { flipX: end.x < start.x, flipY: end.y < start.y })
  if (type === 'pen') {
    const unit = (value) => clamp(Math.round(value * 10000) / 10000, 0, 1)
    fields.points = points.map((point) => [unit((point.x - box.x) / box.w), unit((point.y - box.y) / box.h)])
    if (fields.points.length === 1) fields.points.push([1, 1])
  }
  return createItem(type, { ...box, ...fields })
}

export function resized(item, corner, dx, dy) {
  const minimum = ['pen', 'arrow'].includes(item.type) ? 1 : 40
  const left = corner.includes('w')
  const top = corner.includes('n')
  const w = clamp(precision(item.w + (left ? -dx : dx)), minimum, 20000)
  const h = clamp(precision(item.h + (top ? -dy : dy)), minimum, 20000)
  const x = coordinate(item.x + (left ? item.w - w : 0))
  const y = coordinate(item.y + (top ? item.h - h : 0))
  return { ...item, x, y, w, h }
}

export function arrange(items, mode) {
  const box = bounds(items)
  const mid = centerOf(box)
  if (mode === 'center') return items.map((item) => ({ ...item, x: coordinate(mid.x - item.w / 2) }))
  if (mode === 'left') return items.map((item) => ({ ...item, x: box.x }))
  if (mode === 'top') return items.map((item) => ({ ...item, y: box.y }))
  const sorted = items.toSorted((a, b) => a.x - b.x)
  const gap = (box.w - sorted.reduce((total, item) => total + item.w, 0)) / (sorted.length - 1)
  let x = box.x
  return sorted.map((item) => {
    const result = { ...item, x: coordinate(x) }
    x += item.w + gap
    return result
  })
}
