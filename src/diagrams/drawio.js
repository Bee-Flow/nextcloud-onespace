// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import {
  LIMITS,
  checkLimits,
  clamp,
  colorPattern,
  createPage,
  fitShape,
  makeConnector,
  makeShape,
  validId,
} from './model.js'
import { attr, child, children, inflatePage, invalid, numeric, parseXml, plainLabel, tooLarge } from './xml.js'
import { readBend, translatedBend } from './bends.js'
import { canHaveDetail, canHaveIcon } from './catalog.js'
import { glyphs } from './icons.js'
import { drawio } from './write.js'

function parseStyle(value) {
  if (value.length > 65536) tooLarge()
  const style = Object.create(null)
  for (const token of value.split(';', 256)) {
    if (!token) continue
    const index = token.indexOf('=')
    if (index < 0) style.shape = token
    else style[token.slice(0, index)] = token.slice(index + 1)
  }
  return style
}

const types = new Map(
  Object.entries({
    ellipse: 'ellipse',
    rhombus: 'decision',
    diamond: 'decision',
    parallelogram: 'data',
    cylinder: 'database',
    cylinder3: 'database',
    document: 'document',
    process: 'subprocess',
    hexagon: 'preparation',
    'mxgraph.flowchart.delay': 'delay',
    cloud: 'cloud',
    'mxgraph.networks.server': 'server',
    'mxgraph.networks.pc': 'screen',
    umlActor: 'actor',
    note: 'note',
    text: 'text',
    swimlane: 'lane',
    'mxgraph.flowchart.terminator': 'terminator',
    'mxgraph.flowchart.decision': 'decision',
    'mxgraph.flowchart.document': 'document',
  }),
)

function cell(wrapper) {
  const node = wrapper.localName === 'mxCell' ? wrapper : child(wrapper, 'mxCell')
  if (!node) return null
  const style = parseStyle(attr(node, 'style'))
  const geometry = child(node, 'mxGeometry')
  return {
    key: attr(wrapper, 'id') || attr(node, 'id'),
    parent: attr(node, 'parent'),
    node,
    style,
    geometry,
    hidden: attr(node, 'visible') === '0',
    label: plainLabel(
      attr(wrapper, 'label') || attr(node, 'value'),
      style.html === '1',
      style.osDetail === '1' ? 1145 : 1024,
    ),
    x: numeric(attr(geometry, 'x')),
    y: numeric(attr(geometry, 'y')),
  }
}

function collect(model) {
  const root = child(model, 'root')
  if (!root) invalid()
  if (root.childElementCount > LIMITS.perPage * 3) tooLarge()
  const entries = new Map()
  const keys = new Set(['0', '1'])
  let number = 0
  for (const wrapper of root.children) {
    const row = cell(wrapper)
    if (!row) continue
    if (!row.key || entries.has(row.key)) invalid()
    row.id = row.key
    const rootCell = (row.id === '0' || row.id === '1') && !attr(row.node, 'vertex') && !attr(row.node, 'edge')
    if (!rootCell && (!validId(row.id) || keys.has(row.id))) {
      do row.id = 'item' + ++number
      while (keys.has(row.id))
    }
    keys.add(row.id)
    entries.set(row.key, row)
  }
  return entries
}

function position(entry, entries) {
  // Edge geometry describes its label. Its waypoints use the parent's coordinates.
  const link = attr(entry.node, 'edge') === '1'
  let x = link ? 0 : entry.x
  let y = link ? 0 : entry.y
  let hidden = entry.hidden
  let parent = entries.get(entry.parent)
  let depth = 0
  while (parent) {
    if (++depth > 48) invalid()
    x += parent.x
    y += parent.y
    hidden ||= parent.hidden
    parent = entries.get(parent.parent)
  }
  return { x, y, hidden }
}

function lineStyle(style, fallback) {
  return {
    stroke: colorPattern.test(style.strokeColor) ? style.strokeColor : fallback,
    strokeWidth: clamp(Math.round(numeric(style.strokeWidth, 2)), 1, 8),
    dashed: style.dashed === '1',
  }
}

function stencil(style) {
  const custom = ['system', 'heading', 'zone', 'process', 'symbol'].includes(style.osType) ? style.osType : ''
  const roundedEnd = style.rounded === '1' && Number(style.arcSize) >= 70
  return custom || types.get(style.shape) || (roundedEnd ? 'terminator' : 'process')
}
function vertex(entry, point) {
  const { id, style, geometry, label } = entry
  const type = stencil(style)
  const split = canHaveDetail(type) && style.osDetail === '1' ? label.lastIndexOf('\n') : -1
  const fallback = type === 'text' ? 'none' : '#ffffff'
  return makeShape(id, type, {
    x: Math.round(point.x),
    y: Math.round(point.y),
    w: clamp(Math.round(numeric(attr(geometry, 'width'), 140)), 24, LIMITS.side),
    h: clamp(Math.round(numeric(attr(geometry, 'height'), 64)), 24, LIMITS.side),
    label: (split < 0 ? label : label.slice(0, split)).slice(0, 1024).toWellFormed(),
    detail: split < 0 ? '' : label.slice(split + 1, split + 121).toWellFormed(),
    icon: canHaveIcon(type) && glyphs.has(style.osIcon) ? style.osIcon : '',
    fill: colorPattern.test(style.fillColor) || style.fillColor === 'none' ? style.fillColor : fallback,
    color: colorPattern.test(style.fontColor) ? style.fontColor : '#25364d',
    bold: Boolean(numeric(style.fontStyle) & 1),
    fontSize: clamp(Math.round(numeric(style.fontSize, 15)), 8, 48),
    ...lineStyle(style, style.strokeColor === 'none' || type === 'text' ? 'none' : '#536579'),
  })
}

function bend(geometry, offset) {
  const waypoints = children(geometry, 'Array').find((row) => attr(row, 'as') === 'points')
  if (!waypoints || waypoints.childElementCount !== 1) return {}
  const point = child(waypoints, 'mxPoint')
  const bend = readBend(attr(point, 'x'), attr(point, 'y'))
  if (bend.bendX == null) return {}
  return { bendX: Math.round(bend.bendX + offset.x), bendY: Math.round(bend.bendY + offset.y) }
}
function edge({ node, id, key, style, label, geometry, offset }, mapping, captions) {
  const from = mapping.get(attr(node, 'source'))
  const to = mapping.get(attr(node, 'target'))
  if (!from || !to || from === to) return null
  const arrowStart = Boolean(style.startArrow && style.startArrow !== 'none')
  const arrowEnd = style.endArrow !== 'none'
  const reverse = arrowStart && !arrowEnd
  return makeConnector(id, reverse ? to : from, reverse ? from : to, {
    label: [label, ...(captions.get(key) || [])].filter(Boolean).join('\n').slice(0, LIMITS.label).toWellFormed(),
    ...lineStyle(style, '#506783'),
    ...bend(geometry, offset),
    route: style.noEdgeStyle === '1' || !style.edgeStyle ? 'straight' : 'orthogonal',
    arrows: arrowStart && arrowEnd ? 'both' : arrowStart || arrowEnd ? 'end' : 'none',
  })
}

export function fitPage(page, width, height) {
  const bends = page.connectors.filter((item) => item.bendX != null)
  const xs = bends.map((item) => item.bendX)
  const ys = bends.map((item) => item.bendY)
  const minX = Math.min(0, ...xs, ...page.shapes.map((item) => item.x))
  const minY = Math.min(0, ...ys, ...page.shapes.map((item) => item.y))
  const maxX = Math.max(0, ...xs, ...page.shapes.map((item) => item.x + item.w))
  const maxY = Math.max(0, ...ys, ...page.shapes.map((item) => item.y + item.h))
  if (maxX - minX > LIMITS.side || maxY - minY > LIMITS.side) tooLarge()
  page.width = clamp(Math.max(Math.round(width), maxX - minX), 200, LIMITS.side)
  page.height = clamp(Math.max(Math.round(height), maxY - minY), 200, LIMITS.side)
  page.connectors = page.connectors.map((link) => translatedBend(link, page, -minX, -minY))
  page.shapes = page.shapes.map((item) => fitShape({ ...item, x: item.x - minX, y: item.y - minY }, page))
  return page
}

function parsePage(model, page) {
  if (model.localName !== 'mxGraphModel') invalid()
  const entries = collect(model)
  const mapping = new Map()
  const edges = []
  const captions = new Map()
  for (const entry of entries.values()) {
    const point = position(entry, entries)
    if (point.hidden) continue
    if (attr(entry.node, 'edge') === '1') edges.push({ ...entry, offset: point })
    if (attr(entry.node, 'vertex') !== '1' || entry.style.shape === 'group') continue
    // Draw.io can store captions as relative child vertices before or after
    // their edge. Their coordinates are label offsets, never page positions.
    if (entry.style.shape === 'edgeLabel' && attr(entries.get(entry.parent)?.node, 'edge') === '1') {
      if (!captions.has(entry.parent)) captions.set(entry.parent, [])
      captions.get(entry.parent).push(entry.label)
      continue
    }
    page.shapes.push(vertex(entry, point))
    mapping.set(entry.key, entry.id)
  }
  page.connectors = edges.map((row) => edge(row, mapping, captions)).filter(Boolean)
  const width = numeric(attr(model, 'pageWidth'), page.width)
  const height = numeric(attr(model, 'pageHeight'), page.height)
  return fitPage(page, width, height)
}

function graph(diagram, budget) {
  const model = child(diagram, 'mxGraphModel')
  if (model) return model
  const raw = diagram.textContent.trim()
  if (!raw) invalid()
  if (raw.startsWith('<')) return parseXml(raw)
  if (raw.startsWith('%3C')) return parseXml(decodeURIComponent(raw))
  return parseXml(inflatePage(raw, budget))
}

function readPages(root) {
  if (root.localName === 'mxGraphModel') return [parsePage(root, createPage())]
  if (root.localName !== 'mxfile') invalid()
  const pages = []
  const budget = { remaining: LIMITS.expanded }
  for (const diagram of children(root, 'diagram')) {
    if (pages.length >= LIMITS.pages) tooLarge()
    const number = pages.length + 1
    const name = plainLabel(attr(diagram, 'name')).slice(0, 100).toWellFormed() || t('Pagina {number}', { number })
    let id = attr(diagram, 'id')
    if (!validId(id)) id = 'p' + number
    if (pages.some((page) => page.id === id)) invalid()
    pages.push(parsePage(graph(diagram, budget), createPage(id, name)))
    checkLimits(pages)
  }
  if (!pages.length) invalid()
  return pages
}

export function readDrawio(text) {
  let root = parseXml(text)
  if (root.localName === 'svg') {
    const content = attr(root, 'content').trim()
    if (!content) invalid()
    root = parseXml(content.startsWith('%3C') ? decodeURIComponent(content) : content)
  }
  const pages = readPages(root)
  // Only an exact, lossless round trip can update a file in place. Foreign cells,
  // metadata, pages in a compressed container and embedded SVGs stay untouched.
  return { pages, converted: drawio(pages) !== text.trim() }
}
