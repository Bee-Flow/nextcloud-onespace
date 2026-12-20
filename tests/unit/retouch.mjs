// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { smartFill } from '../../src/photoeditor/retouch/heal.js'
import { magicWand, magneticLasso } from '../../src/photoeditor/retouch/magic.js'

function picture(width, height, pixel) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < width * height; i++) data.set(pixel(i % width, Math.floor(i / width)), i * 4)
  return { width, height, data }
}

test('Smart fill continues a blue gradient beside a white symbol without sampling the covered area', () => {
  const width = 500,
    height = 230
  const ramp = (x, y) => [8 + x / 50, 145 + x / 20 - y / 15, 205 + x / 16 - y / 19, 255]
  const mask = Uint8Array.from({ length: width * height }, (_, i) =>
    i % width >= 42 && i % width < 460 && Math.floor(i / width) >= 82 && Math.floor(i / width) < 189 ? 255 : 0,
  )
  function fill(color) {
    const image = picture(width, height, (x, y) => {
      if (mask[y * width + x]) return color
      if (Math.hypot(x - 232, y + 5) < 83) return [255, 255, 255, 255]
      return ramp(x, y)
    })
    const before = image.data.slice()
    assert.equal(smartFill(image, mask), true)
    let error = 0
    for (let i = 0; i < mask.length; i++) {
      const expected = mask[i] ? ramp(i % width, Math.floor(i / width)) : before.subarray(i * 4, i * 4 + 4)
      for (let c = 0; c < 4; c++) {
        const delta = Math.abs(image.data[i * 4 + c] - expected[c])
        if (!mask[i]) assert.equal(delta, 0)
        error = Math.max(error, delta)
      }
    }
    assert.ok(error < 2, 'Largest deviation ' + error)
    return image.data
  }
  assert.deepEqual(fill([0, 0, 0, 255]), fill([255, 0, 243, 255]))
})
test('Smart fill works against a crop edge and declines when no background remains', () => {
  const image = picture(5, 1, () => [35, 99, 3, 255])
  const mask = Uint8Array.of(255, 255, 255, 255, 0)
  image.data.fill(0, 0, 16)
  assert.ok(smartFill(image, mask))
  assert.deepEqual([...image.data.subarray(0, 4)], [35, 99, 3, 255])
  assert.equal(smartFill(image, mask.fill(255)), false)
  assert.equal(
    smartFill(
      picture(2, 2, () => [5, 5, 5, 0]),
      Uint8Array.of(0, 255, 255, 0),
    ),
    false,
  )
})
test('Smart fill keeps a stable colour on periodic textures and uses the surrounding alpha', () => {
  const mask = Uint8Array.from({ length: 240 * 240 }, (_, i) =>
    i % 240 >= 40 && i % 240 < 200 && i >= 40 * 240 && i < 200 * 240 ? 255 : 0,
  )
  function mean(phase) {
    const image = picture(240, 240, (x, y) =>
      mask[y * 240 + x] ? [0, 0, 0, 255] : [12, 74, (x + y + phase) % 2 ? 90 : 140, 128],
    )
    const original = image.data.slice()
    assert.ok(smartFill(image, mask))
    let sum = 0
    for (let i = 0; i < mask.length; i++) {
      const p = i * 4
      assert.equal(image.data[p + 3], 128)
      if (mask[i]) sum += image.data[p + 2]
      else assert.equal(image.data[p + 2], original[p + 2])
    }
    return sum / (160 * 160)
  }
  const first = mean(0)
  assert.ok(Math.abs(first - 115) < 3, 'Expected mean blue level near 115, received ' + first)
  assert.ok(Math.abs(first - mean(1)) < 3)
  assert.equal(first, mean(0))
})
test('Magic wand distinguishes connected colours, tolerance, row boundaries and transparency', () => {
  const image = picture(6, 1, (x) => [x === 3 ? 200 : x * 3, 40, 120, x === 5 ? 0 : 255])
  assert.deepEqual([...magicWand(image, { x: 0, y: 0 }, 9, true)], [255, 255, 255, 0, 0, 0])
  assert.deepEqual([...magicWand(image, { x: 0, y: 0 }, 9, false)], [255, 255, 255, 0, 255, 0])
  assert.deepEqual([...magicWand(image, { x: 0, y: 0 }, 0, false)], [255, 0, 0, 0, 0, 0])
  const corners = picture(2, 2, (x, y) => [x === y ? 0 : 255, 0, 0, 255])
  assert.deepEqual([...magicWand(corners, { x: 1, y: 0 }, 0, true)], [0, 255, 0, 0])
})
test('Magic lasso follows the nearby edge, preserves the freehand path with snapping off and ignores a blank field', () => {
  const path = Array.from({ length: 40 }, (_, i) => ({
    x: 48 + 26 * Math.cos((i * Math.PI) / 20),
    y: 48 + 26 * Math.sin((i * Math.PI) / 20),
  }))
  const base = picture(96, 96, () => [20, 70, 168, 255])
  const image = picture(96, 96, (x, y) =>
    Math.hypot(x + 0.5 - 48, y + 0.5 - 48) < 22 ? [250, 249, 250, 255] : [20, 70, 168, 255],
  )
  const radius = (p) => Math.hypot(p.x - 48, p.y - 48)
  assert.equal(magneticLasso(image, path, 0), path)
  assert.ok(magneticLasso(base, path, 8).every((p) => Math.abs(radius(p) - 26) < 0.5))
  const active = magneticLasso(image, path, 8)
  const error = active.reduce((a, p) => a + Math.abs(radius(p) - 22), 0) / active.length
  assert.ok(error < 1, 'Average boundary error ' + error)
})
