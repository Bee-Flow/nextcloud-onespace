// SPDX-License-Identifier: AGPL-3.0-or-later
// Offline fixture for a content-sized HTML message inside the native reader.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'vite'
import { launch } from './launch.mjs'
import { checkMailBridge } from './mail-bridge.mjs'

const [bundle] = await build({
  configFile: false,
  logLevel: 'error',
  build: { write: false, lib: { entry: 'src/shell/native.js', name: 'Native', formats: ['iife'] } },
})
const css = ['layout', 'shell', 'apps'].map((name) => readFileSync('onespace/css/' + name + '.css', 'utf8')).join('\n')
const reader = `<!doctype html><html lang="en"><title>Mail</title><style>${css}
  body{margin:0;--color-main-text:#222;--color-main-background:white}
  #mail-thread-header{display:flex;width:100%;align-items:center;box-sizing:content-box!important}
  #mail-thread-header-fields{padding-inline-start:48px}
  iframe{width:100%;border:0;display:block}
  </style><body data-wp-app="mail" class="wp-modern"><main id="content-vue">
  <article id="mail-message"><header id="mail-thread-header"><div id="mail-thread-header-fields">
  <h2>Quarterly report and project updates</h2></div></header>
  <div class="html-message-body"><div id="message-container"></div></div></article></main></body></html>`
const messages = JSON.parse(readFileSync('onespace/translations/en.json', 'utf8')).navigation
const browser = await launch()
const errors = []
try {
  for (const embedded of [false, true]) {
    const page = await browser.newPage({ viewport: { width: embedded ? 320 : 1280, height: 720 } })
    page.setDefaultTimeout(4000)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/*', (route) => route.abort())
    if (embedded) {
      await page.setContent(
        '<style>body{margin:0}</style><iframe data-wp-pane="mail" style="border:0;width:100%;height:100vh"></iframe>',
      )
    }
    const mail = embedded ? page.frames()[1] : page.mainFrame()
    await mail.setContent(reader)
    await mail.evaluate((messages) => {
      window._nc_initial_state = new Map([['#initial-state-onespace-i18n', { language: 'en', messages }]])
      window.addEventListener('wp:navigate', (e) => {
        window.intent = e.detail
      })
      const frame = (window.messageFrame = document.createElement('iframe'))
      frame.title = 'Message'
      frame.className = 'message-frame'
      frame.sandbox = 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'
      window.show = (content) =>
        new Promise((resolve) => {
          frame.onload = () => {
            frame.style.height = '150px'
            const doc = frame.contentDocument
            window.sizes = []
            function fit() {
              if (doc !== frame.contentDocument) return
              const desired = Math.ceil(doc.querySelector('footer').getBoundingClientRect().bottom + 8)
              if (desired !== frame.clientHeight) {
                window.sizes.push(desired)
                frame.style.height = desired + 'px'
              }
            }
            doc.defaultView.addEventListener('resize', fit)
            fit()
            resolve()
          }
          frame.srcdoc =
            '<!doctype html><style>html{overflow-y:hidden}</style>' + content + '<footer>Last paragraph</footer>'
          if (!frame.isConnected) document.querySelector('#message-container').append(frame)
        })
    }, messages)
    if (!embedded) await mail.evaluate(() => show('<div style="height:100vh">Newsletter</div>'))
    await mail.addScriptTag({ content: bundle.output[0].code })
    await mail.evaluate((active) => Native.connectNative({ current: 'mail', links: {} }, active), embedded)
    if (embedded) await mail.evaluate(() => show('<table style="height:110vh"><tr><td>Report</td></tr></table>'))
    await mail.waitForFunction(() => messageFrame.style.maxHeight)
    const result = await mail.evaluate(async () => {
      const sample = async () => {
        for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame)
        return [messageFrame.clientHeight, sizes.length]
      }
      const first = await sample()
      const second = await sample()
      const doc = messageFrame.contentDocument
      doc.defaultView.scrollTo(0, doc.documentElement.scrollHeight)
      return {
        first,
        second,
        scroll: getComputedStyle(doc.documentElement).overflowY,
        end: doc.querySelector('footer').getBoundingClientRect().bottom <= messageFrame.clientHeight,
      }
    })
    assert.deepEqual(result.first, result.second)
    assert.equal(result.scroll, 'auto')
    assert.ok(result.end)
    const task = mail.getByRole('button', { name: 'Create task from this message' })
    assert.equal(await task.innerText(), embedded ? 'Task' : 'Create task')
    assert.ok(await task.evaluate((el) => el.getBoundingClientRect().right <= innerWidth))
    if (process.env.MAIL_SHOTS) await page.screenshot({ path: process.env.MAIL_SHOTS + '/mail-' + embedded + '.png' })
    if (browser.browserType().name() === 'chromium') {
      await mail.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
      assert.deepEqual(
        await mail.evaluate(async () =>
          (await axe.run(document.querySelector('#mail-thread-header'))).violations.map((v) => v.id),
        ),
        [],
      )
    }
    await task.click()
    assert.deepEqual(await mail.evaluate(() => window.intent), {
      app: 'tasks',
      path: 'nieuw',
      draft: { title: 'Quarterly report and project updates' },
    })
    await mail.evaluate(() => messageFrame.contentWindow.scrollTo(0, 0))
    await task.press('Tab')
    assert.ok(
      await mail.evaluate(() => document.activeElement === messageFrame),
      'Tab from the message actions should focus a scrollable HTML message',
    )
    const outline = await mail.evaluate(() => getComputedStyle(messageFrame).outlineStyle)
    assert.notEqual(outline, 'none', 'A keyboard user should see focus on the scrollable message')
    await page.keyboard.press('End')
    await mail.waitForFunction(() => messageFrame.contentWindow.scrollY > 0)
    await task.focus()
    await mail.waitForFunction(() => getComputedStyle(messageFrame).outlineStyle === 'none')
    await task.press('Tab')
    await mail.waitForFunction(() => getComputedStyle(messageFrame).outlineStyle !== 'none')
    await mail.evaluate(() => show('<div style="height:2500px">Long message</div>'))
    await mail.waitForFunction(() => messageFrame.clientHeight >= 2500 && !messageFrame.style.maxHeight)
    assert.equal(await mail.evaluate(() => getComputedStyle(messageFrame).outlineStyle), 'none')
    await mail.evaluate(() => {
      const doc = messageFrame.contentDocument
      doc.querySelector('div').style.height = '3100px'
      doc.defaultView.dispatchEvent(new Event('resize'))
    })
    await mail.waitForFunction(() => messageFrame.clientHeight >= 3100)
    assert.equal(await mail.evaluate(() => messageFrame.style.maxHeight), '')
    await mail.evaluate(() => show('<p>Short message</p>'))
    assert.ok(await mail.evaluate(() => messageFrame.clientHeight < 250))
    await page.close()
  }
  await checkMailBridge(browser)
  assert.deepEqual(errors, [])
  console.log(
    'Passed · Mail resize feedback, final paragraph, long and delayed content, repeated messages, task action and unread count after remount',
  )
} finally {
  await browser.close()
}
