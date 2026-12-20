// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { strFromU8, unzipSync } from 'fflate'
import { stencils, styles } from '../../src/diagrams/catalog.js'
import { fromTemplate } from '../../src/diagrams/templates.js'
import { createPage, makeShape, makeConnector } from '../../src/diagrams/model.js'
import { visioBytes } from '../../src/diagrams/visioExport.js'
import { geometry } from '../../src/diagrams/visioGeometry.js'
import { visioParts } from '../../src/diagrams/xml.js'

test('all Visio stencils have native geometry at normal and extreme aspect ratios', () => {
  for (const { type } of stencils) {
    for (const [w, h] of [
      [24, 24],
      [25, 2000],
      [500, 24],
      [810, 381],
    ]) {
      const drawing = geometry(makeShape('item', type, { w, h }))
      assert.match(drawing, /<Section N="Geometry" IX="0">/)
      assert.match(drawing, /<Row T="RelMoveTo"/)
      assert.doesNotMatch(drawing, /undefined|NaN|Infinity/)
    }
  }
})

test('the Visio package contains editable pages with explicit connections, text and bounded internal relationships', () => {
  const pages = styles.map(({ id }) => fromTemplate(createPage(id, id), id))
  const bytes = visioBytes(pages)
  const archive = unzipSync(bytes)
  const parts = visioParts(bytes)
  assert.ok(archive['[Content_Types].xml'])
  assert.match(strFromU8(archive['_rels/.rels']), /Target="visio\/document.xml"/)
  assert.match(strFromU8(archive['visio/_rels/document.xml.rels']), /Target="pages\/pages.xml"/)
  assert.equal((parts.get('visio/pages/pages.xml').match(/<Page ID=/g) || []).length, pages.length)
  for (const [index, page] of pages.entries()) {
    const doc = parts.get('visio/pages/page' + (index + 1) + '.xml')
    const count = (exp) => (doc.match(exp) || []).length
    assert.equal(count(/<Connect FromSheet=/g), page.connectors.length * 2)
    assert.equal(count(/<Row T="Connection"/g), page.connectors.length * 2)
    assert.equal(count(/<Row N="OneSpaceType"/g), page.shapes.length)
    assert.equal(count(/<Row N="OneSpaceRoute"/g), page.connectors.length)
    assert.equal(count(/<Row N="OneSpaceRole"/g), page.shapes.filter((item) => item.detail).length)
    assert.doesNotMatch(doc, /NaN|Infinity|undefined|<script/)
  }
  assert.ok(Object.keys(archive).every((key) => !key.includes('..') && !key.startsWith('/')))
  for (const [name, data] of Object.entries(archive)) {
    if (name.endsWith('.rels')) assert.doesNotMatch(strFromU8(data), /TargetMode="External"/)
  }
})

test('Visio export escapes XML and never turns a label into a formula', () => {
  const page = createPage('p1', 'A & B')
  page.shapes = [makeShape('s1', 'text', { label: '=HYPERLINK("https://example.invalid") <test> 🐝' })]
  const parts = visioParts(visioBytes([page]))
  const xml = parts.get('visio/pages/page1.xml')
  assert.match(xml, /&lt;test&gt; 🐝/)
  assert.match(parts.get('visio/pages/pages.xml'), /A &amp; B/)
  assert.doesNotMatch(xml, /F="[^"]*HYPERLINK/)
})

test('Visio exports the actual automatically routed corners without creating a manual bend', () => {
  const page = fromTemplate(createPage(), 'architecture')
  page.connectors = [makeConnector('browse', 'web', 'catalog', { label: 'Browse' })]
  const xml = visioParts(visioBytes([page])).get('visio/pages/page1.xml')
  const edge = xml.slice(xml.lastIndexOf('<Shape ID='), xml.lastIndexOf('</Shape>'))
  assert.match(edge, /NameU="Connector\./)
  assert.equal((edge.match(/<Row T="LineTo"/g) || []).length, 3)
  assert.match(edge, /OneSpaceRoute/)
  assert.doesNotMatch(edge, /OneSpaceBend/)
  assert.equal((xml.match(/<Connect FromSheet=/g) || []).length, 2)
})

test('Visio geometry keeps its endpoints glued when initially aligned cards move off axis', () => {
  for (const [x, y] of [
    [450, 75],
    [75, 450],
  ]) {
    const horizontal = y === 75
    for (const options of [{}, { route: 'straight' }, { bendX: 400, bendY: 400 }]) {
      const page = createPage()
      page.shapes = [makeShape('a', 'process', { x: 75, y: 75 }), makeShape('b', 'process', { x, y })]
      page.connectors = [makeConnector('ab', 'a', 'b', options)]
      const xml = visioParts(visioBytes([page])).get('visio/pages/page1.xml')
      const geometry = xml.slice(xml.lastIndexOf('<Section N="Geometry"'), xml.lastIndexOf('</Section>'))
      const lines = [...geometry.matchAll(/<Row T="LineTo"[^>]*>(.*?)<\/Row>/g)].map((match) => match[1])
      assert.match(lines.at(-1), /N="X" [^>]*F="Width(?:\*1)?"/)
      assert.match(lines.at(-1), /N="Y" [^>]*F="Height(?:\*1)?"/)
      if (options.route === 'straight') assert.equal(lines.length, 1)
      if (!options.route && !options.bendX) {
        assert.equal(lines.length, 3)
        const axis = horizontal ? 'Width' : 'Height'
        const cross = horizontal ? 'Height' : 'Width'
        assert.ok(lines[0].includes('F="' + axis + '*0.5"'))
        assert.ok(lines[1].includes('F="' + axis + '*0.5"'))
        assert.ok(lines[0].includes('F="' + cross + '*0"'))
        assert.ok(lines[1].includes('F="' + cross + '*1"'))
      }
    }
  }
})

test('Visio assigns separate editable connection points to opposite service calls', () => {
  const page = createPage()
  page.shapes = [makeShape('a', 'process', { x: 50, y: 50 }), makeShape('b', 'process', { x: 480, y: 50 })]
  page.connectors = [makeConnector('ab', 'a', 'b'), makeConnector('ba', 'b', 'a')]
  const xml = visioParts(visioBytes([page])).get('visio/pages/page1.xml')
  const ports = [...xml.matchAll(/<Section N="Connection">(.*?)<\/Section>/g)]
  assert.equal(ports.length, 2)
  for (const [, section] of ports) {
    const fractions = [...section.matchAll(/<Cell N="Y" [^>]+F="Height\*([0-9.]+)"/g)].map((match) => Number(match[1]))
    assert.equal(fractions.length, 2)
    assert.notEqual(fractions[0], fractions[1])
    assert.ok(fractions.every((value) => value > 0 && value < 1))
  }
  assert.equal((xml.match(/ToCell="Connections.X1"/g) || []).length, 2)
  assert.equal((xml.match(/ToCell="Connections.X2"/g) || []).length, 2)
  assert.doesNotMatch(xml, /OneSpaceBend/)
})
