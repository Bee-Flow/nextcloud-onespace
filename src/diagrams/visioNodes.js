// SPDX-License-Identifier: AGPL-3.0-or-later
import { textBox } from './symbols.js'
import { geometry } from './visioGeometry.js'
import { cells, inches, paint, position, styles, text, textPin, typography, userFields } from './visioXml.js'

export const mediaKey = (item) => item.icon + (item.type === 'system' ? ':tile' : ':plain')

function layout(item, img) {
  const { w, h, type, fontSize } = item
  const heading = type === 'heading'
  const zone = type === 'zone'
  const inset = heading ? 0 : zone ? 17 : Math.min(15, Math.round(w * 0.07))
  const stacked = img && (type === 'symbol' || w < 126)
  const size = img
    ? Math.max(1, Math.min(type === 'symbol' ? 80 : zone ? 30 : 46, w - 2 * inset, h * (stacked ? 0.5 : 0.64)))
    : 0
  const iconX = stacked ? w / 2 : inset + size / 2
  const iconY = zone ? h - Math.min(32, h / 2) : stacked ? h / 2 + fontSize / 2 + 3 : h / 2
  const picture = { size, iconX, iconY }
  if (!['system', 'symbol', 'zone', 'heading'].includes(type)) {
    const box = textBox(item)
    return { x: box.x, y: h - box.y, w: box.w, h: box.h, left: false }
  }
  if (stacked)
    return { x: w / 2, y: h / 2 - size / 2 - 3, w: w - 4, h: Math.max(1, h - size - 4), left: false, picture }
  const x = inset + (img ? size + (zone ? 9 : 13) : 0)
  const width = Math.max(1, w - x - inset)
  return { x: x + width / 2, y: iconY, w: width, h: zone ? Math.min(h, 40) : h, left: true, picture }
}

function picture({ size, iconX, iconY }, media, index) {
  return (
    '<Shape ID="' +
    index +
    '" NameU="Icon.' +
    index +
    '" Type="Foreign"' +
    styles +
    '>' +
    position(iconX, iconY, size, size) +
    cells({
      LinePattern: 0,
      FillPattern: 0,
      ImgWidth: inches(size),
      ImgHeight: inches(size),
      ImgOffsetX: 0,
      ImgOffsetY: 0,
    }) +
    '<ForeignData ForeignType="Bitmap" CompressionType="PNG" CompressionLevel="1"><Rel r:id="rId' +
    media +
    '"/></ForeignData>' +
    '</Shape>'
  )
}

function subtitle(item, content, index) {
  const fontSize = Math.max(9, Math.round(item.fontSize * 0.78))
  const data = { label: item.detail, color: item.color, fontSize, bold: false }
  const height = Math.min(content.h / 2, fontSize * 1.6)
  return (
    '<Shape ID="' +
    index +
    '" NameU="Subtitle.' +
    index +
    '" Type="Shape"' +
    styles +
    '>' +
    position(content.x, content.y - item.fontSize * 0.68, content.w, height) +
    cells({ LinePattern: 0, FillPattern: 0 }) +
    textPin(content.w / 2, height / 2, content.w, height) +
    userFields({ Role: 'Subtitle' }) +
    typography(data, content.left) +
    text(data) +
    '</Shape>'
  )
}

export function visioNode(item, index, context) {
  const media = context.images.get(mediaKey(item))
  const { x, y, w, h, type, icon, detail } = item
  const kind = media || detail ? 'Group' : 'Shape'
  const content = layout(item, media)
  const title = { ...item, detail: '' }
  const titleY = content.y + (detail ? item.fontSize * 0.55 : 0)
  const children =
    (media ? picture(content.picture, media, context.nextId++) : '') +
    (detail ? subtitle(item, content, context.nextId++) : '')
  return (
    '<Shape ID="' +
    index +
    '" NameU="OneSpace.' +
    index +
    '" Type="' +
    kind +
    '"' +
    styles +
    '>' +
    position(x + w / 2, context.page.height - y - h / 2, w, h) +
    paint(item) +
    textPin(content.x, titleY, content.w, content.h) +
    userFields({ Type: type, Icon: icon }) +
    (context.ports.get(item.id) || '') +
    typography(title, content.left) +
    geometry(item) +
    text(title) +
    (children ? '<Shapes>' + children + '</Shapes>' : '') +
    '</Shape>'
  )
}
