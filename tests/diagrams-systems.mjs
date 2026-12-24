// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function systems({ mount, page, state, item, xml, execute, button, node, canvas, exportFile }) {
  await mount()
  await button('Cloud architecture').click()
  assert.equal((await item('apps')).icon, 'kubernetes')
  const baseline = await xml()
  assert.match(baseline, /<data key="node-icon">postgresql<\/data>/)
  await node('apps').click({ position: { x: 22, y: 15 } })
  const x = (await item('orders')).x
  await canvas.press('Shift+ArrowLeft')
  assert.equal((await item('orders')).x, x - 10)
  assert.equal((await item('db')).x, 937)
  await button('Select contents').click()
  assert.equal((await state()).selectionCount, 6)
  await button('Undo').click()
  assert.equal(await xml(), baseline)
  await canvas.press('Escape')
  await button('Duplicate page').click()
  assert.equal((await state()).pages.length, 2)
  await button('Auto layout').click()
  await button('Top to bottom').click()
  assert.ok((await state()).page.height > 740)
  assert.equal((await item('title')).x, 36)
  await button('Undo').click()
  assert.equal((await state()).page.height, 740)
  await button('Undo').click()
  assert.equal(await xml(), baseline)

  const svg = await exportFile('SVG · current page')
  assert.match(svg.bytes.toString(), /<metadata>Font Awesome Free/)
  const png = await exportFile('PNG · current page')
  assert.equal(png.bytes.subarray(37, 41).toString(), 'tEXt')
  assert.ok(png.bytes.includes('Font Awesome Free'))
  const dimensions = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    return [image.width, image.height]
  }, png.bytes.toString('base64'))
  assert.deepEqual(dimensions, [2400, 1480])
  const file = await exportFile('GraphML · all pages')
  assert.match(file.bytes.toString(), /<data key="node-icon">postgresql<\/data>/)
  for (const download of [file, svg]) {
    assert.deepEqual(
      await mount(download.bytes, download.filename),
      download === file ? ['ready'] : ['converted', 'ready'],
    )
    assert.ok((await xml()) === baseline, 'system nodes, labels and connectors roundtrip via ' + download.filename)
  }
  await mount()
  const search = page.getByRole('searchbox', { name: 'Find shapes and icons' })
  await search.fill('k8s')
  await button('Kubernetes').click()
  const a = (await state()).items[0]
  assert.equal(a.type, 'system')
  assert.equal(a.icon, 'kubernetes')
  await page.getByRole('textbox', { name: 'Subtitle' }).fill('API cluster')
  await page.getByRole('combobox', { name: 'Icon', exact: true }).selectOption('docker')
  assert.equal((await item(a.id)).detail, 'API cluster')
  assert.equal((await item(a.id)).icon, 'docker')
  await search.fill('postgres')
  await button('Standalone icon').click()
  await button('PostgreSQL').click()
  assert.equal((await state()).items[0].type, 'symbol')
  await canvas.press('Control+a')
  await button('Frame selection').click()
  assert.equal((await state()).items[0].type, 'zone')
  await button('Select contents').click()
  assert.equal((await state()).selectionCount, 2)
  const edited = await xml()
  assert.deepEqual(await mount(edited), ['ready'])
  assert.ok((await xml()) === edited)
  for (const name of ['flowchart', 'network', 'architecture', 'organization', 'swimlane', 'delivery']) {
    await mount()
    assert.equal((await execute('template', { name })).ok, true)
    const native = await xml()
    assert.deepEqual(await mount(native), ['ready'], name)
    assert.ok((await xml()) === native, name)
  }
}

export async function bendPoints({
  mount,
  page,
  item,
  xml,
  execute,
  button,
  node,
  drag,
  screenshot,
  exportFile,
  canvas,
}) {
  await mount()
  await button('Flowchart').click()
  const original = await xml()
  await node('link0').click()
  await drag(page.locator('[data-bend]'), 20, 100)
  const bent = await item('link0')
  assert.ok(bent.bendY > 340)
  assert.ok(bent.bendX > 294)
  await screenshot('bend')
  await page.getByRole('spinbutton', { name: 'Bend Y' }).fill('430')
  await canvas.focus()
  assert.equal((await item('link0')).bendY, 430)
  const withPoint = await xml()
  assert.match(withPoint, /<data key="edge-bendY">430<\/data>/)
  const graph = await exportFile('GraphML · all pages')
  assert.deepEqual(await mount(graph.bytes, graph.filename), ['ready'])
  assert.ok((await xml()) === withPoint)
  assert.deepEqual(await mount(withPoint), ['ready'])
  assert.equal((await item('link0')).bendY, 430)
  await execute('select', { ids: ['link0'] })
  await button('Restore automatic routing').click()
  assert.ok((await xml()) === original)
  await button('Add bend point').click()
  assert.equal((await item('link0')).bendX, 294)
}

export async function visibleDocument({ mount, page, execute, button, node, canvas }) {
  const view = () => page.evaluate(() => window.surface.visibleContext())
  await mount()
  await button('Cloud architecture').click()
  const full = await view()
  assert.equal(full.pending, false)
  assert.equal(full.items.length, full.shapeCount + full.connectorCount)
  await node('web').click()
  await button('Zoom to selection').click()
  const zoomed = await view()
  assert.ok(zoomed.items.some((item) => item.id === 'web'))
  assert.ok(!zoomed.items.some((item) => item.id === 'db'))
  assert.ok(!JSON.stringify(zoomed).includes('PostgreSQL'))
  assert.equal(zoomed.truncated, true)
  await page.getByRole('searchbox', { name: 'Find an object' }).fill('secret-search')
  assert.ok(!JSON.stringify(await view()).includes('secret-search'))
  await node('web').dblclick()
  const input = page.getByRole('textbox', { name: 'Edit text', exact: true })
  await input.fill('draft-in-progress')
  assert.equal((await view()).pending, true)
  assert.ok(!JSON.stringify(await view()).includes('draft-in-progress'))
  assert.equal((await execute('addPage', { name: 'Ignored' })).ok, false)
  await input.press('Escape')
  const property = page.getByRole('textbox', { name: 'Subtitle', exact: true })
  await property.fill('private-property')
  assert.equal((await view()).pending, true)
  assert.ok(!JSON.stringify(await view()).includes('private-property'))
  await canvas.focus()
  assert.equal((await view()).pending, false)
  assert.ok(JSON.stringify(await view()).includes('private-property'))
  await execute('select', { ids: ['db'] })
  assert.deepEqual((await view()).selection, [])
  const box = await node('web').boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  assert.equal((await view()).pending, true)
  await page.mouse.up()
  assert.equal((await view()).pending, false)
  await button('Fit page').click()
  for (let i = 0; i < 8; i++) {
    assert.equal((await execute('addPage', { name: 'Additional page ' + i + ' with a long name' })).ok, true)
  }
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
  const last = await view()
  assert.ok(last.pages.length > 0 && last.pages.length < 9)
  assert.ok(!last.pages.some((page) => page.id === 'p1'))
  assert.ok(!JSON.stringify(last).includes('PostgreSQL'))
  await page.evaluate(() => window.update({ active: false }))
  assert.deepEqual(await view(), { ready: false })
}

export async function fullLibrary(page) {
  await page.evaluate(() => document.fonts.ready)
  const list = page.locator('.od-system-grid button span')
  assert.ok((await list.count()) >= 91)
  const clipped = await list.evaluateAll((names) =>
    names
      .filter((name) => {
        const button = name.closest('button')
        return (
          name.clientWidth === 0 ||
          name.scrollWidth > name.clientWidth + 1 ||
          name.scrollHeight > name.clientHeight + 1 ||
          button.clientHeight < button.scrollHeight ||
          name.textContent !== button.title
        )
      })
      .map((name) => name.textContent),
  )
  assert.deepEqual(clipped, [])
}

export async function routedArchitecture({ mount, page, node, execute, item, xml, button, screenshot, exportFile }) {
  await mount()
  await button('Cloud architecture').click()
  await fullLibrary(page)
  assert.equal((await execute('updateConnector', { id: 'link5', label: 'Order events' })).ok, true)
  assert.deepEqual(await node('link5').locator('tspan').allTextContents(), ['Order', 'events'])
  await button('Undo').click()
  const added = await execute('addConnector', { from: 'web', to: 'catalog', label: 'Browse', stroke: '#0767cd' })
  assert.equal(added.ok, true)
  const path = () => node(added.id).locator('path').first().getAttribute('d')
  const detour = await path()
  assert.match(detour, /Q/)
  assert.equal((await item(added.id)).bendY, null)
  const source = await xml()
  assert.doesNotMatch(source, /<data key="edge-bendX"/)
  await execute('select', { ids: [] })
  await screenshot('architecture-routed')
  const vector = await exportFile('SVG · current page')
  assert.ok(vector.bytes.toString().includes('d="' + detour + '"'))
  assert.equal((await execute('updateShape', { id: 'auth', y: 280 })).ok, true)
  assert.doesNotMatch(await path(), /Q/)
  await button('Undo').click()
  assert.equal(await path(), detour)
  assert.deepEqual(await mount(source), ['ready'])
  assert.equal(await path(), detour)
  assert.equal((await execute('updateConnector', { id: added.id, bendX: 448, bendY: 235 })).ok, true)
  assert.notEqual(await path(), detour)
  await button('Undo').click()
  assert.equal(await path(), detour)
}
