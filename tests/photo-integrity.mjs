// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function checkOrientation({ page, context, source, pixels }) {
  // Distinct corner colors verify mirror transforms as well as quarter turns.
  const corners = ['RGBK', 'GRKB', 'KBGR', 'BKRG', 'RBGK', 'BRKG', 'KGBR', 'GKRB']
  for (let exif = 1; exif <= 8; exif++) {
    await source('image/jpeg', '#ff00ff', exif)
    const { width, height } = await context()
    assert.deepEqual([width, height], exif > 4 ? [120, 180] : [180, 120])
    const result = await pixels([
      [5, 5],
      [width - 6, 5],
      [5, height - 6],
      [width - 6, height - 6],
    ])
    const colors = result.pixels.map(([r, g, b]) => (r > 200 ? 'R' : g > 200 ? 'G' : b > 200 ? 'B' : 'K'))
    assert.equal(colors.join(''), corners[exif - 1], 'EXIF orientation ' + exif)
  }
  // Some browser decoders display a truncated JPEG and substitute gray rows.
  await page.evaluate(() => {
    const file = window.fixture.source.value
    window.fixture.source.value = file.slice(0, file.size / 2, 'image/jpeg')
  })
  await page.getByText('Choose a valid JPEG, PNG or WebP image.').waitFor()
  assert.equal((await context()).ready, false)
  assert.equal(await page.locator('.pe-editor canvas').count(), 0)
}

export async function checkRedaction({ page, context, source, pixels, button, tool, command, audit, download }) {
  const box = { x: 25, y: 15, width: 20, height: 10 }
  const black = [0, 0, 0, 255]
  const preview = async () =>
    page.locator('.pe-edited').evaluate(async (canvas) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const x = Math.floor((canvas.width * 35) / 180)
      const y = Math.floor((canvas.height * 20) / 120)
      return [...canvas.getContext('2d').getImageData(x, y, 1, 1).data]
    })
  async function select() {
    for (const [name, value] of [
      ['Width', 20],
      ['Height', 10],
      ['Left', 25],
      ['Top', 15],
    ]) {
      const field = page.getByRole('spinbutton', { name, exact: true })
      await field.fill(String(value))
      await field.press('Enter')
    }
  }
  await source('image/png', '#fff')
  await command('photo.filter', { name: 'vivid' })
  await tool('Redact')
  await select()
  assert.equal((await context()).pending, true)
  assert.deepEqual(await preview(), black)
  assert.ok(await button('Compare').isDisabled())
  assert.ok(await button('Reset all edits').isDisabled())
  await tool('Filters')
  await button('Export').click()
  assert.equal(await page.locator('.pe-filters, .pe-formats').count(), 0)
  await assert.rejects(command('photo.autoLight'), /Apply or cancel/)
  await assert.rejects(command('photo.filter', { name: 'original' }), /Apply or cancel/)
  await assert.rejects(pixels([]), /Apply or cancel/)
  await page.evaluate(() => (window.fixture.readOnly.value = true))
  assert.equal((await context()).pending, true)
  assert.deepEqual(await preview(), black, 'Read-only keeps the draft covered')
  await assert.rejects(pixels([]), /cannot edit/)
  await page.evaluate(() => (window.fixture.readOnly.value = false))
  await assert.rejects(pixels([]), /Apply or cancel/)
  await button('Cancel').click()
  assert.equal((await context()).pending, false)
  assert.notDeepEqual(await preview(), black, 'Cancel deliberately discards the draft')
  await select()
  await button('Redact', page.locator('.pe-apply')).click()
  assert.equal((await context()).redactionCount, 1)
  assert.deepEqual((await pixels([[35, 20]])).pixels[0], black)

  async function compare() {
    await tool('Filters')
    await button('Compare').click()
    await button('Before color adjustments').click()
    await preview()
    const results = await page
      .locator('.pe-paper canvas,.pe-filters canvas')
      .evaluateAll((canvases) => canvases.map((canvas) => canvas.toDataURL()))
    assert.equal(results.length, 8)
    return results
  }
  const before = await compare()
  await audit()
  const jpeg = await download('JPEG', '50%')
  await source('image/png', '#000')
  await command('photo.redact', box)
  await command('photo.filter', { name: 'vivid' })
  const after = await compare()
  assert.ok(
    before.every((raster, i) => raster === after[i]),
    'Both comparison images and every preset conceal mask edges',
  )
  const masked = await download('JPEG', '50%')
  assert.deepEqual(jpeg.data, masked.data, 'Covered colors never enter JPEG compression')

  await source('image/png', '#fff')
  await command('photo.redact', box)
  await command('photo.adjust', { exposure: 5 })
  await button('Reset', page.locator('.pe-panel')).click()
  await tool('Filters')
  await button('Warm').click()
  await button('Original').click()
  assert.deepEqual(await preview(), black)
  await button('Reset all edits').click()
  assert.notDeepEqual(await preview(), black)
  await button('Undo').click()
  assert.deepEqual(await preview(), black)
  const exportResult = await page.evaluate(async () => {
    const result = window.fixture.photo.value.serialize().then(
      () => 'exported',
      (error) => error.message,
    )
    window.fixture.readOnly.value = true
    return result
  })
  assert.match(exportResult, /cannot edit/)
  await page.evaluate(() => (window.fixture.readOnly.value = false))
  assert.deepEqual((await pixels([[35, 20]])).pixels[0], black)
}
