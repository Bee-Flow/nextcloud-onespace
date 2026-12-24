// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createItem } from '../../src/whiteboards/model.js'
import { canHaveDetail, canHaveIcon, symbols } from '../../src/diagrams/catalog.js'
import { graphml } from '../../src/diagrams/graphml.js'
import { glyphs } from '../../src/diagrams/icons.js'
import { createPage, makeConnector, makeShape } from '../../src/diagrams/model.js'
import { account } from './session.mjs'

// Run against the disposable editor fixture, with independent DAV and app sessions.
const owner = await account('designer')
const editor = await account('analyst')
const note = createItem('note')
const digest = (text) => createHash('sha256').update(text).digest('hex')
const board = (text) => JSON.stringify({ version: 1, items: [{ ...note, text }] })
const diagram = (text) =>
  '<mxfile host="OneSpace" compressed="false"><diagram id="p1" name="Page">' +
  '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
  `<mxCell id="2" value="${text}" vertex="1" parent="1"><mxGeometry x="1" y="2" width="120" height="40" as="geometry"/></mxCell>` +
  '</root></mxGraphModel></diagram></mxfile>'

async function exercise(extension, render) {
  const name = `Storage ${Date.now()}.${extension}`
  const original = render('Original')
  const id = await owner.create(name, original)
  await owner.share(name, editor.user, 3)
  const dav = owner.dav(name)
  const read = async () => {
    const result = await owner.client.get(dav, { headers: owner.headers })
    assert.equal(result.status(), 200)
    return result.text()
  }
  const open = async () => {
    const result = await editor.open(id, { snapshot: true })
    assert.equal(result.status(), 200)
    const file = await result.json()
    assert.equal(file.id, id)
    assert.equal(file.revision, digest(file.content))
    return file
  }
  function save(file, content) {
    if (extension === 'osboard') return editor.save(id, file.revision, content)
    return editor.client.put(editor.route(id) + '/diagram', {
      headers: editor.headers,
      data: { revision: file.revision, path: file.path, content },
    })
  }
  const first = await open()
  assert.equal(first.content, original)
  const incompatible = [
    original.replace('>process<', '>custom<'),
    original.replace('>cloud<', '>unknown-glyph<'),
    original.replace('>system<', '>process<'),
    original.replace('>system<', '>heading<'),
    original.replace('>system<', '>symbol<'),
    original.replace('R&amp;D', 'R&#10;D'),
    original.replace('Original', 'First&#13;Second'),
    original.replace('key="edge-stroke">#617997<', 'key="edge-stroke">none<'),
    original.replace('edgedefault="directed"', 'edgedefault="undirected"'),
    original.replace('edgedefault="undirected"', 'edgedefault="directed"'),
  ]
  if (extension === 'graphml') {
    const manyIcons = graphml([
      {
        ...createPage(),
        shapes: Array.from({ length: 1120 }, (_, i) => makeShape('s' + i, 'system', { icon: 'cloud' })),
      },
    ]).replaceAll('>cloud<', '>rust<')
    assert.equal((await save(first, manyIcons)).status(), 422)
    for (const invalid of [
      ...incompatible,
      diagram('Other'),
      original.replace(/<graph id=.*<\/graph>/, '<graph/>'),
      original.replace('id="p2"', 'id="p1"'),
      original.replace('id="m"', 'id="n"'),
      original.replace(' target="m"', ''),
      original.replace(' target="m"', ' target="missing"'),
      original.replace(' target="m"', ' target="n"'),
      original.replace('key="node-label"', 'key="node-custom"'),
      original.replace('attr.name="label"', 'attr.name="custom"'),
      original.replace('>1200<', '>12001<'),
      original.replace('Original', 'x'.repeat(1025)),
      original.replace('<graph id=', '<graph custom="x" id='),
      original.replace('<node ', '<script '),
      original.replace('Original', '<![CDATA[Original]]>'),
    ]) {
      assert.equal((await save(first, invalid)).status(), 422)
      assert.equal(await read(), original)
    }
  }
  const edited = render('Approved')
  const response = await save(first, edited)
  assert.equal(response.status(), 200)
  const saved = await response.json()
  assert.equal(saved.id, id)
  assert.equal(saved.revision, digest(edited))
  assert.equal(saved.bytes, Buffer.byteLength(edited))
  assert.equal(await read(), edited)
  const current = await open()
  assert.equal(current.content, edited)
  const external = render('External')
  assert.equal(external.length, edited.length)
  assert.ok((await owner.client.put(dav, { headers: owner.headers, data: external })).ok())
  assert.equal((await save(current, original)).status(), 409)
  assert.equal(await read(), external)

  // An unconditional DAV PUT may legitimately commit after the editor. If it
  // succeeded first, the revision check must reject the stale editor write.
  const latest = await open()
  const competing = render('Sync app')
  const [viaDav, viaApp] = await Promise.all([
    owner.client.put(dav, { headers: owner.headers, data: competing }),
    save(latest, edited),
  ])
  assert.ok([200, 201, 204, 409, 423].includes(viaDav.status()), 'Unexpected DAV result ' + viaDav.status())
  assert.ok([200, 409, 423].includes(viaApp.status()), 'Unexpected editor result ' + viaApp.status())
  assert.equal(await read(), viaDav.ok() ? competing : viaApp.ok() ? edited : external)
  const retry = await save(await open(), render('Approved again'))
  assert.equal(retry.status(), 200)
  assert.equal(await read(), render('Approved again'))
  if (extension === 'graphml') {
    const catalog = graphml([
      {
        ...createPage(),
        shapes: [
          ...Array.from(symbols.keys(), (type, index) =>
            makeShape('s' + index, type, {
              icon: canHaveIcon(type) ? 'cloud' : '',
              detail: canHaveDetail(type) ? 'Details' : '',
            }),
          ),
          ...Array.from(glyphs.keys(), (icon, index) => makeShape('g' + index, 'system', { icon })),
        ],
      },
    ])
    assert.equal((await save(await open(), catalog)).status(), 200)
    assert.equal(await read(), catalog)
    for (const imported of [...incompatible, original.replace('key="node-label"', 'key="external"')]) {
      assert.notEqual(imported, original)
      assert.ok((await owner.client.put(dav, { headers: owner.headers, data: imported })).ok())
      assert.equal((await save(await open(), original)).status(), 409)
      assert.equal(await read(), imported)
    }
  }
  console.log(extension, 'shared save, same-length DAV update, competing writes, exact readback and retry')
}

try {
  await exercise('osboard', board)
  await exercise('drawio', diagram)
  await exercise('graphml', (label) =>
    graphml([
      {
        ...createPage(),
        shapes: [
          makeShape('n', 'process', { label }),
          makeShape('m', 'system', { label: '  ', detail: 'R&D', icon: 'cloud', x: 260 }),
        ],
        connectors: [makeConnector('e', 'n', 'm', { bendX: 230, bendY: 110 })],
      },
      createPage('p2', 'Blank'),
    ]),
  )
} finally {
  await Promise.all([owner.client.dispose(), editor.client.dispose()])
}
