// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { button, saveAs } from './browser.mjs'

// A real round trip through Files catches differences between a zoomed
// preview, the flattened export and the image served by Nextcloud.
export async function checkRetouchCopy(user, stamp) {
  const { page, create, visit, client, dav, headers } = user
  const get = async (name) => (await client.get(dav(name), { headers })).body()
  const original = 'Background ' + stamp + '.png'
  const output = 'Clean ' + stamp
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 750
    canvas.height = 500
    const ctx = canvas.getContext('2d')
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, '#21ade0')
    gradient.addColorStop(1, '#0263c5')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 750, 500)
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.arc(375, 152, 92, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = 'black'
    ctx.fillRect(85, 263, 560, 103)
    return canvas.toDataURL().split(',')[1]
  })
  const raw = Buffer.from(png, 'base64')
  const id = await create(original, raw)
  await visit('photoeditor/' + id)
  await button(page.locator('.pe-tools'), 'Retouch').click()
  const panel = page.locator('.pe-inspector')
  const frame = await page.locator('.pe-paper').boundingBox()
  await page.mouse.move(frame.x + frame.width * 0.1, frame.y + frame.height * 0.51)
  await page.mouse.down()
  await page.mouse.move(frame.x + frame.width * 0.88, frame.y + frame.height * 0.76, { steps: 4 })
  await page.mouse.up()
  await button(panel, 'After').waitFor()
  await button(panel, 'Apply Smart fill').click()
  const copy = await saveAs(user, 'photoeditor', output, 'Save a copy')
  assert.notEqual(copy, id)
  await button(page, 'Auto light').waitFor()
  assert.ok(await button(page, 'Undo').isDisabled(), 'The edited PNG has its own history')
  assert.ok(await button(page, 'Reset all edits').isDisabled(), 'Reset must not reveal the original source')
  const saved = await get(output + '.png')
  assert.ok(raw.equals(await get(original)), 'Source file must stay byte-for-byte identical')
  const result = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close()
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const at = (x, y, c) => data[(y * canvas.width + x) * 4 + c]
    let error = 0
    // Compare each replaced channel with the same row's linear interpolation.
    for (let y = 263; y < 366; y++) {
      for (let x = 85; x < 645; x++) {
        for (let c = 0; c < 4; c++) {
          const expected = at(50, y, c) + ((x - 50) / 650) * (at(700, y, c) - at(50, y, c))
          error = Math.max(error, Math.abs(at(x, y, c) - expected))
        }
      }
    }
    return { width: canvas.width, height: canvas.height, error, white: at(375, 152, 0) }
  }, saved.toString('base64'))
  assert.deepEqual([result.width, result.height, result.white], [750, 500, 255])
  assert.ok(result.error < 4, 'Unexpected fill deviation of ' + result.error)
  console.log('Smart fill preserves a gradient beside a white symbol and saves a separate PNG')
}
