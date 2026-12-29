// SPDX-License-Identifier: AGPL-3.0-or-later
// Native Files owns the links. OneSpace adds navigation around the optional strip.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { launch } from './launch.mjs'

const css = ['layout', 'apps', 'files'].map((name) => readFileSync('onespace/css/' + name + '.css', 'utf8')).join('\n')
const messages = Object.assign({}, ...Object.values(JSON.parse(readFileSync('onespace/translations/en.json', 'utf8'))))
const item = (i) => `<div class="recommendation-item">
  <a href="#file-${i}" class="recommendation">
    <span class="thumbnail"></span>
    <span class="details"><span class="file-name">Design proposal ${i}.pdf</span>
      <span class="description">Edited two hours ago</span>
    </span>
  </a>
</div>`

async function mount(page, dir) {
  page.setDefaultTimeout(4000)
  await page.route('**/*', (route) => route.abort())
  await page.setContent(`<!doctype html><html dir="${dir}" lang="en"><title>Files</title><style>${css}
    body {margin:0; --color-main-text:#222; --color-main-background:white; font:16px sans-serif}
    #recommendations,.recommendation-item,.recommendation {display:flex;align-items:center}
    .details {display:flex;flex-direction:column}
    .file-name {overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .recommendation {text-decoration:none}
  </style><body id="body-user">
  <header id="header"><div class="header-start"></div></header>
  <main class="app-files" id="content-vue">
    <div class="files-list"><div class="files-list__header-recommendations">
      <div id="recommendations">${[1, 2, 3, 4, 5].map(item).join('')}</div>
    </div></div>
    <button>Upload</button>
  </main></body></html>`)
  await page.evaluate((messages) => {
    window._nc_initial_state = new Map([
      ['#initial-state-onespace-i18n', { language: 'en', messages }],
      ['#initial-state-onespace-navigation', { current: 'files', links: { onespace: '/apps/onespace/' } }],
    ])
  }, messages)
  await page.addScriptTag({ path: 'onespace/js/layout.js' })
}

async function arrow(button, direction, size) {
  const box = await button.boundingBox()
  assert.ok(box.width >= size && box.height >= size)
  // Rotate the corner formed by the two painted borders, then apply any
  // reflection. The tip should point along the horizontal scroll axis.
  const tip = await button.evaluate((el) => {
    const css = getComputedStyle(el, '::before')
    const x = parseFloat(css.borderRightWidth) - parseFloat(css.borderLeftWidth)
    const y = parseFloat(css.borderBottomWidth) - parseFloat(css.borderTopWidth)
    const point = new DOMMatrix(css.transform).transformPoint({ x, y })
    const [sx, sy] = css.scale === 'none' ? [1, 1] : css.scale.split(' ').map(Number)
    return [point.x * sx, point.y * sy]
  })
  assert.ok(tip[0] * direction > 0 && Math.abs(tip[1]) < 0.01)
}

async function navigation(page, dir, width) {
  const prev = page.getByRole('button', { name: 'Previous files' })
  const next = page.getByRole('button', { name: 'Next files' })
  const links = page.locator('a.recommendation')
  await next.press('Enter')
  await prev.waitFor()
  const step = dir === 'ltr' ? 1 : -1
  await arrow(prev, -step, width === 320 ? 44 : 36)
  await arrow(next, step, width === 320 ? 44 : 36)
  const first = links.nth(width === 320 ? 1 : 2)
  const thumbnail = await first.locator('.thumbnail').boundingBox()
  const button = await prev.boundingBox()
  assert.ok(button.x + button.width <= thumbnail.x || thumbnail.x + thumbnail.width <= button.x)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

  await links.first().press(dir === 'ltr' ? 'ArrowRight' : 'ArrowLeft')
  assert.ok(await links.nth(1).evaluate((el) => el === document.activeElement))
  await page.keyboard.press('End')
  await next.waitFor({ state: 'hidden' })
  assert.ok(await links.last().evaluate((el) => el === document.activeElement))
  await page.keyboard.press('Home')
  await prev.waitFor({ state: 'hidden' })
  assert.ok(await links.first().evaluate((el) => el === document.activeElement))
}

async function refresh(page) {
  const strip = page.locator('#recommendations')
  const replace = () => strip.evaluate((list) => list.replaceWith(list.cloneNode(true)))
  const file = page.locator('[href="#file-3"]')
  await file.focus()
  await replace()
  assert.equal(await page.locator('.wp-files-next').count(), 1)
  assert.ok(await file.evaluate((el) => el === document.activeElement), 'same file after refresh')
  await file.evaluate((el) => el.replaceWith(el.cloneNode(true)))
  assert.ok(await file.evaluate((el) => el === document.activeElement), 'replaced link')
  const upload = page.getByRole('button', { name: 'Upload' })
  await upload.focus()
  await replace()
  assert.ok(await upload.evaluate((el) => el === document.activeElement))
  await file.focus()
  await strip.evaluate((list) => list.replaceChildren(list.firstElementChild))
  await page.locator('.wp-files-next').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('a.recommendation:focus').count(), 0, 'removed file has no replacement')
  await strip.evaluate((list) => list.remove())
  assert.equal(await page.locator('.wp-files-next,.wp-files-prev').count(), 0)
}

const browser = await launch()
const errors = []
try {
  for (const dir of ['ltr', 'rtl']) {
    for (const width of [320, 800]) {
      const page = await browser.newPage({ viewport: { width, height: 480 }, reducedMotion: 'reduce' })
      page.on('pageerror', (error) => errors.push(error.message))
      await mount(page, dir)
      await navigation(page, dir, width)
      await refresh(page)
      assert.deepEqual(errors, [])
      await page.close()
      console.log('✓ Files recommendations', dir, width)
    }
  }
} finally {
  await browser.close()
}
