// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'vite'

const markup = (count) =>
  `<nav class="schil__rail"><button data-rail="mail">Mail</button><button data-rail="agenda">Calendar</button>
    <output data-rail-teller>${count}</output></nav>`

async function embedded(browser, script, current, content) {
  const host = await browser.newPage()
  host.setDefaultTimeout(4000)
  await host.setContent('<iframe></iframe>')
  await host.evaluate(() => {
    window.visits = []
    window.mailStates = []
    window.oneSpaceHost = {
      navigate: (_frame, view) => visits.push(view.app),
      mail: (_frame, app, count) => mailStates.push([app, count]),
    }
  })
  const pane = host.frames()[1]
  await pane.setContent(content)
  await pane.addScriptTag({ content: script })
  await pane.evaluate(
    (app) => Bridge.connectEmbedded({ current: app, links: { beeflow_mail: '/apps/beeflow_mail/' } }),
    current,
  )
  return { host, pane }
}

async function checkShortcuts(browser, script) {
  const { host, pane } = await embedded(browser, script, 'files', '<button>Navigation</button><input>')
  try {
    await pane.locator('button').press('Control+Shift+Digit1')
    await pane.locator('input').press('Control+Shift+Digit2')
    await pane.locator('button').press('Control+Shift+Digit2')
    assert.deepEqual(await host.evaluate(() => visits), ['mail', 'calendar'])
  } finally {
    await host.close()
  }
}

async function checkMailState(browser, script, late) {
  const app = '<main id="beeflow-mail">' + markup('1') + '</main>'
  const { host, pane } = await embedded(browser, script, 'beeflow_mail', late ? '<main></main>' : app)
  const state = (app, count) =>
    host.waitForFunction(
      ([app, count]) => {
        const current = window.mailStates.at(-1)
        return current?.[0] === app && current[1] === count
      },
      [app, count],
    )
  try {
    if (late) await pane.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), app)
    await state('mail', '1')
    assert.ok(await pane.locator('body').evaluate((el) => el.classList.contains('wp-mail-integrated')))
    await pane.evaluate(() => {
      document.body.dataset.mpWeergave = 'agenda'
      document.querySelector('[data-rail-teller]').textContent = '2'
    })
    await state('calendar', '2')

    await pane.evaluate((html) => {
      document.querySelector('.schil__rail').outerHTML = html
    }, markup('3'))
    await state('calendar', '3')
    await pane.evaluate(() => document.getElementById('beeflow-mail').remove())
    await pane.waitForFunction(() => !document.body.classList.contains('wp-mail-integrated'))
    await pane.evaluate(
      (html) => {
        document.body.insertAdjacentHTML('beforeend', html)
        document.body.dataset.mpWeergave = 'mail'
      },
      '<main id="beeflow-mail">' + markup('4') + '</main>',
    )
    await state('mail', '4')
  } finally {
    await host.close()
  }
}

export async function checkMailBridge(browser) {
  const [bridge] = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, lib: { entry: 'src/shell/bridge.js', name: 'Bridge', formats: ['iife'] } },
  })
  const script = bridge.output[0].code
  await checkShortcuts(browser, script)
  await checkMailState(browser, script, false)
  await checkMailState(browser, script, true)
  const [layout] = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, lib: { entry: 'src/layout.js', name: 'Layout', formats: ['iife'] } },
  })
  for (const options of [
    { width: 1280 },
    { width: 320 },
    { width: 320, calendar: false },
    { width: 320, mail: false },
    { width: 1280, direct: true },
  ]) {
    await checkBuiltIn(browser, layout.output[0].code, options)
  }
}

// Exercise the actual shell on both sides of the iframe. The lightweight
// reader exposes the same view buttons, unread badge and message header.
async function checkBuiltIn(browser, layout, { width, calendar = true, mail: hasMail = true, direct = false }) {
  const page = await browser.newPage({ viewport: { width, height: 720 } })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const home = '/nc/index.php/apps/onespace/'
  const links = { onespace: home }
  if (hasMail) Object.assign(links, { onespace_mail: home + 'mail', mail: '/nc/apps/mail/' })
  if (calendar) links.onespace_calendar = home + 'calendar'
  if (calendar && !direct) links.calendar = '/nc/apps/calendar/'
  const styles = [
    'onespace/css/layout.css',
    'onespace/css/shell.css',
    'src/shell/chrome/styles/panes.css',
    'src/shell/styles/mail.css',
  ]
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n')
  const reader = `<main id="onespace-mail"><div class="schil">${markup('3')}
    <div class="schil__vlak"><div class="lees"><header class="lees__kop"><h2 class="lees__onderwerp">Atlas</h2></header></div>
    <div class="schil__weergave--agenda"><aside class="zij"></aside></div></div></div></main>
    <script>
      if (!${calendar}) document.querySelector('[data-rail=agenda]').remove()
      const standalone = location.pathname.endsWith('/calendar')
      if (standalone) {
        document.querySelector('[data-rail=mail]').remove()
        document.querySelector('.lees').remove()
        document.querySelector('[data-rail-teller]').remove()
      }
      for (const button of document.querySelectorAll('[data-rail]')) {
        button.onclick = () => {
          document.querySelector('[data-rail][aria-current]')?.removeAttribute('aria-current')
          button.setAttribute('aria-current','page')
          document.body.dataset.mpWeergave = button.dataset.rail
        }
      }
      document.querySelector(standalone ? '[data-rail=agenda]' : '[data-rail=mail]').click()
      window.addEventListener('wp:navigate', e => window.action = e.detail)
    </script>`
  let requests = 0
  try {
    await page.route('**/*', (route) => {
      const path = new URL(route.request().url()).pathname
      if (path === '/layout.js') return route.fulfill({ contentType: 'text/javascript', body: layout })
      if (![home, links.onespace_mail, links.onespace_calendar].includes(path)) return route.abort()
      const current =
        path === home ? 'onespace' : path === links.onespace_calendar ? 'onespace_calendar' : 'onespace_mail'
      if (current === 'onespace_mail') requests++
      const state = { current, links, apps: [], enabled: true, user: 'test', preload: false }
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><meta charset="utf-8"><style>body{--header-height:48px;margin:0}${styles}</style>
        <body id="body-user"><header id="header"><div class="header-start"></div></header>
        <div id="content">${path === home ? '' : reader}</div>
        <script>window._nc_initial_state = new Map([['#initial-state-onespace-navigation',${JSON.stringify(state)}]])</script>
        <script src="/layout.js"></script>`,
      })
    })
    const start = direct
      ? links.onespace_calendar + '#/agenda/week/2026-12-29'
      : home + (hasMail ? '#/mail/message/42' : '#/calendar/week/2026-12-29')
    await page.goto('https://cloud.example.test' + start)
    const mail = page.locator('#wp-rail [data-app=mail]')
    const agenda = page.locator('#wp-rail [data-app=calendar]')
    if (!hasMail || direct) {
      const standalone = direct ? page : page.frameLocator('#wp-stage iframe[data-wp-pane=onespace_calendar]')
      await standalone.locator('.schil__vlak').waitFor({ state: 'attached' })
      await page.locator('#wp-rail [data-app=calendar][aria-current=page]').waitFor()
      assert.equal(await standalone.locator('.schil__rail').isVisible(), false)
      assert.equal(await standalone.locator('body').evaluate(() => location.hash), '#/agenda/week/2026-12-29')
      if (!hasMail) {
        assert.equal(await mail.count(), 0)
        await agenda.press('Control+Shift+Digit1')
        assert.equal(await agenda.getAttribute('aria-current'), 'page')
        assert.equal(requests, 0)
        assert.deepEqual(errors, [])
        return
      }
      await mail.press('Enter')
    }
    const frame = page.frameLocator('#wp-stage iframe[data-wp-pane=onespace_mail]')
    const task = frame.locator('.wp-action-tasks')
    await task.waitFor()
    await page.locator('#wp-rail [data-app=mail][aria-current=page][data-count="3"]').waitFor()
    assert.equal(await frame.locator('.schil__rail').isVisible(), false)
    assert.equal(await frame.locator('#wp-rail').count(), 0)
    if (direct) assert.equal(new URL(page.url()).pathname, links.onespace_calendar)
    else assert.equal(await task.evaluate(() => location.hash), '#/mail/message/42')
    assert.ok(await task.getAttribute('aria-label'))
    const bounds = await mail.boundingBox()
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width)
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 720)
    if (calendar) {
      await agenda.press('Enter')
      await frame.locator('body[data-mp-weergave=agenda]').waitFor()
      assert.equal(await agenda.getAttribute('aria-current'), 'page')
      assert.equal(await frame.locator('.wp-calendar-tools').count(), links.calendar ? 1 : 0)
      await page.evaluate((direct) => {
        location.hash = (direct ? '#onespace/' : '#/') + 'calendar/week/2026-12-29'
      }, direct)
      await page.waitForFunction(
        () => document.querySelector('#wp-stage iframe').contentWindow.location.hash === '#/agenda/week/2026-12-29',
      )
      await mail.press('Enter')
      await frame.locator('body[data-mp-weergave=mail]').waitFor()
    } else {
      assert.equal(await agenda.count(), 0)
      assert.equal(await frame.locator('.wp-calendar-tools').count(), 0)
      await mail.press('Control+Shift+Digit2')
      assert.equal(await mail.getAttribute('aria-current'), 'page')
    }
    assert.equal(requests, 1)
    await task.press('Enter')
    assert.deepEqual(await task.evaluate(() => window.action), {
      app: 'tasks',
      path: 'nieuw',
      draft: { title: 'Atlas' },
    })
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
