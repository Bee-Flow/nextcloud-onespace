// SPDX-License-Identifier: AGPL-3.0-or-later
import { strToU8, zipSync } from 'fflate'
import { t } from '../shared/i18n.js'
import { isContainer } from './containers.js'
import { LIMITS, checkLimits } from './model.js'
import { escapeXml } from './xml.js'
import { mediaKey, visioNode } from './visioNodes.js'
import { visioEdge } from './visioEdges.js'
import { cells, declaration, inches, ns, office, styles, visio } from './visioXml.js'

export { mediaKey }
function relationships(entries) {
  const list = entries.map(
    ([key, type, target]) => '<Relationship Id="rId' + key + '" Type="' + type + '" Target="' + target + '"/>',
  )
  return (
    declaration +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    list.join('') +
    '</Relationships>'
  )
}
function contentTypes(pages) {
  const pageTypes = pages.map(
    (_, i) =>
      '<Override PartName="/visio/pages/page' + (i + 1) + '.xml" ContentType="application/vnd.ms-visio.page+xml"/>',
  )
  return (
    declaration +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
    '<Override PartName="/visio/document.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/>' +
    '<Override PartName="/visio/pages/pages.xml" ContentType="application/vnd.ms-visio.pages+xml"/>' +
    pageTypes.join('') +
    '</Types>'
  )
}
function documentPart() {
  return (
    declaration +
    '<VisioDocument' +
    ns +
    '>' +
    '<DocumentSettings TopPage="0" DefaultTextStyle="0" DefaultLineStyle="0" DefaultFillStyle="0" DefaultGuideStyle="0"/>' +
    '<FaceNames><FaceName NameU="Arial"/></FaceNames>' +
    '<StyleSheets><StyleSheet ID="0" NameU="Normal" Name="Normal">' +
    cells({
      LineColor: '#617997',
      LineWeight: inches(2),
      LinePattern: 1,
      FillForegnd: '#ffffff',
      FillPattern: 1,
      ShdwPattern: 0,
    }) +
    '</StyleSheet></StyleSheets><DocumentSheet' +
    styles +
    '/></VisioDocument>'
  )
}
function pageDescription(page, i) {
  return (
    '<Page ID="' +
    i +
    '" Name="' +
    escapeXml(page.name) +
    '" NameU="Page-' +
    (i + 1) +
    '" ViewScale="-1" ViewCenterX="' +
    inches(page.width / 2) +
    '" ViewCenterY="' +
    inches(page.height / 2) +
    '"><PageSheet' +
    styles +
    '>' +
    cells({
      PageWidth: inches(page.width),
      PageHeight: inches(page.height),
      PageScale: 1,
      DrawingScale: 1,
      DrawingSizeType: 0,
      DrawingScaleType: 0,
      DrawingResizeType: 0,
      PageShapeSplit: 1,
    }) +
    '</PageSheet><Rel r:id="rId' +
    (i + 1) +
    '"/></Page>'
  )
}
function pagePart(page, images) {
  const context = {
    page,
    images,
    connections: new Map(),
    links: [],
    nodes: new Map(page.shapes.map((item) => [item.id, item])),
    indices: new Map(page.shapes.map((item, i) => [item.id, i + 1])),
    nextId: page.shapes.length + page.connectors.length + 1,
  }
  const edges = page.connectors.map((item, i) => visioEdge(item, page.shapes.length + i + 1, context))
  context.ports = new Map(
    [...context.connections].map(([key, rows]) => [key, '<Section N="Connection">' + rows.join('') + '</Section>']),
  )
  const node = (item) => visioNode(item, context.indices.get(item.id), context)
  const groups = page.shapes.filter(isContainer).map(node)
  const shapes = page.shapes.filter((item) => !isContainer(item)).map(node)
  return (
    declaration +
    '<PageContents' +
    ns +
    '><Shapes>' +
    groups.join('') +
    shapes.join('') +
    edges.join('') +
    '</Shapes>' +
    (context.links.length ? '<Connects>' + context.links.join('') + '</Connects>' : '') +
    '</PageContents>'
  )
}

export class VisioSizeError extends Error {}
function tooBig() {
  throw new VisioSizeError(t('Deze Visio-tekening is te groot. Exporteer als draw.io of splits het diagram.'))
}

export function visioBytes(pages, icons = new Map()) {
  checkLimits(pages)
  const files = {}
  let budget = LIMITS.expanded
  function save(path, data) {
    const bytes = typeof data === 'string' ? strToU8(data) : data
    budget -= bytes.length
    if (
      bytes.length > LIMITS.source ||
      budget < 0 ||
      (typeof data === 'string' && (data.match(/</g)?.length || 0) > 160000)
    )
      tooBig()
    files[path] = bytes
  }
  save('[Content_Types].xml', contentTypes(pages))
  save('_rels/.rels', relationships([[1, visio + '/document', 'visio/document.xml']]))
  save('visio/document.xml', documentPart())
  save('visio/_rels/document.xml.rels', relationships([[1, visio + '/pages', 'pages/pages.xml']]))
  save('visio/pages/pages.xml', declaration + '<Pages' + ns + '>' + pages.map(pageDescription).join('') + '</Pages>')
  save(
    'visio/pages/_rels/pages.xml.rels',
    relationships(pages.map((_, i) => [i + 1, visio + '/page', 'page' + (i + 1) + '.xml'])),
  )
  const images = new Map()
  for (const [icon, bytes] of icons) {
    const index = images.size + 1
    save('visio/media/icon' + index + '.png', bytes)
    images.set(icon, index)
  }
  pages.forEach((page, i) => {
    const part = 'page' + (i + 1) + '.xml'
    save('visio/pages/' + part, pagePart(page, images))
    const media = new Set(page.shapes.map((item) => images.get(mediaKey(item))).filter(Boolean))
    if (media.size)
      save(
        'visio/pages/_rels/' + part + '.rels',
        relationships([...media].map((id) => [id, office + '/image', '../media/icon' + id + '.png'])),
      )
  })
  const bytes = zipSync(files, { level: 4 })
  if (bytes.length > LIMITS.source) tooBig()
  return bytes
}
