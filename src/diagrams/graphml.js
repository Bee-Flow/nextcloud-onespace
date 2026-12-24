// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { readBend } from './bends.js'
import { glyphs } from './icons.js'
import { canHaveDetail, canHaveIcon, symbols } from './catalog.js'
import { fitPage } from './drawio.js'
import { LIMITS, checkLimits, clamp, colorPattern, createPage, makeShape, makeConnector, validId } from './model.js'
import { attr, child, children, escapeXml, invalid, numeric, parseXml, plainLabel, tooLarge } from './xml.js'

const ns = 'http://graphml.graphdrawing.org/xmlns'
const yEd = 'http://www.yworks.com/xml/graphml'
const graphFields = ['name', 'width', 'height']
const common = ['label', 'stroke', 'strokeWidth', 'dashed']
const shapeFields = [...common, 'icon', 'detail', 'type', 'x', 'y', 'w', 'h', 'fill', 'color', 'fontSize', 'bold']
const edgeFields = [...common, 'route', 'arrows', 'bendX', 'bendY']
const descriptions = [
  ['graph', graphFields],
  ['node', shapeFields],
  ['edge', edgeFields],
]
const attributeType = (name) => {
  if (['bold', 'dashed'].includes(name)) return 'boolean'
  if (['width', 'height', 'strokeWidth', 'x', 'y', 'w', 'h', 'fontSize', 'bendX', 'bendY'].includes(name)) return 'int'
  return 'string'
}
function fields(item, scope, names) {
  return names
    .filter((name) => item[name] != null)
    .map((name) => `<data key="${scope}-${name}">${escapeXml(item[name])}</data>`)
    .join('')
}

// Standard GraphML scalar attributes remain available to graph tools that do
// not implement drawing-specific extensions. A graph represents one page.
export function graphml(pages) {
  checkLimits(pages)
  const keys = descriptions.flatMap(([scope, names]) =>
    names.map(
      (name) => `<key id="${scope}-${name}" for="${scope}" attr.name="${name}" attr.type="${attributeType(name)}"/>`,
    ),
  )
  return `<graphml xmlns="${ns}"><desc>OneSpace</desc>` + keys.join('') + pages.map(writePage).join('') + '</graphml>'
}

function writePage(page) {
  const nodes = page.shapes.map(
    (item) => `<node id="${escapeXml(item.id)}">${fields(item, 'node', shapeFields)}</node>`,
  )
  const directed = page.connectors.some((item) => item.arrows !== 'none')
  const edges = page.connectors.map(
    (item) =>
      `<edge id="${escapeXml(item.id)}" source="${escapeXml(item.from)}" target="${escapeXml(item.to)}"${directed && item.arrows === 'none' ? ' directed="false"' : ''}>${fields(item, 'edge', edgeFields)}</edge>`,
  )
  return (
    `<graph id="${escapeXml(page.id)}" edgedefault="${directed ? 'directed' : 'undirected'}">` +
    fields(page, 'graph', graphFields) +
    nodes.join('') +
    edges.join('') +
    '</graph>'
  )
}

export class GraphStructureError extends Error {
  constructor() {
    super(t('Kies een GraphML-bestand met unieke, vlakke grafen zonder poorten, hyperverbindingen of lussen.'))
  }
}

function flatGraphs(root) {
  if (root.localName !== 'graphml' || (root.namespaceURI && root.namespaceURI !== ns)) invalid()
  const graphs = children(root, 'graph')
  if (!graphs.length || graphs.length !== root.getElementsByTagNameNS('*', 'graph').length)
    throw new GraphStructureError()
  if (graphs.length > LIMITS.pages) tooLarge()
  for (const graph of graphs) {
    if (!['directed', 'undirected'].includes(attr(graph, 'edgedefault'))) invalid()
    if (graph.childElementCount > LIMITS.perPage + 128) tooLarge()
  }
  for (const tag of [
    'hyperedge',
    'port',
    'endpoint',
    'locator',
    'ProxyAutoBoundsNode',
    'GroupNode',
    'Layer',
    'layer',
  ]) {
    if (root.getElementsByTagNameNS('*', tag).length) throw new GraphStructureError()
  }
  for (const tag of ['node', 'edge']) {
    const count = graphs.reduce((n, graph) => n + children(graph, tag).length, 0)
    if (root.getElementsByTagNameNS('*', tag).length !== count) throw new GraphStructureError()
  }
  return graphs
}

function definitions(root) {
  const result = new Map()
  for (const key of children(root, 'key')) {
    if (result.size >= 512) tooLarge()
    const id = attr(key, 'id')
    if (!id || result.has(id)) invalid()
    const scope = attr(key, 'for') || 'all'
    const name = attr(key, 'attr.name') || id
    if (/^(?:layer|layers|layerId|parent|parentId)$/i.test(name)) throw new GraphStructureError()
    const fallback = child(key, 'default')?.textContent
    if (fallback?.length > LIMITS.label) tooLarge()
    result.set(id, { scope, name, fallback })
  }
  return result
}

function values(element, keys) {
  const result = Object.create(null)
  const applies = (key) => key.scope === 'all' || key.scope === element.localName
  for (const key of keys.values()) {
    if (key.fallback != null && applies(key)) result[key.name] = key.fallback
  }
  for (const data of children(element, 'data')) {
    const key = keys.get(attr(data, 'key'))
    if (key && applies(key) && !data.childElementCount) result[key.name] = plainLabel(data.textContent)
  }
  return result
}

const readY = (node, name) => node.getElementsByTagNameNS(yEd, name)[0]
const yTypes = new Map(
  Object.entries({
    rectangle: 'process',
    roundrectangle: 'terminator',
    diamond: 'decision',
    parallelogram: 'data',
    hexagon: 'preparation',
  }),
)
const number = (value, fallback) => Math.round(numeric(value, fallback))
const bool = (value) => value === 'true' || value === '1'
function line(entry, data, tag) {
  const style = readY(entry, tag)
  const stroke = data.stroke || attr(style, 'color')
  const result = {
    strokeWidth: clamp(number(data.strokeWidth || attr(style, 'width'), 2), 1, 8),
    dashed: bool(data.dashed) || ['dashed', 'dotted', 'dashed_dotted'].includes(attr(style, 'type')),
  }
  if (colorPattern.test(stroke) || (stroke === 'none' && tag === 'BorderStyle')) result.stroke = stroke
  return result
}

function nodeStyle(node, data) {
  const paint = readY(node, 'Fill')
  const label = readY(node, 'NodeLabel')
  const fill = data.fill || attr(paint, 'color')
  const color = data.color || attr(label, 'textColor')
  const result = {
    ...line(node, data, 'BorderStyle'),
    label: plainLabel(data.label ?? data.name ?? label?.textContent ?? attr(node, 'id')),
    bold: bool(data.bold) || attr(label, 'fontStyle').includes('bold'),
    fontSize: clamp(number(data.fontSize || attr(label, 'fontSize'), 15), 8, 48),
  }
  if (colorPattern.test(fill) || fill === 'none') result.fill = fill
  if (bool(attr(paint, 'transparent'))) result.fill = 'none'
  if (colorPattern.test(color)) result.color = color
  return result
}

function readNode(node, keys, position, id) {
  const data = values(node, keys)
  const geometry = readY(node, 'Geometry')
  const type = data.type || data.shape || attr(readY(node, 'Shape'), 'type')
  const stencil = symbols.has(type) ? type : yTypes.get(type) || 'process'
  return makeShape(id, stencil, {
    ...nodeStyle(node, data),
    icon: canHaveIcon(stencil) && glyphs.has(data.icon) ? data.icon : '',
    detail: !canHaveDetail(stencil) ? '' : (data.detail || '').replaceAll('\n', ' ').slice(0, 120).toWellFormed(),
    x: number(data.x || attr(geometry, 'x'), position.x),
    y: number(data.y || attr(geometry, 'y'), position.y),
    w: clamp(number(data.w || data.width || attr(geometry, 'width'), 150), 24, LIMITS.side),
    h: clamp(number(data.h || data.height || attr(geometry, 'height'), 70), 24, LIMITS.side),
  })
}

function readEdge(edge, keys, id, mapping, directed) {
  const from = mapping.get(attr(edge, 'source'))
  const to = mapping.get(attr(edge, 'target'))
  if (!from || !to) invalid()
  if (from === to || edge.hasAttribute('sourceport') || edge.hasAttribute('targetport')) throw new GraphStructureError()
  const data = values(edge, keys)
  const marker = readY(edge, 'Arrows')
  const start = marker && attr(marker, 'source') !== 'none'
  const end = marker
    ? attr(marker, 'target') !== 'none'
    : edge.hasAttribute('directed')
      ? bool(attr(edge, 'directed'))
      : directed
  const arrows = start && end ? 'both' : start || end ? 'end' : 'none'
  const reverse = start && !end
  return makeConnector(id, reverse ? to : from, reverse ? from : to, {
    ...line(edge, data, 'LineStyle'),
    ...readBend(data.bendX, data.bendY),
    route: data.route === 'straight' ? 'straight' : 'orthogonal',
    arrows: ['none', 'end', 'both'].includes(data.arrows) ? data.arrows : arrows,
    label: plainLabel(data.label ?? data.name ?? readY(edge, 'EdgeLabel')?.textContent ?? ''),
  })
}

function uniqueId(key, used) {
  let index = used.size
  let id = key
  if (!validId(id) || used.has(id)) {
    do id = 'i' + ++index
    while (used.has(id))
  }
  used.add(id)
  return id
}

export function readGraphml(text) {
  const root = parseXml(text)
  const graphs = flatGraphs(root)
  const keys = definitions(root)
  // Check original IDs before normalizing them. Reserve later explicit IDs so
  // an earlier unnamed page cannot take one of them.
  const ids = new Set()
  for (const graph of graphs) {
    const id = attr(graph, 'id')
    if (id && ids.has(id)) throw new GraphStructureError()
    if (id) ids.add(id)
  }
  const pages = []
  for (const graph of graphs) {
    const number = pages.length + 1
    const id = attr(graph, 'id')
    pages.push(readPage(graph, keys, number, validId(id) ? id : uniqueId('p' + number, ids)))
    checkLimits(pages)
  }
  // Foreign metadata and formatting must never be discarded by an in-place save.
  return { pages, converted: graphml(pages) !== text }
}

function readPage(graph, keys, number, pageId) {
  const data = values(graph, keys)
  const page = createPage(pageId, t('Pagina {number}', { number }))
  if (data.name) page.name = data.name.slice(0, 100).toWellFormed()
  const nodes = children(graph, 'node')
  const edges = children(graph, 'edge')
  if (nodes.length + edges.length > LIMITS.perPage) tooLarge()
  const columns = Math.max(1, Math.ceil(Math.sqrt(nodes.length)))
  const mapping = new Map()
  const used = new Set(['0', '1'])
  for (const [i, node] of nodes.entries()) {
    const key = attr(node, 'id')
    if (!key || mapping.has(key)) invalid()
    const id = uniqueId(key, used)
    mapping.set(key, id)
    const position = { x: 40 + (i % columns) * 210, y: 40 + Math.floor(i / columns) * 130 }
    page.shapes.push(readNode(node, keys, position, id))
  }
  const directed = attr(graph, 'edgedefault') === 'directed'
  for (const edge of edges) {
    const id = uniqueId(attr(edge, 'id'), used)
    page.connectors.push(readEdge(edge, keys, id, mapping, directed))
  }
  fitPage(page, numeric(data.width, page.width), numeric(data.height, page.height))
  return page
}
