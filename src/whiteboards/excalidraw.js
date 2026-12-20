// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { check, createItem, limit, maxBytes, maxItems, maxPoints, record, validColor } from './model.js'
import { clamp, drawnItem } from './geometry.js'

const supported = ['rectangle', 'ellipse', 'diamond', 'text', 'arrow', 'line', 'freedraw', 'frame']
const bounded = (value) => Number.isFinite(value) && Math.abs(value) <= limit

function line(element, fields) {
  const { points, type, strokeColor } = element
  check(Array.isArray(points) && points.length >= 2 && points.length <= maxPoints)
  const absolute = points.map((point) => {
    check(Array.isArray(point) && point.length === 2 && point.every(bounded))
    const x = fields.x + point[0]
    const y = fields.y + point[1]
    check(bounded(x) && bounded(y))
    return { x, y }
  })
  const color = validColor(strokeColor) ? strokeColor : undefined
  return drawnItem(absolute[0], absolute.at(-1), type === 'arrow' ? 'arrow' : 'pen', color, absolute)
}

function convert(element) {
  const { type, x, y, width, height, backgroundColor, strokeColor, fontSize } = element
  check(bounded(x) && bounded(y))
  if (['line', 'arrow', 'freedraw'].includes(type)) return line(element, { x, y })
  check(bounded(width) && bounded(height) && width >= 0 && height >= 0)
  const fields = { x, y, w: Math.max(1, width), h: Math.max(1, height) }
  const color = type === 'text' ? strokeColor : backgroundColor
  if (validColor(color)) fields.color = color
  if (type === 'text') {
    fields.text = element.text
    if (Number.isFinite(fontSize)) fields.fontSize = clamp(fontSize, 10, 96)
  }
  if (type === 'frame') fields.text = element.name || ''
  return createItem(type, fields)
}

// Read only primitive geometry and labels. Files, HTML, links and integration metadata
// from the source document are never attached to our items or rendered.
export async function importDrawing(file) {
  check(file.size > 0 && file.size <= maxBytes)
  let data
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()))
  } catch {
    throw Error(t('Dit is geen geldige Excalidraw-tekening.'))
  }
  check(data?.type === 'excalidraw' && Array.isArray(data.elements) && data.elements.length <= maxItems)
  const entries = []
  let skipped = 0
  for (const element of data.elements) {
    check(record(element))
    if (element.isDeleted) continue
    if (!supported.includes(element.type)) {
      ++skipped
      continue
    }
    entries.push(convert(element))
  }
  if (!entries.length) throw Error(t('Deze tekening bevat geen ondersteunde objecten.'))
  return { entries, skipped }
}
