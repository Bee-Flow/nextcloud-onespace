// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

const red = [255, 0, 0, 255]
const pink = [255, 0, 255, 255]
const empty = [0, 0, 0, 0]
const black = [0, 0, 0, 255]
const spot = { x: 25, y: 15, width: 20, height: 10 }

export async function checkRetouch({ page, context, source, pixels, button, tool, command, audit }) {
  await page.setViewportSize({ width: 1320, height: 840 })
  await source()
  const inspect = async (...points) => (await pixels(points)).pixels
  const apply = page.locator('.pe-apply .pe-primary')
  const click = (name) => button(name, page.locator('.pe-inspector')).click()
  const ready = async () => {
    await button('After', page.locator('.pe-preview-row')).waitFor()
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  }
  async function trace(steps) {
    const area = await page.locator('.pe-paper').boundingBox()
    assert.ok(area)
    const { width, height } = await context()
    for (const [i, [x, y]] of steps.entries()) {
      await page.mouse.move(area.x + (x / width) * area.width, area.y + (y / height) * area.height, {
        steps: i ? 3 : 1,
      })
      if (!i) await page.mouse.down()
    }
    await page.mouse.up()
  }
  async function checkSmartFill() {
    await tool('Redact')
    await trace([
      [24, 14],
      [46, 26],
    ])
    await click('Smart fill')
    await ready()
    await assert.rejects(pixels([]), /Apply or cancel/)
    assert.equal((await context()).pending, true)
    await click('Before')
    assert.ok(await apply.isDisabled())
    await ready()
    const preview = await page.locator('.pe-edited').evaluate((canvas) => {
      const x = Math.floor((canvas.width * 35) / 180)
      const y = Math.floor((canvas.height * 19) / 120)
      return Array.from(canvas.getContext('2d').getImageData(x, y, 1, 1).data)
    })
    assert.deepEqual(preview, black)
    await click('Cancel')
    await page.locator('.pe-viewport').focus()
    for (const key of ['Control+y', 'Control+Shift+z']) {
      await page.keyboard.press(key)
      assert.equal((await context()).pending, true, 'Redo must not cancel an unconfirmed redaction')
      assert.equal(await page.locator('.pe-veil').count(), 1)
      await assert.rejects(pixels([]), /Apply or cancel/)
    }
    await click('Smart fill')
    await ready()
    await click('After')
    await apply.click()
    assert.equal((await context()).retouchCount, 1)
    assert.deepEqual(await inspect([35, 18], [26, 15], [92, 25]), [red, red, [0, 255, 0, 255]])
    await command('photo.undo')
    assert.deepEqual(await inspect([32, 19]), [pink])
    await command('photo.redo')
    await command('photo.rotate', { degrees: 90 })
    await command('photo.flip', { axis: 'horizontal' })
    await command('photo.crop', { x: 15, y: 25, width: 10, height: 20 })
    assert.deepEqual(await inspect([0, 0], [4, 10], [9, 19]), [red, red, red])
    await command('photo.reset')
    await command('photo.redact', spot)
    await assert.rejects(command('photo.smartFill', spot), /overlaps a redaction/)
    assert.equal((await context()).retouchCount, 0)
    await tool('Redact')
    await click('Fill last redaction')
    await ready()
    await click('Cancel')
    assert.deepEqual(await inspect([25, 15], [44, 24]), [black, black])
    await tool('Redact')
    await click('Fill last redaction')
    await ready()
    await apply.click()
    assert.equal((await context()).redactionCount, 0)
    assert.deepEqual(await inspect([25, 15], [44, 24]), [red, red])
    await command('photo.undo')
    assert.deepEqual(await inspect([25, 15], [44, 24]), [black, black])
    await command('photo.reset')
  }
  await checkSmartFill()
  await checkCaptionCover({ command, page, tool, trace, ready, click, inspect, apply })
  await tool('Retouch')
  await click('Magic wand')
  await trace([[31, 19]])
  await ready()
  await click('Erase')
  await ready()
  await click('Invert')
  await ready()
  await audit()
  await apply.click()
  assert.deepEqual(await inspect([25, 15], [44, 24], [24, 15], [89, 51]), [pink, pink, empty, empty])
  await command('photo.reset')
  await click('Magic lasso')
  await trace([
    [24, 14],
    [46, 14],
    [46, 26],
    [24, 26],
    [24, 14],
  ])
  await ready()
  await click('Color')
  await ready()
  await apply.click()
  assert.deepEqual(await inspect([31, 19], [15, 10]), [[36, 100, 203, 255], red])
  await command('photo.reset')
  await click('Brush')
  await click('Erase')
  await trace([
    [29, 19],
    [41, 19],
  ])
  await ready()
  await trace([[66, 35]])
  await ready()
  await click('Subtract from selection')
  await trace([[36, 19]])
  await ready()
  await page.keyboard.press('Enter')
  assert.deepEqual(await inspect([29, 19], [36, 19], [66, 35], [60, 50]), [empty, pink, empty, red])
  await command('photo.reset')
  await click('Rectangle')
  await click('New selection')
  await trace([
    [13, 10],
    [53, 44],
  ])
  await ready()
  await click('Blur')
  await ready()
  await apply.click()
  const [[r, g, b]] = await inspect([31, 19])
  assert.ok(r === 255 && g === 0 && b > 0 && b < 255)
  await command('photo.reset')
  await trace([
    [13, 10],
    [53, 44],
  ])
  await ready()
  await click('Pixelate')
  await ready()
  await page.evaluate(() => {
    window.fixture.readOnly.value = true
  })
  await assert.rejects(pixels([]), /cannot edit/)
  await page.evaluate(() => {
    window.fixture.readOnly.value = false
  })
  await ready()
  await apply.click()
  assert.equal((await context()).retouchCount, 1)
  await command('photo.reset')
  for (const effect of ['Blur', 'Pixelate']) {
    await trace([
      [95, 44],
      [150, 92],
    ])
    await ready()
    await click(effect)
    await ready()
    await apply.click()
    assert.deepEqual(
      await inspect([110, 61], [118, 83]),
      [empty, empty],
      'Preserve the transparent background with ' + effect,
    )
    await command('photo.reset')
  }
  await assert.rejects(command('photo.smartFill', { ...spot, x: -3 }))
  await assert.rejects(command('photo.smartFill', { ...spot, source: 'invalid' }))
  await command('photo.smartFill', spot)
  assert.deepEqual(await inspect([34, 19]), [red])
  assert.equal((await context()).textCount, 0)
  assert.ok(!JSON.stringify(await context()).includes('pixels'))
  await command('photo.reset')
  await page.setViewportSize({ width: 342, height: 578 })
  await click('Magic wand')
  const labelsFit = await page.locator('.pe-tools').evaluate((bar) => {
    return (
      bar.scrollWidth <= bar.clientWidth && [...bar.querySelectorAll('span')].every((label) => label.offsetHeight <= 19)
    )
  })
  assert.ok(labelsFit, 'The six tool labels fit on one line')
  await trace([[34, 18]])
  await ready()
  await audit()
  await page.keyboard.press('Escape')
  assert.equal((await context()).pending, false)
  await button('Zoom in').click()
  for (let i = 0; i < 3; i++) await button('Zoom in').click()
  const hand = button('Pan photo')
  await hand.click()
  const photo = page.locator('.pe-paper')
  const prior = await photo.boundingBox()
  const view = await page.locator('.pe-viewport').boundingBox()
  await page.mouse.move(view.x + view.width / 2, view.y + view.height / 2)
  await page.mouse.down()
  await page.mouse.move(view.x + view.width / 2 - 36, view.y + view.height / 2 - 36, { steps: 4 })
  await page.mouse.up()
  const moved = await photo.boundingBox()
  assert.ok(moved.x < prior.x || moved.y < prior.y)
  assert.equal((await context()).pending, false, 'Pan instead of drawing')
  await hand.click()
  await button('Fit to view').click()
  await page.setViewportSize({ width: 1250, height: 755 })
  await checkPngEdges({ page, command, tool, trace, ready, click, inspect, apply })
  await source()
  await tool('Adjust')
  console.log('Retouch preview, drawing, masks, undo, transforms, effects, permissions and rendered pixels passed')
}

async function checkCaptionCover({ command, page, tool, trace, ready, click, inspect, apply }) {
  const caption = { x: 12, y: 12, text: 'ID', size: 23, color: '#ffffff' }
  const area = { x: 5, y: 5, width: 64, height: 42 }
  const scan = Array.from({ length: 32 * 28 }, (_, i) => [10 + (i % 32), 10 + Math.floor(i / 32)])
  const solid = (pixels, color) => pixels.every((value) => value.every((channel, c) => channel === color[c]))
  for (const applied of [true, false]) {
    await command('photo.text', caption)
    assert.ok(!solid(await inspect(...scan), red))
    await tool('Redact')
    if (applied) await command('photo.redact', area)
    else
      await trace([
        [5, 5],
        [69, 47],
      ])
    await click(applied ? 'Fill last redaction' : 'Smart fill')
    await ready()
    const preview = await page.locator('.pe-edited').evaluate((canvas) => {
      const x = canvas.width / 180,
        y = canvas.height / 120
      const pixels = canvas.getContext('2d').getImageData(10 * x, 10 * y, 32 * x, 28 * y).data
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] !== 255 || pixels[i + 1] !== 0 || pixels[i + 2] !== 0 || pixels[i + 3] !== 255) return false
      return true
    })
    assert.ok(preview, 'Covered caption remains hidden during preview')
    await apply.click()
    assert.ok(solid(await inspect(...scan), red), 'Covered caption must not reappear in the saved PNG')
    await command('photo.undo')
    if (applied) assert.ok(solid(await inspect(...scan), black))
    await command('photo.redo')
    assert.ok(solid(await inspect(...scan), red))
    await command('photo.rotate', { degrees: 90 })
    await command('photo.flip', { axis: 'horizontal' })
    assert.ok(solid(await inspect(...scan.map(([x, y]) => [y, x])), red), 'Cover follows turns and flips')
    await command('photo.text', caption)
    assert.ok(!solid(await inspect(...scan), red), 'Captions added after filling can still be seen')
    await command('photo.reset')
  }
}

async function checkPngEdges({ page, command, tool, trace, ready, click, inspect, apply }) {
  async function load(large) {
    await page.evaluate(async (large) => {
      const canvas = document.createElement('canvas')
      canvas.width = large ? 3000 : 160
      canvas.height = large ? 2000 : 100
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = large ? '#00ff00' : 'rgba(30,120,190,.5)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      if (large) {
        ctx.fillStyle = '#ff0000'
        ctx.beginPath()
        ctx.arc(1500, 1000, 130, 0, 2 * Math.PI)
        ctx.fill()
      } else {
        ctx.fillStyle = '#000'
        ctx.fillRect(65, 44, 30, 12)
      }
      window.fixture.events.length = 0
      window.fixture.source.value = await new Promise((r) => canvas.toBlob(r))
    }, large)
    await page.waitForFunction(() => window.fixture.events.some((event) => event.ready || event.error))
    assert.deepEqual(await page.evaluate(() => window.fixture.events.filter((event) => event.error)), [])
  }
  await load(false)
  const area = { x: 60, y: 40, width: 40, height: 20 }
  const [outside, inside] = await inspect([40, 40], [80, 50])
  assert.deepEqual(inside, black)
  assert.ok(Math.abs(outside[3] - 128) <= 1)
  async function matches() {
    const [center, edge] = await inspect([80, 50], [40, 40])
    assert.deepEqual(edge, outside)
    assert.ok(
      center.every((c, i) => Math.abs(c - outside[i]) <= 2),
      'Fill keeps the alpha of the surrounding pixels: ' + center,
    )
    await command('photo.reset')
  }
  await command('photo.smartFill', area)
  await matches()
  await tool('Retouch')
  await click('Magic lasso')
  await trace([
    [59, 39],
    [101, 39],
    [101, 61],
    [59, 61],
    [59, 39],
  ])
  await ready()
  await apply.click()
  await matches()
  await tool('Redact')
  await command('photo.redact', area)
  await click('Fill last redaction')
  await ready()
  await apply.click()
  const [covered] = await inspect([80, 50])
  assert.equal(covered[3], 255, 'Replacing a redaction remains fully opaque')
  assert.ok(covered[2] > 175)
  await load(true)
  await tool('Retouch')
  await click('Magic lasso')
  await click('Erase')
  const loop = Array.from({ length: 25 }, (_, i) => [
    1500 + 142 * Math.cos((i * Math.PI) / 12),
    1000 + 142 * Math.sin((i * Math.PI) / 12),
  ])
  const samples = [[1500, 1000], [100, 100], ...Array.from({ length: 360 }, (_, i) => [1320 + i, 1000])]
  async function erased(invert) {
    await trace(loop)
    await ready()
    if (invert) {
      await click('Invert')
      await ready()
    }
    await apply.click()
    const result = await inspect(...samples)
    await command('photo.reset')
    return result.map((pixel) => pixel[3])
  }
  const removed = await erased(false)
  const kept = await erased(true)
  assert.deepEqual(removed.slice(0, 2), [0, 255])
  assert.deepEqual(kept.slice(0, 2), [255, 0])
  assert.ok(
    kept.every((alpha, i) => Math.abs(255 - alpha - removed[i]) <= 1),
    'Inverting the lasso must preserve the identical edge on a 6 MP photo',
  )
}
