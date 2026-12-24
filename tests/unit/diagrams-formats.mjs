// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { deflateSync, strToU8, zipSync } from 'fflate'
import { encodedGlyph, glyphs, glyphStyle, iconGroups } from '../../src/diagrams/icons.js'
import { symbols } from '../../src/diagrams/catalog.js'
import { LIMITS, checkLimits, createPage, makeShape } from '../../src/diagrams/model.js'
import { drawio } from '../../src/diagrams/write.js'
import { graphml } from '../../src/diagrams/graphml.js'
import { escapeXml, inflatePage, plainLabel, visioParts } from '../../src/diagrams/xml.js'
import { displayName, fileStem, saveName, accepts } from '../../src/editors/documents.js'
import { readDiagram } from '../../src/diagrams/import.js'

test('GraphML storage and the editor support the same shapes and encoded icon sizes', () => {
  const php = readFileSync(new URL('../../onespace/lib/Service/Editors/GraphmlDocument.php', import.meta.url), 'utf8')
  const shapes = php.match(/const SHAPES = \[([^\]]+)\]/)[1]
  assert.deepEqual(new Set(Array.from(shapes.matchAll(/'([^']+)'/g), (match) => match[1])), new Set(symbols.keys()))
  const sizes = php.match(/const ICON_BYTES = \[([^\]]+)\]/)[1]
  const entries = Array.from(sizes.matchAll(/'([^']+)' => (\d+)/g), ([, key, size]) => [key, Number(size)])
  assert.deepEqual(new Map(entries), new Map(Array.from(glyphs.keys(), (key) => [key, encodedGlyph(key).length])))
})

test('system glyphs are distinct, local, portable and include credits when necessary', () => {
  assert.equal(
    glyphs.size,
    iconGroups.reduce((total, group) => total + group.items.length, 0),
  )
  assert.ok(glyphs.size >= 90)
  for (const [id, glyph] of glyphs) {
    assert.match(id, /^[a-z0-9-]+$/)
    assert.match(glyph.ink, /^#[a-f0-9]{6}$/i)
    assert.match(glyph.path, /^[a-z0-9 ,.-]+$/i)
    assert.doesNotMatch(glyphStyle(id).transform, /NaN|Infinity/)
    const uri = encodedGlyph(id)
    assert.match(uri, /^data:image\/svg\+xml,[a-z0-9+/]+=*$/i)
    const source = atob(uri.split(',')[1])
    assert.doesNotMatch(source, /<script|href=|onload=|<image/)
    assert.equal(source.includes('CC BY 4.0'), !!glyph.brand)
  }
  for (const key of ['__proto__', 'javascript:alert(1)', 'constructor', 'https://invalid/icon.svg']) {
    assert.equal(encodedGlyph(key), '')
    assert.equal(glyphStyle(key), null)
  }
})

test('literal labels and XML attributes are text, including non-Latin characters and HTML fragments', () => {
  assert.equal(escapeXml('🪐\t<Ω & "value">\n\0'), '🪐&#9;&lt;Ω &amp; &quot;value&quot;&gt;&#10;')
  assert.equal(plainLabel('A<br/><strong>R&amp;D</strong>&nbsp;&#x1f680;', true), 'A\nR&D 🚀')
  const page = createPage('p1', 'A" & B')
  page.shapes = [
    makeShape('s1', 'system', { label: '<script>test</script>', icon: 'github', detail: 'Deploy & verify' }),
  ]
  for (const xml of [drawio([page]), graphml([page])]) {
    assert.doesNotMatch(xml, /<script>/)
    assert.match(xml, /&lt;script&gt;test/)
    assert.match(xml, /Deploy &amp; verify/)
    assert.match(xml, /A&quot; &amp; B/)
  }
})

test('a cumulative expansion budget protects compressed graph pages and the output budget includes SVG symbols', () => {
  const text = '<mxGraphModel><root/></mxGraphModel>'
  const encoded = strToU8(encodeURIComponent(text))
  const compressed = Buffer.from(deflateSync(encoded)).toString('base64')
  const budget = { remaining: encoded.length }
  assert.equal(inflatePage(compressed, budget), text)
  assert.equal(budget.remaining, 0)
  assert.throws(() => inflatePage(compressed, budget))
  const largest = [...glyphs.keys()].sort((a, b) => encodedGlyph(b).length - encodedGlyph(a).length)[0]
  const shape = makeShape('s1', 'system', { icon: largest })
  const page = { ...createPage(), shapes: Array(1000).fill(shape) }
  assert.throws(() => checkLimits([page, page, page, page]))
})

test('Visio import reads only required parts and rejects excess entries, misreported sizes and non-XML payloads', async () => {
  const page = 'visio/pages/pages.xml'
  const parts = {
    [page]: strToU8('<Pages/>'),
    'visio/pages/page1.xml': strToU8('<PageContents/>'),
    'visio/media/photo.bin': new Uint8Array([0xff, 0xff]),
    '../visio/pages/other.xml': new Uint8Array([0xfe]),
  }
  assert.deepEqual([...visioParts(zipSync(parts)).keys()], [page, 'visio/pages/page1.xml'])
  assert.throws(() => visioParts(new Uint8Array(8)))
  assert.throws(() => visioParts(zipSync({ [page]: new Uint8Array([0xff, 0xff]) })))
  const excess = Object.fromEntries(Array.from({ length: 1536 }, (_, i) => ['media/' + i, new Uint8Array()]))
  assert.throws(() => visioParts(zipSync({ ...excess, [page]: parts[page] })))
  const broken = zipSync({ [page]: parts[page] })
  const central = Buffer.from(broken).indexOf(Buffer.from([80, 75, 1, 2]))
  assert.ok(central > 0)
  new DataView(broken.buffer, broken.byteOffset).setUint32(central + 24, 1, true)
  assert.throws(() => visioParts(broken))
  let read = false
  await assert.rejects(
    readDiagram(
      {
        size: LIMITS.source + 1,
        arrayBuffer: () => {
          read = true
        },
      },
      'large.drawio',
    ),
  )
  assert.equal(read, false)
})

test('diagram names use GraphML for saves and keep legacy imports recognizable', () => {
  for (const suffix of ['.drawio', '.DRAWIO.svg', '.graphml', '.diagram.svg', '.vsdx', '.xml']) {
    assert.ok(accepts('diagrams', 'Budget' + suffix))
    assert.equal(fileStem('Budget' + suffix), 'Budget')
    assert.equal(saveName('diagrams', 'Budget' + suffix), 'Budget.graphml')
  }
  assert.equal(saveName('diagrams', 'Budget'), 'Budget.graphml')
  assert.equal(displayName('Budget.drawio'), 'Budget')
  assert.equal(displayName('Budget.DRAWIO.svg'), 'Budget.svg')
  assert.equal(displayName('Budget.graphml'), 'Budget.graphml')
  assert.equal(saveName('diagrams', '../Budget'), '')
})
