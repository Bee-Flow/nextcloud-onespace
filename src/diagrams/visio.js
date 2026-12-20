// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { LIMITS, checkLimits, clamp, colorPattern, createPage, makeConnector, makeShape } from './model.js'
import { attr, child, children, invalid, numeric, parseXml, plainLabel, tooLarge, visioParts } from './xml.js'
import { symbols, canHaveDetail, canHaveIcon } from './catalog.js'
import { glyphs } from './icons.js'
import { readBend } from './bends.js'
import { fitPage } from './drawio.js'

const px = 96
// A single master may be referenced by hundreds of instances. Keep only the
// scalar drawing cells this importer understands, never formula payloads.
const acceptedCells = new Set([
  'Width',
  'Height',
  'PinX',
  'PinY',
  'LocPinX',
  'LocPinY',
  'PageWidth',
  'PageHeight',
  'NoShow',
  'OneD',
  'BeginX',
  'EndX',
  'BeginArrow',
  'EndArrow',
  'FillPattern',
  'FillForegnd',
  'LineColor',
  'LineWeight',
  'LinePattern',
  'Color',
  'Style',
  'Size',
])
function cells(element) {
  const values = new Map()
  for (const cell of children(element, 'Cell')) {
    const key = attr(cell, 'N')
    const value = attr(cell, 'V')
    if (acceptedCells.has(key) && value.length <= 80) values.set(key, value)
  }
  return values
}

function shapeType(name, data) {
  if (/decision|diamond|rhombus/i.test(name)) return 'decision'
  if (/database|cylinder|stored data/i.test(name)) return 'database'
  if (/\b(?:start|end|terminator)\b/i.test(name)) return 'terminator'
  if (/preparation|hexagon/i.test(name)) return 'preparation'
  if (/document/i.test(name)) return 'document'
  if (/subprocess|predefined/i.test(name)) return 'subprocess'
  if (/input|output|parallelogram|^data\b/i.test(name)) return 'data'
  if (/cloud\b|\bazure\b/i.test(name)) return 'cloud'
  if (/server|\bec2\b/i.test(name)) return 'server'
  if (/desktop|workstation|computer/i.test(name)) return 'screen'
  if (/actor|person/i.test(name)) return 'actor'
  if (/circle|ellipse|oval/i.test(name)) return 'ellipse'
  if (/swimlane/i.test(name)) return 'lane'
  if (/note|annotation/i.test(name)) return 'note'
  if (/delay/i.test(name)) return 'delay'
  if (/text/i.test(name) || (data.get('FillPattern') === '0' && data.get('LinePattern') === '0')) return 'text'
  return 'process'
}

function stroke(data) {
  const color = data.get('LineColor')
  return {
    stroke: colorPattern.test(color) ? color : '#465d76',
    strokeWidth: clamp(Math.round(px * numeric(data.get('LineWeight'), 0.02)), 1, 8),
    dashed: numeric(data.get('LinePattern')) > 1,
  }
}

function appearance(shape, data) {
  const fill = data.get('FillForegnd')
  const character = children(shape, 'Section').find((row) => attr(row, 'N') === 'Character')
  const font = cells(child(character, 'Row'))
  const color = font.get('Color')
  const line = stroke(data)
  return {
    ...line,
    stroke: data.get('LinePattern') === '0' ? 'none' : line.stroke,
    fill: data.get('FillPattern') === '0' ? 'none' : colorPattern.test(fill) ? fill : '#ffffff',
    color: colorPattern.test(color) ? color : '#25364d',
    bold: Boolean(numeric(font.get('Style')) & 1),
    fontSize: clamp(Math.round(px * numeric(font.get('Size'), 0.16)), 8, 48),
  }
}

function rectangle(data, origin) {
  const w = numeric(data.get('Width'), 1.5)
  const h = numeric(data.get('Height'), 0.75)
  return {
    x: origin.x + numeric(data.get('PinX')) - numeric(data.get('LocPinX'), w / 2),
    y: origin.y + numeric(data.get('PinY')) - numeric(data.get('LocPinY'), h / 2),
    w,
    h,
  }
}

// Read only the documented scalar hints we export. The text always comes
// from editable shape text, including after a change in a desktop editor.
function hints(shape) {
  const section = children(shape, 'Section').find((row) => attr(row, 'N') === 'User')
  const result = Object.create(null)
  for (const row of children(section, 'Row')) {
    const name = attr(row, 'N')
    if (!/^OneSpace(Type|Icon|Role|Route|BendX|BendY)$/.test(name)) continue
    const value = attr(child(row, 'Cell'), 'V')
    if (value.length <= 60) result[name.slice(8)] = value
  }
  return result
}
function subtitle(shape) {
  const inner = children(child(shape, 'Shapes'), 'Shape').find((node) => hints(node).Role === 'Subtitle')
  return plainLabel(child(inner, 'Text')?.textContent || '', false, 120).replaceAll('\n', ' ')
}
function vertexData(shape, master, data, info) {
  const type = symbols.has(info.Type)
    ? info.Type
    : shapeType([master?.name, attr(shape, 'NameU'), attr(shape, 'Name')].join(' ').trim(), data)
  const icon = canHaveIcon(type) && glyphs.has(info.Icon) ? info.Icon : ''
  const detail = canHaveDetail(type) ? subtitle(shape) : ''
  return { type, icon, detail }
}
function shapeLabel(shape, master, info) {
  const raw = plainLabel(child(shape, 'Text')?.textContent ?? master?.label ?? '')
  return info.Type || info.Route ? raw : raw.trim()
}
function collectShapes(container, state, origin, depth = 0) {
  if (depth > 24) tooLarge()
  for (const shape of children(child(container, 'Shapes'), 'Shape')) {
    if (attr(shape, 'Del') === '1') continue
    const key = attr(shape, 'ID')
    if (!/^\d{1,20}$/.test(key) || state.keys.has(key)) invalid()
    state.keys.add(key)
    if (state.keys.size > LIMITS.perPage * 2) tooLarge()
    const master = state.masters.get(attr(shape, 'Master'))
    const data = new Map([...(master?.data || []), ...cells(shape)])
    if (data.get('NoShow') === '1') continue
    const info = hints(shape)
    const label = shapeLabel(shape, master, info)
    if (data.has('BeginX') || data.has('EndX') || data.get('OneD') === '1') {
      state.lines.set(key, { data, label, info })
      continue
    }
    const box = rectangle(data, origin)
    const { x, y, w, h } = box
    if (!symbols.has(info.Type) && child(shape, 'Shapes')?.childElementCount && !label) {
      const index = state.page.shapes.length
      collectShapes(shape, state, box, depth + 1)
      if (state.page.shapes[index]) state.mapping.set(key, state.page.shapes[index].id)
      continue
    }
    const { type, icon, detail } = vertexData(shape, master, data, info)
    const id = 's' + key
    if (symbols.has(info.Type)) state.native.add(id)
    state.mapping.set(key, id)
    state.page.shapes.push(
      makeShape(id, type, {
        icon,
        detail,
        label,
        ...appearance(shape, data),
        x: Math.round(px * x),
        y: Math.round(state.page.height - px * (y + h)),
        w: Math.max(24, Math.round(px * w)),
        h: Math.max(24, Math.round(px * h)),
      }),
    )
  }
}

function collectLines(root, state) {
  for (const record of children(child(root, 'Connects'), 'Connect')) {
    const line = state.lines.get(attr(record, 'FromSheet'))
    const shape = state.mapping.get(attr(record, 'ToSheet'))
    if (!line || !shape) continue
    const field = attr(record, 'FromCell')
    if (field === 'BeginX' || field === 'BeginY') line.from = shape
    if (field === 'EndX' || field === 'EndY') line.to = shape
  }
  for (const [key, { data, from, to, label, info }] of state.lines) {
    if (!from || !to || from === to) continue
    const begin = numeric(data.get('BeginArrow')) > 0
    const end = numeric(data.get('EndArrow')) > 0
    const reverse = begin && !end
    state.page.connectors.push(
      makeConnector('c' + key, reverse ? to : from, reverse ? from : to, {
        ...stroke(data),
        ...readBend(info.BendX, info.BendY),
        route: info.Route === 'straight' ? 'straight' : 'orthogonal',
        label,
        arrows: begin && end ? 'both' : begin || end ? 'end' : 'none',
      }),
    )
  }
}

function fileOf(pageNode, links, number, kind = 'page') {
  const reference = child(pageNode, 'Rel')
  const id =
    attr(reference, 'r:id') ||
    attr(reference, 'id') ||
    reference?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')
  const directory = 'visio/' + kind + 's/'
  if (!id || !links.size) return directory + kind + number + '.xml'
  const rel = links.get(id)
  const target = attr(rel, 'Target')
  const relative = target.replace(/^\//, '')
  const name = relative.startsWith(directory) ? relative.slice(directory.length) : relative
  if (attr(rel, 'TargetMode') === 'External' || !name.startsWith(kind) || !/^(?:page|master)\d+\.xml$/.test(name))
    invalid()
  return directory + name
}

function relationships(files, kind) {
  const name = kind + 's'
  const rels = files.get('visio/' + name + '/_rels/' + name + '.xml.rels')
  const links = new Map()
  if (rels) for (const link of children(parseXml(rels), 'Relationship')) links.set(attr(link, 'Id'), link)
  return links
}

function masterShapes(files) {
  const catalog = files.get('visio/masters/masters.xml')
  const masters = new Map()
  if (!catalog) return masters
  const links = relationships(files, 'master')
  const seen = new Set()
  for (const entry of children(parseXml(catalog), 'Master')) {
    if (masters.size > 1024) tooLarge()
    const file = fileOf(entry, links, masters.size + 1, 'master')
    if (seen.has(file)) invalid()
    seen.add(file)
    const source = files.get(file)
    const shape = source && child(child(parseXml(source), 'Shapes'), 'Shape')
    const name = (attr(entry, 'NameU') || attr(entry, 'Name')).slice(0, 200)
    const label = plainLabel(child(shape, 'Text')?.textContent || '').trim()
    const data = cells(shape)
    // Position belongs to the instance. The master supplies missing dimensions,
    // a default size, style and label, never a global instance position.
    for (const field of ['PinX', 'PinY', 'LocPinX', 'LocPinY']) data.delete(field)
    masters.set(attr(entry, 'ID'), { name, label, data })
  }
  return masters
}

function markContainers(page, native) {
  for (const box of page.shapes) {
    if (native.has(box.id) || box.type !== 'process' || box.w < 150 || box.h < 120) continue
    const inside = page.shapes.some(
      (item) => item.x > box.x && item.y > box.y && item.x + item.w < box.x + box.w && item.y + item.h < box.y + box.h,
    )
    if (inside) box.type = 'lane'
  }
}

export function readVisio(bytes) {
  const files = visioParts(bytes)
  const masters = masterShapes(files)
  const links = relationships(files, 'page')
  const seen = new Set()
  const pages = []
  for (const node of children(parseXml(files.get('visio/pages/pages.xml')), 'Page')) {
    if (pages.length >= LIMITS.pages) tooLarge()
    const number = pages.length + 1
    const file = fileOf(node, links, number)
    if (seen.has(file)) invalid()
    seen.add(file)
    const source = files.get(file)
    if (!source) invalid()
    const root = parseXml(source)
    if (root.localName !== 'PageContents') invalid()
    const name = plainLabel(attr(node, 'Name') || attr(node, 'NameU'))
      .slice(0, 100)
      .toWellFormed()
    const page = createPage('p' + number, name || t('Pagina {number}', { number }))
    const metrics = cells(child(node, 'PageSheet'))
    page.width = Math.round(px * numeric(metrics.get('PageWidth'), 12.5))
    page.height = Math.round(px * numeric(metrics.get('PageHeight'), 8.5))
    const state = { page, native: new Set(), masters, mapping: new Map(), keys: new Set(), lines: new Map() }
    collectShapes(root, state, { x: 0, y: 0 })
    collectLines(root, state)
    if (page.shapes.length + page.connectors.length > LIMITS.perPage) tooLarge()
    markContainers(page, state.native)
    pages.push(fitPage(page, page.width, page.height))
    checkLimits(pages)
  }
  if (!pages.length) invalid()
  return { pages, converted: true }
}
