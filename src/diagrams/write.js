// SPDX-License-Identifier: AGPL-3.0-or-later
import { encodedGlyph } from './icons.js'
import { symbols } from './catalog.js'
import { escapeXml } from './xml.js'

function strokeStyle(item) {
  return `strokeColor=${item.stroke};strokeWidth=${item.strokeWidth};dashed=${Number(item.dashed)};html=0;`
}

function decoration(shape) {
  const icon = encodedGlyph(shape.icon)
  const detail = shape.detail ? 'osDetail=1;' : ''
  if (!icon) return detail
  if (shape.type === 'symbol') return detail + 'osIcon=' + shape.icon + ';image=' + icon + ';'
  const size = shape.type === 'zone' ? 30 : 46
  const position = shape.type === 'zone' ? 'top' : 'middle'
  return (
    detail +
    'shape=label;imageAlign=left;imageVerticalAlign=' +
    position +
    ';imageWidth=' +
    size +
    ';imageHeight=' +
    size +
    ';spacingLeft=' +
    (size + 12) +
    ';osIcon=' +
    shape.icon +
    ';image=' +
    icon +
    ';'
  )
}

function vertex(shape) {
  const { id, label, type, fill, color, fontSize, bold, x, y, w, h } = shape
  const value = shape.detail ? label + '\n' + shape.detail : label
  const style =
    symbols.get(type).style +
    ';whiteSpace=wrap;' +
    strokeStyle(shape) +
    decoration(shape) +
    `fillColor=${fill};fontColor=${color};fontSize=${fontSize};fontStyle=${Number(bold)};`
  return (
    `<mxCell id="${escapeXml(id)}" value="${escapeXml(value)}" style="${style}" vertex="1" parent="1">` +
    `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`
  )
}

function edge(link) {
  const { id, label, from, to, route, arrows } = link
  const style =
    (route === 'orthogonal' ? 'edgeStyle=orthogonalEdgeStyle;' : 'noEdgeStyle=1;') +
    `startArrow=${arrows === 'both' ? 'block' : 'none'};endArrow=${arrows === 'none' ? 'none' : 'block'};` +
    strokeStyle(link)
  return (
    `<mxCell id="${escapeXml(id)}" value="${escapeXml(label)}" style="${style}" edge="1" parent="1" source="${escapeXml(from)}" target="${escapeXml(to)}">` +
    (link.bendX == null
      ? '<mxGeometry relative="1" as="geometry"/>'
      : '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="' +
        link.bendX +
        '" y="' +
        link.bendY +
        '"/></Array></mxGeometry>') +
    '</mxCell>'
  )
}

function diagram(page) {
  return (
    `<diagram id="${escapeXml(page.id)}" name="${escapeXml(page.name)}">` +
    `<mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="${page.width}" pageHeight="${page.height}">` +
    '<root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
    page.shapes.map(vertex).join('') +
    page.connectors.map(edge).join('') +
    '</root></mxGraphModel></diagram>'
  )
}

export function drawio(pages) {
  return '<mxfile host="OneSpace" compressed="false">' + pages.map(diagram).join('') + '</mxfile>'
}
