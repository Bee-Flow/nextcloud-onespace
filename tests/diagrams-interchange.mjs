// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync, zipSync, strToU8, unzipSync, strFromU8 } from 'fflate'

function visioFixture(extra = {}) {
  const contents = {
    'visio/pages/pages.xml':
      '<Pages xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><Page Name="Checks"><PageSheet><Cell N="PageWidth" V="10"/><Cell N="PageHeight" V="8"/></PageSheet><Rel r:id="rId3"/></Page></Pages>',
    'visio/pages/_rels/pages.xml.rels': '<Relationships><Relationship Id="rId3" Target="page6.xml"/></Relationships>',
    'visio/masters/masters.xml': '<Masters><Master ID="9" NameU="Decision"/></Masters>',
    'visio/masters/master1.xml':
      '<MasterContents><Shapes><Shape ID="5"><Cell N="Width" V="2"/><Cell N="Height" V="1"/><Text>Check?</Text></Shape></Shapes></MasterContents>',
    'visio/pages/page6.xml': `<PageContents>
      <Shapes>
        <Shape ID="1" Master="9"><Cell N="PinX" V="2"/><Cell N="PinY" V="6"/></Shape>
        <Shape ID="2" NameU="Database"><Cell N="PinX" V="7"/><Cell N="PinY" V="4"/><Cell N="FillForegnd" V="#aaffcc"/><Text><cp IX="1"/>Insert &amp; verify</Text></Shape>
        <Shape ID="3"><Cell N="BeginX" V="3"/><Cell N="EndX" V="6"/><Cell N="EndArrow" V="4"/></Shape>
      </Shapes>
      <Connects><Connect FromSheet="3" FromCell="BeginX" ToSheet="1"/><Connect FromSheet="3" FromCell="EndX" ToSheet="2"/></Connects>
    </PageContents>`,
    'visio/media/image1.png': 'ignored',
    ...extra,
  }
  return zipSync(Object.fromEntries(Object.entries(contents).map(([name, value]) => [name, strToU8(value)])))
}
export async function imports({ mount, state, item, xml }) {
  assert.deepEqual(await mount(visioFixture(), 'workflow.vsdx'), ['converted', 'ready'])
  const visio = await state()
  assert.equal(visio.shapeCount, 2)
  assert.equal(visio.connectorCount, 1)
  assert.equal(visio.page.width, 960)
  assert.equal((await item('s1')).label, 'Check?')
  assert.equal((await item('s1')).w, 192)
  assert.equal((await item('s1')).type, 'decision')
  assert.equal((await item('s2')).fill, '#aaffcc')
  assert.equal((await item('s2')).label, 'Insert & verify')
  assert.equal((await item('c3')).from, 's1')
  assert.equal((await item('c3')).arrows, 'end')
  assert.deepEqual(await mount(await xml()), ['ready'])
  for (const extra of [
    {
      'visio/pages/_rels/pages.xml.rels':
        '<Relationships><Relationship Id="rId3" TargetMode="External" Target="https://danger.invalid/page.xml"/></Relationships>',
    },
    { 'visio/pages/page6.xml': '<!DOCTYPE example [<!ENTITY x "test">]><PageContents/>' },
    { 'visio/pages/pages.xml': '<Pages><Page/><Page/></Pages>' },
  ]) {
    const result = await mount(visioFixture(extra), 'invalid.vsdx')
    assert.match(result[0], /^error:/)
  }
  const graph = `<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>
    <mxCell id="group" style="group" vertex="1" parent="1"><mxGeometry x="30" y="40"/></mxCell>
    <UserObject id="check" label="A&lt;br&gt;B &amp;amp; C"><mxCell vertex="1" parent="group" style="rhombus;html=1;fillColor=url(https://danger.invalid/);"><mxGeometry x="5" y="8" width="160" height="90"/></mxCell></UserObject>
    <mxCell id="text" value="End" style="rounded=1;" vertex="1"><mxGeometry x="450" y="210" width="120" height="60"/></mxCell>
    <mxCell id="edge" edge="1" source="check" target="text" style="edgeStyle=orthogonalEdgeStyle;endArrow=block;"/>
    <mxCell id="hidden" vertex="1" visible="0" value="Hidden"/>
  </root></mxGraphModel>`
  // The label offset must not move an edge's waypoint, even in a nested group.
  const nested = graph.replace(
    '<mxCell id="edge" edge="1" source="check" target="text" style="edgeStyle=orthogonalEdgeStyle;endArrow=block;"/>',
    `<mxCell id="sub" parent="group" vertex="1" style="group"><mxGeometry x="15" y="12"/></mxCell>
    <mxCell id="edge" parent="sub" edge="1" source="check" target="text" style="edgeStyle=orthogonalEdgeStyle;">
      <mxGeometry relative="1" x="0.8" y="27"><Array as="points"><mxPoint x="150" y="-62"/></Array></mxGeometry>
    </mxCell>`,
  )
  assert.deepEqual(await mount(nested, 'grouped.drawio'), ['converted', 'ready'])
  for (let pass = 0; pass < 2; pass++) {
    const link = await item('edge')
    assert.deepEqual([link.bendX, link.bendY], [195, 0])
    assert.equal((await item('check')).y, 58)
    if (!pass) assert.deepEqual(await mount(await xml()), ['ready'])
  }
  // Child labels carry offsets along the edge, including negative values.
  // Preserve the original value first and merge visible captions in file order.
  const labeled = nested
    .replace(
      '<mxCell id="edge" parent="sub"',
      `<mxCell id="protocol" parent="edge" vertex="1" value="TLS &amp;amp; HTTPS" style="edgeLabel;html=1;">
      <mxGeometry relative="1" x="-0.4" y="-180"/>
    </mxCell>
    <mxCell id="edge" value="Gateway" parent="sub"`,
    )
    .replace(
      '</root>',
      `<mxCell id="port" parent="edge" vertex="1" value="443" style="edgeLabel;">
      <mxGeometry relative="1" x="0.5" y="46"/>
    </mxCell>
    <mxCell id="unused" parent="edge" vertex="1" value="Hidden" style="edgeLabel;" visible="0"/>
  </root>`,
    )
  for (const [source, expected] of [
    [labeled, 'Gateway\nTLS & HTTPS\n443'],
    [labeled.replace('value="Gateway"', ''), 'TLS & HTTPS\n443'],
  ]) {
    assert.deepEqual(await mount(source, 'labels.drawio'), ['converted', 'ready'])
    for (let pass = 0; pass < 2; pass++) {
      const { shapeCount, connectorCount } = await state()
      assert.deepEqual([shapeCount, connectorCount], [2, 1])
      const link = await item('edge')
      assert.equal(link.label, expected)
      assert.deepEqual([link.bendX, link.bendY], [195, 0])
      assert.equal((await item('check')).y, 58)
      if (!pass) assert.deepEqual(await mount(await xml()), ['ready'])
    }
  }
  const reused = graph.replaceAll('check', 'item1')
  assert.deepEqual(await mount(reused, 'reused.drawio'), ['converted', 'ready'])
  const rewritten = await xml()
  assert.deepEqual(await mount(rewritten), ['ready'])
  assert.equal((await item('item1')).type, 'decision')
  const compressed = Buffer.from(deflateSync(strToU8(encodeURIComponent(graph)))).toString('base64')
  for (const file of [graph, '<mxfile><diagram>' + compressed + '</diagram></mxfile>']) {
    assert.deepEqual(await mount(file, 'upload.xml'), ['converted', 'ready'])
    const state1 = await state()
    assert.equal(state1.shapeCount, 2)
    assert.equal(state1.connectorCount, 1)
    assert.equal((await item('check')).x, 35)
    assert.equal((await item('check')).label, 'A\nB & C')
    assert.doesNotMatch(await xml(), /danger.invalid|Hidden/)
  }
  for (const file of [
    '<svg onload="throw 1"/>',
    '<mxfile>',
    '<!DOCTYPE x [<!ENTITY x "z">]>' + graph,
    '<mxGraphModel><root><mxCell id="x" parent="x"/></root></mxGraphModel>',
  ]) {
    const result = await mount(file, 'invalid.xml')
    assert.ok(result[0].startsWith('error:'))
    assert.equal((await state()).ready, false)
  }
}
export async function graphs({ mount, item, xml, exportFile }) {
  const namespace = 'http://graphml.graphdrawing.org/xmlns'
  const sample = `<graphml xmlns="${namespace}" xmlns:y="http://www.yworks.com/xml/graphml">
    <key id="title" for="node" attr.name="label" attr.type="string"/>
    <key id="node" for="node" yfiles.type="nodegraphics"/>
    <key id="edge-color" for="edge" attr.name="stroke" attr.type="string"><default>#112233</default></key>
    <graph id="Main" edgedefault="undirected">
      <node id="a"><data key="node"><y:ShapeNode>
      <y:Geometry x="62" y="46" width="160" height="90"/>
      <y:Fill color="#bada55"/><y:NodeLabel>Approval?</y:NodeLabel><y:Shape type="diamond"/>
      </y:ShapeNode></data></node>
      <node id="b"><data key="title">Review</data></node>
      <edge id="ab" source="a" target="b"/>
    </graph>
  </graphml>`
  assert.deepEqual(await mount(sample, 'external.graphml'), ['converted', 'ready'])
  assert.equal((await item('a')).type, 'decision')
  assert.equal((await item('a')).x, 62)
  assert.equal((await item('a')).label, 'Approval?')
  assert.equal((await item('b')).label, 'Review')
  assert.equal((await item('ab')).arrows, 'none')
  assert.equal((await item('ab')).stroke, '#112233')
  const persisted = await xml()
  const file = await exportFile('GraphML · all pages')
  assert.equal(file.filename, 'external.graphml')
  assert.match(file.bytes.toString(), /edgedefault="undirected"/)
  assert.deepEqual(await mount(file.bytes, file.filename), ['ready'])
  assert.equal(await xml(), persisted)
  assert.deepEqual(await mount('\uFEFF' + persisted, file.filename), ['converted', 'ready'])
  const graph = '<graph id="x" edgedefault="directed"><node id="a"/></graph>'
  const mixed = graph.replace(' id="x"', '') + graph.replace('id="x"', 'id="p1"')
  assert.deepEqual(await mount(`<graphml xmlns="${namespace}">${mixed}</graphml>`, file.filename), [
    'converted',
    'ready',
  ])
  const normalized = await xml()
  assert.match(normalized, /<graph id="p1"/)
  assert.deepEqual(await mount(normalized), ['ready'])
  for (const body of [
    graph + graph,
    graph.replace('id="x"', 'id="é"').repeat(2),
    '<graph edgedefault="directed"><node id="n">' + graph + '</node></graph>',
    graph.replace('</graph>', '<hyperedge id="h"/></graph>'),
    graph.replace('</graph>', '<edge source="a" target="a"/></graph>'),
    graph.replace('<node id="a"/>', '<node id="a"><port name="entry"/></node>'),
  ]) {
    const result = await mount('<graphml xmlns="' + namespace + '">' + body + '</graphml>', 'external.graphml')
    assert.match(result[0], /^error:.*GraphML/)
  }
}

export async function externalFiles({ mount, state, screenshot, xml }) {
  for (const path of process.argv.slice(2)) {
    assert.deepEqual(await mount(readFileSync(path), 'import.vsdx'), ['converted', 'ready'])
    const doc = await state()
    assert.ok(doc.shapeCount > 0)
    console.log(path, doc.pages.length, doc.shapeCount, doc.connectorCount)
    await screenshot('import-' + path.split('/').at(-1))
    assert.deepEqual(await mount(await xml()), ['ready'])
  }
}

function checkPage(original, restored) {
  assert.equal(restored.page.width, original.page.width)
  assert.equal(restored.page.height, original.page.height)
  assert.equal(restored.page.name, original.page.name)
  const shapes = original.items.filter((item) => item.type)
  const links = original.items.filter((item) => !item.type)
  const ids = new Map(shapes.map((item, i) => [item.id, 's' + (i + 1)]))
  assert.equal(restored.items.length, original.items.length)
  for (const item of shapes) {
    const id = ids.get(item.id)
    assert.deepEqual(
      restored.items.find((row) => row.id === id),
      { ...item, id },
    )
  }
  for (const [i, link] of links.entries()) {
    const id = 'c' + (shapes.length + i + 1)
    assert.deepEqual(
      restored.items.find((row) => row.id === id),
      { ...link, id, from: ids.get(link.from), to: ids.get(link.to) },
    )
  }
}
export async function visioExport({ mount, execute, state, exportFile, xml }) {
  await mount()
  const originals = []
  for (const name of ['architecture', 'flowchart', 'network', 'delivery', 'swimlane', 'organization']) {
    if (originals.length) assert.equal((await execute('addPage', { name })).ok, true)
    assert.equal((await execute('template', { name })).ok, true)
    originals.push(await state())
  }
  await execute('addPage', { name: 'R&D <test>' })
  const first = await execute('addShape', { type: 'symbol', icon: 'github', x: 60, y: 70, label: 'A & B <test> 🐝' })
  const last = await execute('addShape', {
    type: 'system',
    icon: 'docker',
    x: 610,
    y: 370,
    label: '',
    detail: 'Stage 2',
  })
  await execute('addConnector', {
    from: first.id,
    to: last.id,
    label: 'Trigger',
    route: 'straight',
    bendX: 410,
    bendY: 98,
  })
  await execute('select', { ids: [] })
  originals.push(await state())
  const baseline = await xml()
  const file = await exportFile('Visio (.vsdx) · all pages')
  assert.equal(file.filename, 'Design.vsdx')
  if (process.env.DIAGRAM_SHOTS) writeFileSync(process.env.DIAGRAM_SHOTS + '/Exported.vsdx', file.bytes)
  assert.ok((await xml()) === baseline, 'the export must not mutate the source')
  const archive = unzipSync(file.bytes)
  assert.match(strFromU8(archive['[Content_Types].xml']), /application\/vnd.ms-visio.drawing.main\+xml/)
  const contents = strFromU8(archive['visio/pages/page1.xml'])
  assert.match(contents, /<Connect FromSheet=/)
  assert.match(contents, /PAR\(PNT\(Sheet\./)
  assert.match(contents, /<ForeignData ForeignType="Bitmap" CompressionType="PNG"/)
  const media = Object.entries(archive).filter(([name]) => name.endsWith('.png'))
  assert.ok(media.length >= 20)
  assert.ok(media.some(([, bytes]) => Buffer.from(bytes).includes('Font Awesome Free')))
  assert.ok(media.every(([, bytes]) => Buffer.from(bytes).readUInt32BE(16) === 144))
  assert.deepEqual(await mount(file.bytes, file.filename), ['converted', 'ready'])
  const restored = await state()
  assert.equal(restored.pages.length, originals.length)
  for (const [i, page] of restored.pages.entries()) {
    await execute('openPage', { id: page.id })
    checkPage(originals[i], await state())
  }
  assert.deepEqual(await mount(await xml()), ['ready'])
}
