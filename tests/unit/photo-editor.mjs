// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { photoHistory, maxLayers } from '../../src/photoeditor/model.js'
import { inspectPhoto, decodePhoto, maxBytes } from '../../src/photoeditor/decode.js'
import { centeredBox, drawBox, moveBox, resizeBox, compose, maskPixels } from '../../src/photoeditor/geometry.js'
import { colorPass } from '../../src/photoeditor/render.js'
import { automaticLight } from '../../src/photoeditor/auto-light.js'
import { viewport } from '../../src/photoeditor/useViewport.js'

const dimensions = { width: 400, height: 300 }
const redaction = { x: 22, y: 40, width: 30, height: 10 }

test('Auto light follows the photograph, ignores transparent pixels and preserves color settings in one undo step', () => {
  const ramp = (start, end, alpha = 255) =>
    Array.from({ length: end - start + 1 }, (_, step) => [start + step, start + step, start + step, alpha]).flat()
  const dark = ramp(20, 75)
  const lift = automaticLight(dark)
  const lower = automaticLight(ramp(209, 246))
  assert.ok(lift.exposure > 0 && lift.exposure < 50)
  assert.ok(lower.exposure < 0 && lower.exposure > -50)
  assert.deepEqual(automaticLight([...dark, ...ramp(20, 250, 0)]), lift)
  assert.equal(automaticLight(ramp(0, 255, 0)), null)
  assert.equal(automaticLight(ramp(255, 255)), null)
  assert.equal(automaticLight(ramp(0, 0)), null)
  assert.ok(automaticLight(ramp(0, 255)).highlights < 0)
  const history = photoHistory(dimensions)
  history.commit('photo.filter', { name: 'vivid' })
  history.commit('photo.adjust', { exposure: -14, warmth: 7, saturation: 11 })
  const before = history.current
  assert.ok(history.commit('photo.adjust', lift))
  assert.equal(history.commit('photo.adjust', lift), false)
  assert.deepEqual(history.current.adjustments, { ...before.adjustments, ...lift })
  assert.equal(history.current.filter, 'vivid')
  history.commit('photo.undo')
  assert.equal(history.current, before)
})

test('Moving and resizing selections keeps pixel coordinates in bounds, including portrait and 1 px photos', () => {
  for (const size of [dimensions, { width: 3, height: 8192 }, { width: 1, height: 1 }]) {
    for (const ratio of [0, 1, 16 / 9, 3 / 4, 300 / 400]) {
      function check(box) {
        assert.ok(Object.values(box).every(Number.isInteger))
        assert.ok(box.width > 0 && box.height > 0)
        assert.ok(box.x >= 0 && box.y >= 0)
        assert.ok(box.width + box.x <= size.width && box.height + box.y <= size.height)
        if (ratio) assert.ok(Math.abs(box.width - ratio * box.height) <= Math.max(1, ratio))
      }
      const center = centeredBox(size, ratio)
      check(center)
      for (const value of [-500, 0, 1, 50, 550, 10000]) {
        check(moveBox(center, size, value, -value))
        for (const key of ['x', 'y', 'width', 'height']) check(resizeBox(center, size, key, value, ratio))
        check(drawBox({ x: size.width, y: 0 }, { x: value, y: value }, size, ratio))
      }
    }
  }
})

test('Transforming a crop carries redactions and text along with the source pixels', () => {
  const history = photoHistory(dimensions)
  history.commit('photo.redact', redaction)
  history.commit('photo.text', { x: 22, y: 40, text: 'Internal', size: 10 })
  history.commit('photo.crop', { x: 10, y: 15, width: 200, height: 200 })
  history.commit('photo.rotate', { degrees: 90 })
  history.commit('photo.flip', { axis: 'horizontal' })
  const result = history.current
  assert.deepEqual(result.matrix, [0, 1, 1, 0, -15, -10])
  const position = compose(result.matrix, [1, 0, 0, 1, 22, 40])
  for (const layer of result.layers) assert.deepEqual(layer.matrix, position)
  assert.deepEqual(position, [0, 1, 1, 0, 25, 12])
  assert.deepEqual(maskPixels([1, 0, 0, 1, 0, 0], result.layers[0]), [25, 12, 10, 30])
  assert.deepEqual(maskPixels([0.3, 0, 0, 0.3, 0, 0], result.layers[0]), [7, 3, 4, 10])
  history.saved()
  for (let turn = 0; turn < 4; turn++) history.commit('photo.rotate', { degrees: -90 })
  assert.equal(history.status().dirty, false)
})

test('Photo history coalesces slider drags and observes save checkpoints, undo, redo, branch and reset', () => {
  const history = photoHistory(dimensions)
  assert.deepEqual(history.status(), { canUndo: false, canRedo: false, changed: false, dirty: false })
  for (const exposure of [6, 12, 15, 20, 24]) history.commit('photo.adjust', { exposure }, 'exposure')
  history.end()
  history.commit('photo.undo')
  assert.equal(history.current.adjustments.exposure, 0)
  assert.equal(history.status().dirty, false)
  history.commit('photo.redo')
  history.saved()
  history.commit('photo.filter', { name: 'vivid' })
  assert.equal(history.status().dirty, true)
  history.commit('photo.undo')
  assert.equal(history.status().dirty, false)
  history.commit('photo.rotate', { degrees: 90 })
  assert.equal(history.status().canRedo, false)
  history.commit('photo.reset')
  assert.equal(history.status().dirty, true)
  assert.equal(history.status().changed, false)
  history.commit('photo.undo')
  assert.equal(history.current.width, 300)
  for (let i = 0; i < 100; i++) history.commit('photo.adjust', { contrast: i })
  let count = 0
  while (history.commit('photo.undo')) count++
  assert.equal(count, 60)
})

test('Unknown, malformed or oversized edits cannot change state or bypass the layer cap', () => {
  const history = photoHistory(dimensions)
  const before = history.current
  for (const [command, args] of [
    ['photo.load', { url: 'https://example.invalid' }],
    ['photo.export', {}],
    ['photo.reset', { force: true }],
    ['photo.adjust', {}],
    ['photo.adjust', [1]],
    ['photo.adjust', { contrast: NaN }],
    ['photo.adjust', { contrast: '1' }],
    ['photo.adjust', { saturation: 101 }],
    ['photo.adjust', { prototype: 1 }],
    ['photo.adjust', JSON.parse('{"__proto__":1}')],
    ['photo.filter', { name: 'sepia' }],
    ['photo.rotate', { degrees: 45 }],
    ['photo.flip', { axis: 'diagonal' }],
    ['photo.crop', { ...redaction, x: 399 }],
    ['photo.crop', { ...redaction, width: 0 }],
    ['photo.crop', { ...redaction, y: 1.5 }],
    ['photo.redact', { ...redaction, opacity: 50 }],
    ['photo.redact', { ...redaction, height: 1000 }],
    ['photo.text', { x: 0, y: 0, text: ' ', size: 14 }],
    ['photo.text', { x: 0, y: 0, text: 'A'.repeat(121), size: 1 }],
    ['photo.text', { x: 0, y: 0, text: 'A\nB', size: 1 }],
    ['photo.text', { x: 0, y: 0, text: 'A', size: 1, color: 'red' }],
    ['photo.text', { x: 0, y: 0, text: 'A', size: 1, opacity: 0 }],
    ['photo.text', { x: 0, y: 0, text: 'A', size: 500 }],
  ]) {
    assert.throws(() => history.commit(command, args), Error, command)
    assert.equal(history.current, before)
  }
  for (let index = 0; index < maxLayers; index++) history.commit('photo.redact', redaction)
  assert.throws(() => history.commit('photo.redact', redaction))
  assert.equal(history.current.layers.length, maxLayers)
})

test('An identity color pass preserves exact pixels. Exposure and monochrome preserve alpha.', () => {
  const history = photoHistory(dimensions)
  const pixels = Uint8ClampedArray.of(3, 55, 142, 255, 42, 13, 22, 80)
  const original = pixels.slice()
  colorPass(history.current)(pixels)
  assert.deepEqual(pixels, original)
  history.commit('photo.adjust', { exposure: 50 })
  colorPass(history.current)(pixels)
  assert.deepEqual([...pixels], [6, 110, 255, 255, 84, 26, 44, 80])
  history.commit('photo.filter', { name: 'mono' })
  colorPass(history.current)(pixels)
  assert.equal(pixels[0], pixels[1])
  assert.equal(pixels[1], pixels[2])
  assert.equal(pixels[7], 80)
})

test('The viewport clips and limits its canvas even at a high zoom on an 8K image', () => {
  const size = { width: 5760, height: 2160 }
  const photo = { width: 8192, height: 2400 }
  for (const pan of [
    { x: 0, y: 0 },
    { x: Infinity, y: -Infinity },
  ]) {
    const {
      view: { area, width, height },
    } = viewport(size, photo, 8, pan, 2)
    assert.ok(width * height <= 2_002_000)
    assert.ok(width <= 4096 && height <= 4096)
    assert.equal(area.width, 720)
    assert.equal(area.height, 270)
    assert.ok(area.x >= 0 && area.x + area.width <= photo.width)
    assert.ok(area.y >= 0 && area.y + area.height <= photo.height)
  }
})

test('JPEG inspection follows progressive scans, ignores stuffed bytes and rejects truncated images', () => {
  const bytes = (hex) => Uint8Array.from(Buffer.from(hex, 'hex')).buffer
  const metadata = 'ffd8ffe10006ffd8ffd9'
  const frame = 'ffc2000b080003000401011100'
  const scan = 'ffda0008010100003f0009ff0024ffffd003'
  const jpeg = metadata + frame + scan + scan
  assert.deepEqual(inspectPhoto(bytes(jpeg + 'ffd9')), { width: 4, height: 3, type: 'image/jpeg' })
  assert.throws(() => inspectPhoto(bytes(jpeg)))
  assert.throws(() => inspectPhoto(bytes(jpeg + 'ff')))
  assert.throws(() => inspectPhoto(bytes(metadata + frame + 'ffd9')))
  assert.throws(() => inspectPhoto(bytes(metadata + frame + frame + scan + 'ffd9')))
  assert.throws(() => inspectPhoto(bytes(metadata + scan + 'ffd9')))
})

test('Preflight rejects vectors, animated formats, malformed chunks and decompression-sized headers before decode', async () => {
  const gif = Uint8Array.from(Buffer.from('GIF89a' + '0'.repeat(32))).buffer
  const svg = Uint8Array.from(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')).buffer
  for (const bytes of [gif, svg, new ArrayBuffer(0)]) assert.throws(() => inspectPhoto(bytes))
  await assert.rejects(decodePhoto({ size: maxBytes + 1 }), /32 MiB/)
  const png = Uint8Array.from(
    Buffer.from('89504e470d0a1a0a0000000d494844520000200000002000080600000000000000000000006163544c00000000', 'hex'),
  )
  assert.throws(() => inspectPhoto(png.buffer), /24/)
  png[18] = 1
  assert.throws(() => inspectPhoto(png.buffer), /Animaties/)
  const webp = Uint8Array.from(Buffer.from('524946461600000057454250565038580a00000002000000000000000000', 'hex'))
  assert.throws(() => inspectPhoto(webp.buffer), /Animaties/)
  const jpeg = Uint8Array.from(Buffer.from('ffd8ffe000040102ffc0001108ffff2000000000000000000000000000', 'hex'))
  assert.throws(() => inspectPhoto(jpeg.buffer), /8192/)
  jpeg[4] = 255
  assert.throws(() => inspectPhoto(jpeg.buffer))
})
