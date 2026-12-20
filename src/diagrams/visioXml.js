// SPDX-License-Identifier: AGPL-3.0-or-later
import { escapeXml } from './xml.js'

export const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
export const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
export const visio = 'http://schemas.microsoft.com/visio/2010/relationships'
export const ns = ' xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="' + office + '"'
export const styles = ' LineStyle="0" FillStyle="0" TextStyle="0"'
export const number = (value) => Number(value.toFixed(7))
export const inches = (value) => number(value / 96)
export function cell(name, value, formula = '', unit = '') {
  return (
    '<Cell N="' +
    name +
    '" V="' +
    escapeXml(value) +
    '"' +
    (formula ? ' F="' + escapeXml(formula) + '"' : '') +
    (unit ? ' U="' + unit + '"' : '') +
    '/>'
  )
}
export function cells(values) {
  return Object.entries(values)
    .map(([name, value]) => cell(name, value))
    .join('')
}
export function userFields(values) {
  const rows = Object.entries(values)
    .filter(([, value]) => value != null && value !== '')
    .map(([key, value]) => '<Row N="OneSpace' + key + '">' + cell('Value', value, '', 'STR') + '</Row>')
  return '<Section N="User">' + rows.join('') + '</Section>'
}
export function position(x, y, w, h) {
  return (
    cells({ PinX: inches(x), PinY: inches(y), Width: inches(w), Height: inches(h) }) +
    cell('LocPinX', inches(w / 2), 'Width*0.5') +
    cell('LocPinY', inches(h / 2), 'Height*0.5') +
    cells({ Angle: 0, FlipX: 0, FlipY: 0 })
  )
}
export function paint(item) {
  const filled = item.fill && item.fill !== 'none'
  const line = item.stroke !== 'none'
  return cells({
    LineWeight: inches(item.strokeWidth),
    LineColor: line ? item.stroke : '#000000',
    LinePattern: line ? (item.dashed ? 2 : 1) : 0,
    LineCap: 0,
    FillForegnd: filled ? item.fill : '#ffffff',
    FillBkgnd: '#ffffff',
    FillPattern: filled ? 1 : 0,
    ShdwPattern: 0,
  })
}
export function textPin(x, y, w, h) {
  return cells({
    TxtPinX: inches(x),
    TxtPinY: inches(y),
    TxtWidth: inches(w),
    TxtHeight: inches(h),
    TxtLocPinX: inches(w / 2),
    TxtLocPinY: inches(h / 2),
    TxtAngle: 0,
    LeftMargin: 0,
    TopMargin: 0,
    RightMargin: 0,
    BottomMargin: 0,
    VerticalAlign: 1,
  })
}
export function typography(item, left = false) {
  const run = (index, size, bold) =>
    '<Row IX="' +
    index +
    '">' +
    cells({ Font: 'Arial', Color: item.color, Style: Number(bold) }) +
    cell('Size', inches(size), '', 'PT') +
    '</Row>'
  return (
    '<Section N="Character">' +
    run(0, item.fontSize, item.bold) +
    '</Section>' +
    '<Section N="Paragraph"><Row IX="0">' +
    cells({ HorzAlign: left ? 0 : 1, SpLine: -1.1, SpBefore: 0, SpAfter: 0 }) +
    '</Row></Section>'
  )
}
export function text(item) {
  return '<Text><cp IX="0"/><pp IX="0"/>' + escapeXml(item.label) + '</Text>'
}
