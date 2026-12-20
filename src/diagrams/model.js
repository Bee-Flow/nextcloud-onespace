// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { automatic, translatedBend } from './bends.js'
import { palette, symbols } from './catalog.js'
import { isContainer, movingIds } from './containers.js'
import { encodedGlyph } from './icons.js'

export const LIMITS = {
  source: 12 * 1024 * 1024,
  expanded: 24 * 1024 * 1024,
  pages: 24,
  perPage: 1200,
  total: 4000,
  side: 12000,
  label: 1024,
}
export const minSize = 24
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export const snap = (n, enabled = true) => Math.round(n / (enabled ? 10 : 1)) * (enabled ? 10 : 1)
export const colorPattern = /^#[a-f\d]{6}$/i
export const validId = (id) => typeof id === 'string' && /^[a-zA-Z0-9._:-]{1,80}$/.test(id)
export function cleanText(value) {
  return String(value)
    .replace(/\r\n?/g, '\n')
    .replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
    .toWellFormed()
}

export const items = (page) => page.shapes.concat(page.connectors)
export const count = (page) => page.shapes.length + page.connectors.length
export function checkLimits(pages) {
  if (
    !pages.length ||
    pages.length > LIMITS.pages ||
    pages.some((page) => count(page) > LIMITS.perPage) ||
    pages.reduce((sum, page) => sum + count(page), 0) > LIMITS.total ||
    // Leave room for escaped text and markup when reopening our own XML.
    pages.reduce(
      (sum, page) =>
        items(page).reduce(
          (n, item) => n + 6 * (item.label.length + (item.detail?.length || 0)) + encodedGlyph(item.icon).length,
          sum,
        ),
      0,
    ) > 9000000
  ) {
    throw Error(t('Dit diagram heeft te veel pagina’s, vormen of verbindingen.'))
  }
}

export function createPage(id = 'p1', name = t('Pagina {number}', { number: 1 })) {
  return { id, name, width: 1200, height: 800, shapes: [], connectors: [] }
}

export function normalStyle(type) {
  if (type === 'symbol')
    return { fill: 'none', stroke: 'none', color: '#173653', fontSize: 16, bold: true, icon: 'server' }
  if (type === 'system')
    return {
      fill: '#ffffff',
      stroke: '#ccd8e7',
      color: '#172c48',
      fontSize: 18,
      bold: true,
      strokeWidth: 1,
      icon: 'server',
    }
  if (type === 'heading') return { fill: 'none', stroke: 'none', color: '#152b46', fontSize: 31, bold: true }
  if (type === 'zone')
    return {
      fill: '#f5f9ff',
      stroke: '#9cbce6',
      color: '#24558e',
      fontSize: 19,
      bold: true,
      strokeWidth: 1,
      dashed: true,
    }
  if (type === 'text') return { fill: 'none', stroke: 'none', color: '#1e354f' }
  if (type === 'lane') return { ...palette(5), fill: '#f6f8fb', stroke: '#c2d0e0', bold: true }
  if (type === 'note' || type === 'decision') return palette(2)
  if (type === 'terminator') return palette(1)
  if (type === 'database' || type === 'server') return palette(4)
  return palette(0)
}

export function makeShape(id, type, options = {}) {
  const stencil = symbols.get(type)
  return {
    id,
    type,
    label: stencil.name,
    icon: '',
    detail: '',
    x: 40,
    y: 40,
    w: stencil.w || 150,
    h: stencil.h || 70,
    strokeWidth: 2,
    fontSize: 15,
    bold: false,
    dashed: false,
    ...normalStyle(type),
    ...options,
  }
}

export function makeConnector(id, from, to, options = {}) {
  return {
    id,
    from,
    to,
    label: '',
    stroke: '#617997',
    strokeWidth: 2,
    dashed: false,
    route: 'orthogonal',
    arrows: 'end',
    ...automatic,
    ...options,
  }
}

export function nextId(entities, prefix) {
  const keys = new Set(entities.map(({ id }) => id))
  let number = keys.size + 1
  while (keys.has(prefix + number)) number++
  return prefix + number
}

export function fitShape(shape, page) {
  const w = clamp(Math.round(shape.w), minSize, page.width)
  const h = clamp(Math.round(shape.h), minSize, page.height)
  return {
    ...shape,
    w,
    h,
    x: clamp(Math.round(shape.x), 0, page.width - w),
    y: clamp(Math.round(shape.y), 0, page.height - h),
  }
}

export function place(page, type, options = {}, center) {
  const shape = makeShape(nextId(items(page), 's'), type, options)
  if (options.x != null || options.y != null) return fitShape(shape, page)
  const x = snap((center?.x || page.width / 2) - shape.w / 2)
  const y = snap((center?.y || page.height / 2) - shape.h / 2)
  // Walk outward from the viewport centre to avoid covering the previous stencil.
  const occupied = page.shapes.filter((item) => item.type !== 'lane' && item.type !== 'zone')
  let result
  for (let i = 0; i < 80; i++) {
    const row = Math.round(Math.sqrt(i))
    const offset = i - row * row
    const dx = offset < 0 ? -offset : offset - row
    const dy = offset < 0 ? row + offset : -offset
    result = fitShape({ ...shape, x: x + dx * (shape.w + 30), y: y + dy * (shape.h + 30) }, page)
    if (!occupied.some((other) => intersects(result, other))) return result
  }
  const shift = (count(page) % 12) * 20
  return fitShape({ ...shape, x: x + shift, y: y + shift }, page)
}

export function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function removeItems(page, ids) {
  const deleted = new Set(ids)
  return {
    ...page,
    shapes: page.shapes.filter((item) => !deleted.has(item.id)),
    connectors: page.connectors.filter(
      (item) => !deleted.has(item.id) && !deleted.has(item.from) && !deleted.has(item.to),
    ),
  }
}

export function changeItems(page, ids, patch) {
  const changes = new Set(ids)
  const map = (item) => {
    if (!changes.has(item.id)) return item
    const fields = typeof patch === 'function' ? patch(item) : patch
    const updated = { ...item, ...fields }
    return item.type ? fitShape(updated, page) : updated
  }
  return { ...page, shapes: page.shapes.map(map), connectors: page.connectors.map(map) }
}

export function copyItems(page, ids) {
  const chosen = movingIds(page, ids)
  const shapes = page.shapes.filter((item) => chosen.has(item.id))
  const connectors = page.connectors.filter((link) => chosen.has(link.from) && chosen.has(link.to))
  return { shapes, connectors, selection: [...ids] }
}

function placement(page, shapes, connectors, offset) {
  const bends = connectors.filter((item) => item.bendX != null)
  const x = Math.min(...shapes.map((item) => item.x), ...bends.map((item) => item.bendX))
  const y = Math.min(...shapes.map((item) => item.y), ...bends.map((item) => item.bendY))
  const w = Math.max(...shapes.map((item) => item.x + item.w), ...bends.map((item) => item.bendX)) - x
  const h = Math.max(...shapes.map((item) => item.y + item.h), ...bends.map((item) => item.bendY)) - y
  const width = Math.max(page.width, w)
  const height = Math.max(page.height, h)
  const left = clamp(x + offset, 0, width - w)
  const top = clamp(y + offset, 0, height - h)
  const fallback = { dx: left - x, dy: top - y, width, height }
  if (!shapes.some(isContainer)) return fallback

  // Overlapping frames would adopt the original children on their next drag.
  // Prefer empty space on the page, then expand it in the cheaper direction.
  const right = Math.max(0, ...page.shapes.map((item) => item.x + item.w))
  const bottom = Math.max(0, ...page.shapes.map((item) => item.y + item.h))
  const positions = [
    [left, top],
    [x + w + 30, y],
    [x, y + h + 30],
    [x - w - 30, y],
    [x, y - h - 30],
    [right + 30, y],
    [x, bottom + 30],
    [right + 30, 0],
    [0, bottom + 30],
  ]
  const extend = (size, end) => (end > size ? Math.min(LIMITS.side, end + 24) : size)
  let best
  for (const [px, py] of positions) {
    if (px < 0 || py < 0 || px + w > LIMITS.side || py + h > LIMITS.side) continue
    if (page.shapes.some((item) => intersects(item, { x: px, y: py, w, h }))) continue
    const candidate = { dx: px - x, dy: py - y, width: extend(width, px + w), height: extend(height, py + h) }
    if (!best || candidate.width * candidate.height < best.width * best.height) best = candidate
  }
  return best || fallback
}

export function pasteItems(page, { shapes, connectors, selection }, offset = 30) {
  if (!shapes.length) return { page, selection: [] }
  const { dx, dy, width, height } = placement(page, shapes, connectors, offset)
  const result = { ...page, width, height, shapes: [...page.shapes], connectors: [...page.connectors] }
  const ids = new Map()
  for (const shape of shapes) {
    const id = nextId(items(result), 's')
    ids.set(shape.id, id)
    result.shapes.push({ ...shape, id, x: shape.x + dx, y: shape.y + dy })
  }
  for (const link of connectors) {
    const from = ids.get(link.from)
    const to = ids.get(link.to)
    if (from && to)
      result.connectors.push({
        ...translatedBend(link, result, dx, dy),
        id: nextId(items(result), 'c'),
        from,
        to,
      })
  }
  return { page: result, selection: selection ? selection.map((id) => ids.get(id)).filter(Boolean) : [...ids.values()] }
}
