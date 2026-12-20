// SPDX-License-Identifier: AGPL-3.0-or-later
import { pageRoutes } from './routing.js'
import { cell, cells, inches, number, paint, styles, text, textPin, typography, userFields } from './visioXml.js'

function port(context, id, point, linkId, begin) {
  const sheet = context.indices.get(id)
  const shape = context.nodes.get(id)
  const x = point.x - shape.x
  const y = shape.y + shape.h - point.y
  const list = context.connections.get(id) || []
  const n = list.length
  list.push(
    '<Row T="Connection" IX="' +
      n +
      '">' +
      cell('X', inches(x), 'Width*' + number(x / shape.w)) +
      cell('Y', inches(y), 'Height*' + number(y / shape.h)) +
      cells({ DirX: 0, DirY: 0, Type: 0 }) +
      '</Row>',
  )
  context.connections.set(id, list)
  const suffix = n + 1
  const ref = 'Sheet.' + sheet + '!Connections.'
  const name = begin ? 'Begin' : 'End'
  context.links.push(
    '<Connect FromSheet="' +
      linkId +
      '" FromCell="' +
      name +
      'X" FromPart="' +
      (begin ? 9 : 12) +
      '" ToSheet="' +
      sheet +
      '" ToCell="Connections.X' +
      suffix +
      '" ToPart="' +
      (100 + n) +
      '"/>',
  )
  const formula = 'PAR(PNT(' + ref + 'X' + suffix + ',' + ref + 'Y' + suffix + '))'
  return (
    cell(name + 'X', inches(point.x), formula) +
    cell(name + 'Y', inches(context.page.height - point.y), formula) +
    cell(begin ? 'BegTrigger' : 'EndTrigger', 2, '_XFTRIGGER(Sheet.' + sheet + '!EventXFMod)')
  )
}

function connectorPath(points, start, dx, dy, automatic) {
  // The canvas removes coincident elbows. Keep both in the ShapeSheet so
  // moving either card off axis opens an orthogonal dogleg in Visio.
  const within = (value, extent) => value >= Math.min(0, extent) && value <= Math.max(0, extent)
  const aligned =
    automatic &&
    Boolean(dx) !== Boolean(dy) &&
    points.every((p) => within(p.x - start.x, dx) && within(start.y - p.y, dy))
  if (aligned) {
    const middle = { x: start.x + dx / 2, y: start.y - dy / 2 }
    points = [start, middle, middle, points.at(-1)]
  } else if (points.length === 1) points = [start, start]
  function coordinate(key, delta, span, field, i) {
    const fraction = span ? delta / span : aligned ? Number(i >= 2) : Number(i === points.length - 1)
    const formula = span || !delta ? field + '*' + number(fraction) : ''
    return cell(key, inches(delta), formula)
  }
  const lines = points.map(
    ({ x, y }, i) =>
      '<Row T="' +
      (i ? 'LineTo' : 'MoveTo') +
      '" IX="' +
      (i + 1) +
      '">' +
      coordinate('X', x - start.x, dx, 'Width', i) +
      coordinate('Y', start.y - y, dy, 'Height', i) +
      '</Row>',
  )
  return '<Section N="Geometry" IX="0">' + cells({ NoFill: 1, NoLine: 0, NoShow: 0 }) + lines.join('') + '</Section>'
}

function labelPosition(item, points, label) {
  const start = points[0]
  const width = Math.min(210, Math.max(28, item.label.length * 9 + 5))
  const vertical = points.some((point, i) => {
    const a = points[i - 1]
    if (!a || Math.abs(point.x - a.x) > Math.abs(point.y - a.y)) return false
    return (label.x - a.x) * (label.x - point.x) <= 0 && (label.y - a.y) * (label.y - point.y) <= 0
  })
  const x = label.x - start.x + (vertical ? width / 2 + 8 : 0)
  const y = start.y - label.y + (vertical ? -5 : 7)
  return textPin(x, y, width, 50)
}

export function visioEdge(item, index, context) {
  const { points, label } = pageRoutes(context.page).get(item.id)
  const start = points[0],
    end = points.at(-1)
  const dx = end.x - start.x,
    dy = start.y - end.y
  const top = context.page.height
  const pin =
    cell('PinX', inches(start.x + dx / 2), '(BeginX+EndX)*0.5') +
    cell('PinY', inches(top - start.y + dy / 2), '(BeginY+EndY)*0.5') +
    cell('Width', inches(dx), 'GUARD(EndX-BeginX)') +
    cell('Height', inches(dy), 'GUARD(EndY-BeginY)') +
    cell('LocPinX', inches(dx / 2), 'Width*0.5') +
    cell('LocPinY', inches(dy / 2), 'Height*0.5') +
    cell('Angle', 0, 'GUARD(0 deg)')
  const content = { label: item.label, fontSize: 15, bold: false, color: '#445c78' }
  return (
    '<Shape ID="' +
    index +
    '" Type="Shape" NameU="Connector.' +
    index +
    '"' +
    styles +
    '>' +
    pin +
    port(context, item.from, start, index, true) +
    port(context, item.to, end, index, false) +
    paint(item) +
    cells({
      BeginArrow: item.arrows === 'both' ? 4 : 0,
      EndArrow: item.arrows === 'none' ? 0 : 4,
      BeginArrowSize: 1,
      EndArrowSize: 1,
      ObjType: 2,
      ShapeRouteStyle: item.route === 'straight' ? 2 : 1,
    }) +
    labelPosition(item, points, label) +
    userFields({ Route: item.route, BendX: item.bendX, BendY: item.bendY }) +
    typography(content) +
    connectorPath(points, start, dx, dy, item.route === 'orthogonal' && item.bendX == null) +
    (item.label ? text(content) : '') +
    '</Shape>'
  )
}
