// SPDX-License-Identifier: AGPL-3.0-or-later
// Compile just the real editor and run it on synthetic rasters without an account or web server.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { engine, launch } from './launch.mjs'
import { inspectPhoto } from '../src/photoeditor/decode.js'
import { checkOrientation, checkRedaction } from './photo-integrity.mjs'
import { checkRetouch } from './photo-retouch.mjs'
import { checkPhotoTools } from './photo-tools.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (path) => readFileSync(root + path, 'utf8')
const fixture = root + 'src/photo-fixture.js'
const [bundle] = await build({
  root,
  configFile: false,
  plugins: [
    vue(),
    {
      name: 'photo-fixture',
      resolveId(id) {
        if (id === fixture) return id
      },
      load(id) {
        if (id === fixture)
          return `
      import {createApp,h,ref,shallowRef} from 'vue'
      import PhotoEditor from './photoeditor/PhotoEditor.vue'
      const photo=ref(null)
      const source=shallowRef(null)
      const active=ref(true)
      const readOnly=ref(false)
      const events=[]
      window.fixture={photo,source,active,readOnly,events}
      createApp({render:()=>h(PhotoEditor,{
        ref:photo,active:active.value,source:source.value,filename:'Lake.png',readOnly:readOnly.value,
        onDirty:dirty=>events.push({dirty}),onReady:()=>events.push({ready:true}),onError:error=>events.push({error}),
      })}).mount('#wrapper')
    `
      },
    },
  ],
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, lib: { entry: fixture, name: 'OneSpacePhoto', formats: ['iife'] } },
})
const font = readFileSync(
  root + 'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
).toString('base64')
const base = read('onespace/css/layout.css').replace(
  '../fonts/source-sans-3-latin-wght-normal.woff2',
  'data:font/woff2;base64,' + font,
)
const styles = bundle.output.find((file) => file.type === 'asset' && file.fileName.endsWith('.css')).source
const english = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))
const errors = []
const browser = await launch()
try {
  const page = await browser.newPage({
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    locale: 'en-GB',
    viewport: { width: 1250, height: 755 },
  })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (error) => {
    errors.push(error.message)
    console.error(error.message)
  })
  await page.route('**/*', (route) => {
    errors.push('Unexpected request: ' + route.request().url())
    return route.abort()
  })
  const url = 'https://onespace.invalid/apps/onespace/'
  await page.route(url, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><html lang="en" data-locale="en_GB">
    <head data-requesttoken="test"><title>OneSpace Photo</title><style>
    html,body{height:100%;margin:0;--color-main-background:white;--color-main-text:#20252c}
    @media(prefers-color-scheme:dark){html,body{--color-main-background:#181818;--color-main-text:#ededed;color-scheme:dark}}
    #wrapper{height:100%;display:flex;flex-direction:column}
    ${base}
    ${styles}
    </style></head>
    <body class="wp-modern"><main id="wrapper"></main></body></html>`,
    }),
  )
  await page.goto(url)
  await page.evaluate((messages) => {
    window._nc_initial_state = new Map([['#initial-state-onespace-i18n', { language: 'en', messages }]])
  }, english)
  await page.addScriptTag({ content: bundle.output[0].code })
  await page.locator('.pe-viewport canvas').waitFor()
  const button = (name, base = page) => base.getByRole('button', { name, exact: true })
  const tool = (name) => button(name, page.locator('.pe-tools')).click()
  const context = () => page.evaluate(() => window.fixture.photo.value.context())
  const command = (name, args) =>
    page.evaluate(([name, args]) => window.fixture.photo.value.execute(name, args), [name, args])
  async function source(type = 'image/png', secret = '#ff00ff', exif = 0) {
    await page.evaluate(
      async ({ type, secret, exif }) => {
        const canvas = document.createElement('canvas')
        canvas.width = 180
        canvas.height = 120
        const ctx = canvas.getContext('2d')
        for (const [x, y, color] of [
          [0, 0, '#ff0000'],
          [90, 0, '#00ff00'],
          [0, 60, '#0000ff'],
        ]) {
          ctx.fillStyle = color
          ctx.fillRect(x, y, 90, 60)
        }
        ctx.fillStyle = secret
        ctx.fillRect(25, 15, 20, 10)
        let file = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.95))
        if (exif) {
          // JPEG APP1 with a little-endian EXIF orientation tag.
          const header = Uint8Array.of(0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0)
          const tiff = Uint8Array.of(73, 73, 42, 0, 8, 0, 0, 0, 1, 0)
          const orientation = Uint8Array.of(18, 1, 3, 0, 1, 0, 0, 0, exif, 0, 0, 0, 0, 0, 0, 0)
          file = new Blob([file.slice(0, 2), header, tiff, orientation, file.slice(2)], { type })
        }
        window.fixture.events.length = 0
        window.fixture.source.value = file
      },
      { type, secret, exif },
    )
    await page.waitForFunction(() => window.fixture.events.some((event) => event.ready || event.error))
    assert.deepEqual(await page.evaluate(() => window.fixture.events.filter((event) => event.error)), [])
  }
  async function download(format, percentage) {
    await button('Export').click()
    await button(format, page.locator('.pe-panel')).click()
    await button(percentage, page.locator('.pe-panel')).click()
    // Firefox's headless download manager can wait for an external WebP
    // file handler. Inspect the browser-generated WebP directly in that case.
    if (engine === 'firefox' && format === 'WebP') {
      await page.evaluate(() => {
        const original = HTMLAnchorElement.prototype.click
        HTMLAnchorElement.prototype.click = async function () {
          HTMLAnchorElement.prototype.click = original
          const data = await (await fetch(this.href)).arrayBuffer()
          window.fixture.download = { name: this.download, bytes: [...new Uint8Array(data)] }
        }
      })
      await button('Download file').click()
      await page.waitForFunction(() => window.fixture.download)
      const { name, bytes } = await page.evaluate(() => window.fixture.download)
      return { name, ...inspectPhoto(Uint8Array.from(bytes).buffer) }
    }
    const [download] = await Promise.all([page.waitForEvent('download'), button('Download file').click()])
    const data = readFileSync(await download.path())
    return { name: download.suggestedFilename(), data, ...inspectPhoto(Uint8Array.from(data).buffer) }
  }
  async function pixels(points) {
    return page.evaluate(async (points) => {
      const blob = await window.fixture.photo.value.serialize()
      const image = await createImageBitmap(blob)
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      image.close()
      return {
        width: canvas.width,
        height: canvas.height,
        type: blob.type,
        pixels: points.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]),
      }
    }, points)
  }
  const audit = async () => {
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document.querySelector('.pe-editor'))
      return result.violations
        .filter((issue) => ['serious', 'critical'].includes(issue.impact))
        .map((issue) => [issue.id, issue.nodes.map((node) => node.target)])
    })
    assert.deepEqual(violations, [])
  }
  await page.addScriptTag({ content: read('node_modules/axe-core/axe.min.js') })
  await audit()
  assert.equal((await context()).width, 1800)
  await checkPhotoTools({ page, button })
  await page.setViewportSize({ width: 320, height: 420 })
  const auto = button('Auto light')
  const original = (await context()).adjustments
  await auto.press('Enter')
  const suggested = (await context()).adjustments
  assert.notDeepEqual(suggested, original)
  await auto.press('Enter')
  await page.keyboard.press('Control+z')
  assert.deepEqual((await context()).adjustments, original, 'Auto light is idempotent and uses one undo step')
  await page.keyboard.press('Control+Shift+z')
  assert.deepEqual((await context()).adjustments, suggested)
  const number = page.getByRole('spinbutton', { name: 'Exposure value' })
  await number.fill('19')
  await number.press('Enter')
  assert.equal((await context()).adjustments.exposure, 19)
  await button('Reset Exposure').press('Enter')
  assert.deepEqual((await context()).adjustments, { ...suggested, exposure: 0 })
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Exposure')
  await page.keyboard.press('Control+z')
  assert.equal((await context()).adjustments.exposure, 19)
  await page.evaluate(() => {
    window.addEventListener('keydown', (event) => {
      if (!event.ctrlKey || event.key !== 's') return
      event.preventDefault()
      window.fixture.atSave = window.fixture.photo.value.context().adjustments.exposure
    })
  })
  await number.fill('14')
  await number.press('Control+s')
  assert.equal(await page.evaluate(() => window.fixture.atSave), 14)
  await audit()
  await command('photo.reset')
  await tool('Text')
  await page.getByRole('textbox').fill('Narrow view')
  await button('Export').click()
  for (const [width, height] of [
    [320, 405],
    [390, 235],
    [577, 219],
    [844, 265],
  ]) {
    await page.setViewportSize({ width, height })
    const submit = button('Add text')
    await submit.scrollIntoViewIfNeeded()
    const bounds = await submit.boundingBox()
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= height + 1, 'Apply is reachable in a short view')
    assert.ok(
      await page
        .locator('.pe-panel')
        .evaluate((panel) => panel.clientHeight >= 55 && panel.scrollWidth <= panel.clientWidth + 1),
    )
  }
  await button('Add text').click()
  assert.equal((await context()).textCount, 1)
  await command('photo.reset')
  await page.setViewportSize({ width: 1250, height: 755 })
  await tool('Filters')
  await button('Vivid').click()
  assert.equal((await context()).filter, 'vivid')
  await tool('Crop')
  await button('16:9').click()
  await assert.rejects(command('photo.reset'), /Apply or cancel/)
  await assert.rejects(pixels([]), /Apply or cancel/)
  await button('Crop', page.locator('.pe-apply')).click()
  assert.equal((await context()).height, 1013)
  await button('Undo').click()
  assert.equal((await context()).height, 1200)
  await button('Redo').click()
  assert.equal((await context()).height, 1013)
  await button('Undo').click()
  await tool('Adjust')
  await page.setViewportSize({ width: 390, height: 666 })
  assert.ok(await page.locator('.pe-inspector').evaluate((el) => el.clientWidth > 380 && el.clientHeight > 220))
  assert.ok(await page.locator('.pe-top').evaluate((el) => el.clientHeight < 60))
  await audit()
  await page.emulateMedia({ colorScheme: 'dark' })
  await tool('Redact')
  const box = await page.locator('.pe-paper').boundingBox()
  await page.mouse.move(box.x + 50, box.y + 55)
  await page.mouse.down()
  await page.mouse.move(box.x + 170, box.y + 100, { steps: 5 })
  await page.mouse.up()
  assert.equal((await context()).pending, true)
  await button('Redact', page.locator('.pe-apply')).click()
  assert.equal((await context()).redactionCount, 1)
  await page.setViewportSize({ width: 1250, height: 755 })
  await tool('Adjust')
  await page.emulateMedia({ colorScheme: 'light' })
  await command('photo.reset')
  await page.getByRole('slider', { name: 'Exposure', exact: true }).press('ArrowRight')
  assert.equal((await context()).adjustments.exposure, 1)
  await button('Compare').click()
  await page.getByText('Before color adjustments').waitFor()
  const divider = page.getByRole('slider', { name: 'Comparison divider' })
  await audit()
  await divider.press('ArrowRight')
  assert.equal(await divider.getAttribute('aria-valuenow'), '51')
  const zoomLevel = page.locator('.pe-zoom button').nth(1)
  const initialZoom = await zoomLevel.textContent()
  await button('Before color adjustments').focus()
  await page.keyboard.press('+')
  assert.equal(await zoomLevel.textContent(), initialZoom, 'comparison buttons must not trigger viewport shortcuts')
  await page.locator('.pe-viewport').press('+')
  assert.notEqual(
    await zoomLevel.textContent(),
    initialZoom,
    'viewport shortcuts still work when the viewport has focus',
  )
  await button('Fit to view').click()
  await button('Before color adjustments').click()
  assert.equal(await divider.getAttribute('aria-valuenow'), '100')
  await divider.press('Enter')
  const track = await page.locator('.pe-comparison').boundingBox()
  await page.mouse.move(track.x + track.width / 2, track.y + track.height / 2)
  await page.mouse.down()
  await page.mouse.move(track.x + track.width * 0.3, track.y + track.height / 2, { steps: 4 })
  await page.mouse.up()
  assert.equal(await divider.getAttribute('aria-valuenow'), '30')
  await divider.press('Escape')
  assert.ok(await page.locator('.pe-viewport').evaluate((viewport) => document.activeElement === viewport))
  await page.locator('.pe-viewport').press('b')
  await divider.waitFor()
  await button('Compare').click()
  await button('Zoom in').click()
  assert.equal(await button('Fit to view').getAttribute('aria-pressed'), 'false')
  await button('Fit to view').click()
  await tool('Text')
  await page.getByRole('textbox').fill('Synthetic caption')
  await button('Add text').click()
  assert.equal((await context()).textCount, 1)
  assert.ok(!JSON.stringify(await context()).includes('Synthetic caption'))
  await page.evaluate(() => window.fixture.photo.value.saved())
  assert.equal(await page.evaluate(() => window.fixture.events.at(-1).dirty), false)
  await command('photo.undo')
  assert.equal(await page.evaluate(() => window.fixture.events.at(-1).dirty), true)
  await command('photo.redo')
  assert.equal(await page.evaluate(() => window.fixture.events.at(-1).dirty), false)
  await page.evaluate(() => (window.fixture.readOnly.value = true))
  await assert.rejects(command('photo.reset'), /cannot edit/)
  await assert.rejects(pixels([]), /cannot edit/)
  await page.evaluate(() => {
    window.fixture.readOnly.value = false
    window.fixture.active.value = false
  })
  await assert.rejects(command('photo.reset'), /cannot edit/)
  await page.evaluate(() => (window.fixture.active.value = true))

  await checkRetouch({ page, context, source, pixels, button, tool, command, audit })
  await checkOrientation({ page, context, source, pixels })
  await checkRedaction({ page, context, source, pixels, button, tool, command, audit, download })
  const supportsWebp = await page.evaluate(() =>
    document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'),
  )
  if (supportsWebp) {
    await source('image/webp')
    const webp = await download('WebP', '100%')
    assert.equal(webp.type, 'image/webp')
    assert.equal(webp.width, 180)
    assert.equal(webp.name, 'Lake.webp')
  }
  const redact = () => command('photo.redact', { x: 25, y: 15, width: 20, height: 10 })
  async function maskedLight(color) {
    await source('image/png', color)
    await redact()
    await command('photo.crop', { x: 25, y: 15, width: 40, height: 10 })
    await command('photo.rotate', { degrees: 90 })
    await command('photo.flip', { axis: 'horizontal' })
    await auto.click()
    return (await context()).adjustments
  }
  assert.deepEqual(
    await maskedLight('#ffffff'),
    await maskedLight('#000000'),
    'A redacted region cannot affect Auto light',
  )
  await command('photo.redact', { x: 0, y: 0, width: 10, height: 40 })
  const covered = await context()
  await auto.click()
  await page.getByText('No suitable pixels for automatic adjustment.').waitFor()
  assert.deepEqual(await context(), covered, 'A fully masked image has no pixels to sample')
  await source()
  await page.locator('.pe-zoom button').nth(1).click()
  const previewPixel = () =>
    page.locator('.pe-paper canvas').evaluate(async (canvas) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return [...canvas.getContext('2d').getImageData(10, 10, 1, 1).data]
    })
  await command('photo.adjust', { exposure: -50 })
  assert.deepEqual(await previewPixel(), (await pixels([[10, 10]])).pixels[0])
  await command('photo.adjust', { exposure: -100 })
  assert.deepEqual(await previewPixel(), [64, 0, 0, 255])
  await command('photo.flip', { axis: 'horizontal' })
  assert.deepEqual(await previewPixel(), [0, 64, 0, 255])
  await command('photo.reset')
  await redact()
  const a = await download('PNG', '50%')
  assert.equal(a.width, 90)
  assert.equal(a.height, 60)
  await source('image/png', '#0f0')
  await redact()
  const b = await download('PNG', '50%')
  assert.deepEqual(a.data, b.data, 'Covered pixels must not influence the downsampled download')
  await command('photo.crop', { x: 10, y: 5, width: 130, height: 100 })
  await command('photo.rotate', { degrees: 90 })
  await command('photo.flip', { axis: 'horizontal' })
  const result = await pixels([
    [14, 20],
    [9, 20],
    [20, 20],
    [15, 90],
    [75, 10],
    [75, 90],
  ])
  assert.deepEqual(result, {
    width: 100,
    height: 130,
    type: 'image/png',
    pixels: [
      [0, 0, 0, 255],
      [255, 0, 0, 255],
      [255, 0, 0, 255],
      [0, 255, 0, 255],
      [0, 0, 255, 255],
      [0, 0, 0, 0],
    ],
  })
  await tool('Adjust')
  await command('photo.filter', { name: 'mono' })
  const mono = await pixels([
    [14, 20],
    [15, 90],
  ])
  assert.deepEqual(mono.pixels[0], [0, 0, 0, 255])
  assert.equal(mono.pixels[1][0], mono.pixels[1][1])
  const jpg = await download('JPEG', '50%')
  assert.equal(jpg.type, 'image/jpeg')
  assert.equal(jpg.width, 50)
  assert.equal(jpg.height, 65)
  assert.equal(jpg.name, 'Lake.jpg')
  await page.evaluate(() => {
    window.fixture.source.value = new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: 'image/png' })
  })
  await page.getByText('Choose a valid JPEG, PNG or WebP image.').waitFor()
  assert.equal((await context()).ready, false)
  assert.deepEqual(errors, [])
  console.log('Photo editor passed in ' + engine)
} finally {
  await browser.close()
}
