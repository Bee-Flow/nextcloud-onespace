// SPDX-License-Identifier: AGPL-3.0-or-later
// Runs the actual Vue surface with an in-memory document host. No account, external
// assets or writable Nextcloud endpoints are involved.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { imports, graphs, externalFiles, visioExport } from './diagrams-interchange.mjs'
import { systems, bendPoints, visibleDocument, fullLibrary, routedArchitecture } from './diagrams-systems.mjs'
import { launch } from './launch.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const entry = root + 'src/diagrams-fixture.js'
const source = `
 import {createApp,h,shallowReactive,nextTick} from 'vue'
 import Diagrams from './diagrams/Diagrams.vue'
 let application
 window.mount=(base64,filename,readOnly)=>{
   application?.unmount()
   window.events=[]
   window.props=shallowReactive({
     active:true,filename,readOnly,source:base64==null?null:new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))]),
     onReady:()=>events.push('ready'),onConverted:()=>events.push('converted'),
     onError:(text)=>events.push('error:'+text),onDirty:value=>events.push('dirty:'+value),
   })
   application=createApp({render:()=>h(Diagrams,{...window.props,ref:api=>window.surface=api})})
   application.mount('#app')
 }
 window.update=async(change)=>{ Object.assign(window.props,change);await nextTick() }
`
const [bundle] = await build({
  root,
  configFile: false,
  plugins: [
    vue(),
    {
      name: 'diagram-fixture',
      resolveId: (id) => (id === entry ? id : null),
      load: (id) => (id === entry ? source : null),
    },
  ],
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, lib: { entry, name: 'DiagramFixture', formats: ['iife'] } },
})
const read = (path) => readFileSync(root + path, 'utf8')
const locale = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))
if (process.env.DIAGRAM_TRANSLATIONS)
  Object.assign(locale, JSON.parse(readFileSync(process.env.DIAGRAM_TRANSLATIONS, 'utf8')))
const css = bundle.output
  .filter((file) => file.type === 'asset' && file.fileName.endsWith('.css'))
  .map((file) => file.source)
  .join('\n')
const font = readFileSync(
  root + 'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
).toString('base64')
const browser = await launch()
const page = await browser.newPage({
  serviceWorkers: 'block',
  reducedMotion: 'reduce',
  viewport: { width: 1440, height: 850 },
  locale: 'en-GB',
})
page.setDefaultTimeout(5000)
const url = 'https://onespace.invalid/diagram/'
const errors = []
page.on('pageerror', (error) => {
  console.error(error.message)
  errors.push(error.message)
})
page.on('console', (message) => {
  if (message.type() === 'error') console.error(message.text())
})
await page.route('**/*', (route) => {
  // WebKit exposes same-origin blob: image decodes to the route handler.
  if (
    route
      .request()
      .url()
      .startsWith('blob:' + new URL(url).origin + '/')
  )
    return route.continue()
  if (route.request().url() === url && route.request().isNavigationRequest())
    return route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html>
  <html lang="en" data-locale="en_GB">
  <head data-requesttoken="test"><title>OneSpace</title><style>
  html,body,#app{height:100%;margin:0;--color-main-background:white;--color-main-text:#20252c}
  #app{display:flex;flex-direction:column}
  @media(prefers-color-scheme:dark){html,body,#app{--color-main-background:#181818;--color-main-text:#ededed;color-scheme:dark}}
  ${read('onespace/css/layout.css').replace('../fonts/source-sans-3-latin-wght-normal.woff2', 'data:font/woff2;base64,' + font)}
  ${css}
  </style></head>
  <body class="wp-modern"><main id="app"></main></body></html>`,
    })
  errors.push(route.request().url())
  return route.abort()
})
const button = (name) => page.getByRole('button', { name, exact: true })
const canvas = page.locator('.od-sheet')
const state = () => page.evaluate(() => window.surface.context())
const execute = (command, args = {}) =>
  page.evaluate(([name, params]) => window.surface.execute('diagram.' + name, params), [command, args])
const xml = () => page.evaluate(async () => await (await window.surface.serialize()).text())
const events = () => page.evaluate(() => window.events)
const screenshot = async (name) => {
  if (process.env.DIAGRAM_SHOTS) await page.screenshot({ path: process.env.DIAGRAM_SHOTS + '/' + name + '.png' })
}
async function mount(bytes = null, filename = 'Design.graphml', readOnly = false) {
  await page.evaluate(
    (args) => window.mount(...args),
    [bytes == null ? null : Buffer.from(bytes).toString('base64'), filename, readOnly],
  )
  await page.waitForFunction(() => window.events.some((event) => event === 'ready' || event.startsWith('error:')))
  return events()
}
const node = (id) => page.locator('.od-sheet [data-item="' + id + '"]')
const item = async (id) => (await state()).items.find((entry) => entry.id === id)
async function drag(locator, dx, dy) {
  const box = await locator.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 10 })
  await page.mouse.up()
}
async function exportFile(name) {
  await button('Export').click()
  const [file] = await Promise.all([page.waitForEvent('download'), button(name).click()])
  return { filename: file.suggestedFilename(), bytes: readFileSync(await file.path()) }
}
async function keyboardConnections() {
  const summary = page.locator('.od-summary')
  const before = await xml()
  await canvas.press(']')
  await canvas.press(']')
  assert.match(await summary.textContent(), /New request/)
  await canvas.press('c')
  await canvas.press('ArrowRight')
  assert.equal(await canvas.locator('[data-candidate]').getAttribute('data-candidate'), 'b')
  assert.match(await summary.textContent(), /Review details/)
  await canvas.press(']')
  assert.deepEqual((await state()).selection, ['a'])
  assert.match(await summary.textContent(), /Complete\?/)
  assert.equal(await xml(), before)
  await canvas.press('Enter')
  const result = await state()
  assert.equal(result.connectorCount, 7)
  assert.deepEqual([result.items[0].from, result.items[0].to], ['a', 'c'])
  assert.match(await summary.textContent(), /New request → Complete\?/)
  assert.equal(await canvas.locator('[data-candidate]').count(), 0)
  assert.equal(await page.locator('.od-edit-label').count(), 0)
  await canvas.press('Control+z')
  assert.equal(await xml(), before)
  await canvas.press('Escape')
  await canvas.press('c')
  assert.match(await summary.textContent(), /Select a source shape/)
  await canvas.press('ArrowLeft')
  await canvas.press('Enter')
  assert.deepEqual((await state()).selection, ['f'])
  assert.match(await summary.textContent(), /Select a target shape/)
  await canvas.press('ArrowUp')
  await canvas.press('Escape')
  assert.deepEqual((await state()).selection, ['f'])
  assert.equal(await button('Connect').getAttribute('aria-pressed'), 'false')
  assert.equal(await xml(), before)
  await canvas.press('Escape')
}
async function interactions() {
  await node('b').dblclick()
  const editor = page.getByRole('textbox', { name: 'Edit text', exact: true })
  const unsafe = 'A & B <script>alert("Hi")</script>\nOK'
  await editor.fill(unsafe)
  assert.equal(await page.locator('.od-summary').getAttribute('aria-live'), 'off')
  await editor.press('Enter')
  assert.equal(await page.locator('.od-summary').getAttribute('aria-live'), 'polite')
  assert.equal((await item('b')).label, unsafe)
  assert.ok((await xml()).includes('&lt;script&gt;'))
  await canvas.press('Control+z')
  assert.equal((await item('b')).label, 'Review details')
  await canvas.press('Control+Shift+z')
  assert.equal((await item('b')).label, unsafe)
  await page.evaluate(() => window.surface.saved())
  await drag(node('b'), 25, 38)
  const moved = await item('b')
  assert.ok(moved.y > 190)
  assert.equal(moved.y % 10, 0)
  await button('Undo').click()
  assert.equal((await events()).at(-1), 'dirty:false')
  await button('Redo').click()
  await drag(page.locator('[data-handle="se"]'), 40, 25)
  assert.ok((await item('b')).w > 248)
  await canvas.press('Shift+ArrowLeft')
  assert.equal((await item('b')).x, moved.x - 10)
  await node('e').click({ modifiers: ['Shift'] })
  assert.equal((await state()).selectionCount, 2)
  await button('Align left').click()
  assert.equal((await item('e')).x, (await item('b')).x)
  await canvas.press('Control+c')
  await canvas.press('Control+v')
  assert.equal((await state()).shapeCount, 9)
  assert.equal((await state()).connectorCount, 7)
  await canvas.press('Delete')
  assert.equal((await state()).shapeCount, 7)
  assert.equal((await state()).connectorCount, 6)
  await node('a').click()
  await button('Connect').click()
  await node('f').click()
  assert.equal((await state()).connectorCount, 7)
  await page.getByRole('combobox', { name: 'Route', exact: true }).selectOption('straight')
  assert.equal((await state()).items[0].route, 'straight')
  const arrows = page.getByRole('combobox', { name: 'Arrows', exact: true })
  for (const [value, symbol] of [
    ['both', '↔'],
    ['none', '—'],
    ['end', '→'],
  ]) {
    await arrows.selectOption(value)
    const description = 'New request ' + symbol + ' Completed'
    assert.ok((await page.locator('.od-summary').textContent()).includes(description))
    assert.equal(await page.locator('.od-objects .od-connector[aria-pressed="true"] span').textContent(), description)
  }
  await canvas.press('Delete')
  assert.equal((await state()).connectorCount, 6)
  await button('Add page').click()
  await button('Network').click()
  assert.equal((await state()).pages.length, 2)
  await button('Page 1').click()
  assert.equal((await state()).page.id, 'p1')
  const persisted = await xml()
  const xmlFile = await exportFile('GraphML · all pages')
  assert.equal(xmlFile.filename, 'Design.graphml')
  assert.equal(xmlFile.bytes.toString(), persisted)
  assert.equal(persisted.match(/<graph id=/g).length, 2)
  assert.deepEqual(await mount(persisted.replace('<graph id=', '<graph custom="keep" id=')), ['converted', 'ready'])
  assert.deepEqual(await mount(xmlFile.bytes, xmlFile.filename), ['ready'])
  assert.equal((await state()).pages.length, 2)
  assert.equal(await xml(), persisted)
  const svg = await exportFile('SVG · current page')
  assert.equal(svg.filename, 'Design.diagram.svg')
  assert.ok(svg.bytes.toString().startsWith('<svg'))
  assert.doesNotMatch(svg.bytes.toString(), /<(?:script|image|foreignObject)\b|(?:href|onload|onclick)=/)
  assert.match(svg.bytes.toString(), /content="&lt;mxfile/)
  const png = await exportFile('PNG · current page')
  assert.equal(png.filename, 'Design.png')
  assert.equal(png.bytes.subarray(1, 4).toString(), 'PNG')
  assert.equal(png.bytes.readUInt32BE(16), 2400)
  assert.deepEqual(await mount(svg.bytes, svg.filename), ['converted', 'ready'])
  assert.equal((await item('b')).label, unsafe)
  assert.equal((await state()).pages.length, 1)
  assert.deepEqual(await mount(persisted), ['ready'])
  assert.equal(await xml(), persisted)
  await page.evaluate(() => window.update({ readOnly: true }))
  assert.equal((await execute('addShape', { type: 'process' })).ok, false)
  assert.equal((await execute('read')).ok, true)
  await node('a').click()
  await canvas.press('Delete')
  assert.equal(await xml(), persisted)
  assert.equal(await button('Shapes').count(), 0)
  await page.evaluate(() => window.update({ active: false, readOnly: false }))
  assert.equal((await state()).ready, false)
  assert.equal((await execute('read')).ok, false)
  await page.evaluate(() => window.update({ active: true }))
}
async function audit() {
  const violations = await page.evaluate(async () => {
    const data = await window.axe.run(document.querySelector('.os-diagrams'), {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })
    return data.violations.map((rule) => [rule.id, rule.nodes.slice(0, 4).map((n) => n.target)])
  })
  assert.deepEqual(violations, [])
}
async function responsive() {
  await page.emulateMedia({ colorScheme: 'dark' })
  await mount()
  await page.setViewportSize({ width: 390, height: 780 })
  await button('Network').waitFor()
  await screenshot('mobile')
  await button('Network').click()
  await screenshot('mobile-network')
  const baseline = (await canvas.boundingBox()).width
  await canvas.evaluate((el) => {
    const touch = (type, touches) => {
      const event = new Event(type, { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'touches', { value: touches })
      el.dispatchEvent(event)
    }
    const pair = (gap) => [
      { clientX: 190 - gap, clientY: 390 },
      { clientX: 190 + gap, clientY: 390 },
    ]
    touch('touchstart', pair(50))
    touch('touchmove', pair(110))
    touch('touchend', [])
  })
  assert.ok((await canvas.boundingBox()).width > baseline * 2)
  await button('Fit page').click()
  await node('a').click()
  const originalCount = (await state()).shapeCount
  await button('Duplicate selection').click()
  assert.equal((await state()).shapeCount, originalCount + 1)
  await button('Delete selection').click()
  assert.equal((await state()).shapeCount, originalCount)
  await node('a').click()
  const corner = await canvas.locator('[data-handle="se"]').evaluate((group) => {
    const rect = group.lastElementChild.getBoundingClientRect()
    return group.contains(document.elementFromPoint(rect.x + rect.width / 2 + 11, rect.y + rect.height / 2 + 11))
  })
  assert.ok(corner, 'The touch target extends beyond the visible corner')
  await button('Connect').click()
  const step = page.locator('.od-summary')
  assert.match(await step.textContent(), /Select a target shape/)
  assert.ok((await step.boundingBox()).width > 160)
  assert.ok(await button('Zoom in').isVisible())
  assert.ok(await button('Zoom out').isVisible())
  await screenshot('mobile-connect')
  await button('Cancel').click()
  await button('Zoom to selection').click()
  assert.ok((await canvas.boundingBox()).width > baseline * 3)
  await screenshot('mobile-detail')
  await button('Fit page').click()
  await button('Library').click()
  await fullLibrary(page)
  await button('Shapes').click()
  await button('Process').click()
  assert.equal((await state()).shapeCount, 14)
  await button('Properties').click()
  await screenshot('mobile-properties')
  await button('Close properties').click()
  for (const width of [320, 340, 390, 430, 510, 610, 611, 620, 759, 760, 900, 901, 1109, 1110, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const overflow = await page.evaluate(() =>
      ['.os-diagrams', '.od-body', '.od-toolbar', '.od-tools', '.od-foot', '.od-pane', '.od-picker'].flatMap(
        (selector) =>
          [...document.querySelectorAll(selector)]
            .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
            .map((el) => [selector, el.clientWidth, el.scrollWidth]),
      ),
    )
    assert.deepEqual(overflow, [], String(width) + 'px')
    if ([320, 390, 610, 901].includes(width)) {
      for (const command of ['Auto layout', 'Export']) {
        await button(command).click()
        const bounds = await page.locator('.od-export-list').boundingBox()
        assert.ok(
          bounds.x >= 0 && bounds.x + bounds.width <= width && bounds.y + bounds.height <= 800,
          command + ' menu at ' + width,
        )
        const outside = await page.locator('.od-toolbar .od-button:visible').evaluateAll((nodes) =>
          nodes.some((node) => {
            const rect = node.getBoundingClientRect()
            return !node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
          }),
        )
        assert.equal(outside, false, command + ' toolbar at ' + width)
        await button(command).click()
      }
    }
  }
  await screenshot('dark-network')
  await audit()
  await page.emulateMedia({ colorScheme: 'light' })
}

try {
  await page.goto(url)
  await page.evaluate((messages) => {
    window.OC = { config: { modRewriteWorking: true } }
    window._oc_webroot = ''
    window._nc_initial_state = new Map([['#initial-state-onespace-i18n', { language: 'en', messages }]])
  }, locale)
  await page.addScriptTag({ content: bundle.output.find((file) => file.type === 'chunk').code })
  await page.addScriptTag({ content: read('node_modules/axe-core/axe.min.js') })
  assert.deepEqual(await mount(), ['ready'])
  await canvas.waitFor()
  await screenshot('blank')
  await button('Flowchart').click()
  assert.equal((await state()).shapeCount, 7)
  for (const [trigger, first] of [
    ['Auto layout', 'Left to right'],
    ['Export', 'GraphML · all pages'],
  ]) {
    await button(trigger).focus()
    await page.keyboard.press('Enter')
    assert.equal(await button(trigger).getAttribute('aria-expanded'), 'true')
    await page.keyboard.press('Tab')
    assert.equal(await button(first).evaluate((element) => element === document.activeElement), true)
    await page.keyboard.press('Escape')
    assert.equal(await button(trigger).getAttribute('aria-expanded'), 'false')
    assert.equal(await button(trigger).evaluate((element) => element === document.activeElement), true)
  }
  await screenshot('flowchart')
  await keyboardConnections()
  await page.locator('[data-item="b"]').click()
  await screenshot('selected')
  await audit()
  await interactions()
  const harness = { mount, page, state, item, xml, execute, button, node, canvas, drag, screenshot, exportFile }
  await imports(harness)
  await graphs(harness)
  await visioExport(harness)
  await systems(harness)
  await routedArchitecture(harness)
  await visibleDocument(harness)
  await bendPoints(harness)
  await responsive()
  await externalFiles(harness)
  assert.deepEqual(errors, [])
  console.log('Diagram UI passed')
} finally {
  await browser.close()
}
