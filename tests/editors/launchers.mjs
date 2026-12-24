// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { testWorkspace, button, waitFor } from './browser.mjs'
import { origin } from './session.mjs'

const stamp = String(Date.now()).slice(-8)
const xml =
  '<mxfile host="OneSpace" compressed="false"><diagram id="p1" name="Page"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="2" value="Billing" vertex="1" parent="1"><mxGeometry x="1" y="2" width="120" height="40" as="geometry"/></mxCell></root></mxGraphModel></diagram></mxfile>'
await testWorkspace(['guest'], async ({ guest }) => {
  const { page, create, capture } = guest
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#199c85'
    ctx.fillRect(0, 0, 96, 96)
    return canvas.toDataURL().split(',')[1]
  })
  const cases = [
    ['whiteboards', 'osboard', 'Open in Whiteboards', JSON.stringify({ version: 1, items: [] })],
    ['diagrams', 'drawio', 'Open in Diagrams', xml],
    ['photoeditor', 'png', 'Edit photo', Buffer.from(png, 'base64')],
  ]
  // Use one Files session. Creating all fixtures first lets us return
  // through the app rail without reloading Nextcloud between each action.
  const files = []
  for (const [kind, suffix, action, content] of cases) {
    const filename = '000-' + stamp + '.' + suffix
    files.push({ kind, suffix, action, filename, id: await create(filename, content) })
  }
  await page.goto(origin + '/apps/files/files')
  for (const [index, { kind, suffix, action, filename, id }] of files.entries()) {
    if (index > 0) await page.locator('#wp-rail .wp-pinned a[data-app="files"]:visible').click()
    const row = page.locator('.files-list__row').filter({ hasText: new RegExp('000-' + stamp + '\\s*\\.' + suffix) })
    await row.hover()
    await button(row, 'Actions').click()
    await capture('files-' + kind)
    await page.getByText(action, { exact: true }).click()
    const pane = page.frameLocator('[data-wp-pane="onespace"]')
    const surface = pane.locator('.oe-window[data-kind="' + kind + '"]:visible')
    await surface
      .locator('.oe-identity strong')
      .getByText(filename.replace(/\.drawio$/, ''), { exact: true })
      .waitFor()
    await surface.locator('.oe-bar button[aria-label="Share"]').waitFor()
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    await waitFor(() => page.url().endsWith(kind + '/' + id), 'File selection must not replace the editor route')
    assert.ok(!page.url().includes(filename))
    console.log('Native Files action opened', kind)
  }
})
