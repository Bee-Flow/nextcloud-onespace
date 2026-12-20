// SPDX-License-Identifier: AGPL-3.0-or-later
import { brandCredit, brandGroups } from './brands.js'
import { genericGroups } from './pictograms.js'

export const iconGroups = [brandGroups[0], ...genericGroups, ...brandGroups.slice(1)]
export const glyphs = new Map(iconGroups.flatMap((group) => group.items.map((item) => [item.id, item])))
export const hasBrand = (page) => page.shapes.some((item) => glyphs.get(item.icon)?.brand)

export function tint(ink, weight = 0.1) {
  const values = ink
    .slice(1)
    .match(/../g)
    .map((value) => Math.round(255 + (parseInt(value, 16) - 255) * weight))
  return '#' + values.map((value) => value.toString(16).padStart(2, '0')).join('')
}

export function glyphStyle(id, plain = false) {
  const glyph = glyphs.get(id)
  if (!glyph) return null
  const side = plain ? 44 : glyph.brand ? 32 : 27
  const scale = side / Math.max(glyph.width, glyph.height)
  const transform = `translate(${24 - (glyph.width * scale) / 2} ${24 - (glyph.height * scale) / 2}) scale(${scale})`
  return {
    path: glyph.path,
    transform,
    fill: glyph.brand ? glyph.ink : 'none',
    stroke: glyph.brand ? 'none' : glyph.ink,
    background: tint(glyph.ink, glyph.brand ? 0.07 : 0.105),
  }
}

export function glyphSvg(id, plain = false, size = 48) {
  const style = glyphStyle(id, plain)
  if (!style) return ''
  const credit = glyphs.get(id).brand ? '<metadata>' + brandCredit + '</metadata>' : ''
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 48 48">' +
    credit +
    (plain ? '' : `<rect width="48" height="48" rx="12" fill="${style.background}"/>`) +
    `<path d="${style.path}" transform="${style.transform}" fill="${style.fill}" stroke="${style.stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`
  )
}
const cache = new Map()
export function encodedGlyph(id) {
  if (cache.has(id)) return cache.get(id)
  const source = glyphSvg(id)
  if (!source) return ''
  // draw.io's style grammar uses semicolons as separators and base64 as the
  // default for image data. Only fixed local symbol data enters this URI.
  const value = 'data:image/svg+xml,' + btoa(source)
  cache.set(id, value)
  return value
}
