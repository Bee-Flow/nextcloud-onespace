// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { installNextcloud, installSampleApps } from './mock-nextcloud.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (file) => readFileSync(join(root, file), 'utf8')
const css =
  ['layout', 'shell', 'topbar', 'home', 'tasks', 'planner', 'bookings']
    .map((name) => read('onespace/css/' + name + '.css'))
    .join('\n') + '\nbody.wp-shell.wp-assistant-docked {--wp-dock:380px} ' // Test the workspace with any docked panel.
const english = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))

async function bundle(name) {
  const [result] = await build({
    configFile: false,
    root,
    logLevel: 'error',
    plugins: [vue()],
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, lib: { entry: 'src/' + name + '.js', name: 'OneSpace', formats: ['iife'] } },
  })
  return result.output[0].code
}

function workspaceHtml(lang, dark) {
  return `<!doctype html>
<html lang="${lang}" data-locale="${lang}">
<head data-requesttoken="test">
  <title>OneSpace</title>
  <style>
    html,body {height:100%;margin:0;overflow:hidden}
    * {box-sizing:border-box}
    #header {position:fixed;inset:0 0 auto;height:var(--header-height);display:flex}
    body {--color-main-text:${dark ? '#dedede' : '#242424'};--color-main-background:${dark ? '#171717' : '#fff'}}
    ${css}
  </style>
</head>
<body id="body-user" data-theme-${dark ? 'dark' : 'light'}>
  <header id="header"><div class="header-start"></div><div class="header-end"></div></header>
  <div id="content"><div id="wp-workspace"></div></div>
</body>
</html>`
}

// Build both real entry points once. Each call to fixture gets a new page
// with isolated storage, its own mock data and no external network requests.
export async function createWorkspace(browser) {
  const [layout, home] = await Promise.all(['layout', 'home'].map(bundle))
  const errors = []

  async function fixture({ width, lang = 'en', dark = false, sample = false, time, pins, native, davOnly = false }) {
    const page = await browser.newPage({
      serviceWorkers: 'block',
      viewport: { width, height: 820 },
      locale: lang,
      timezoneId: 'Europe/Amsterdam',
      colorScheme: dark ? 'dark' : 'light',
      reducedMotion: 'reduce',
    })
    if (time) await page.clock.setFixedTime(new Date(time))
    page.setDefaultTimeout(5000)
    page.on('pageerror', (e) => errors.push(e.message))
    const body = workspaceHtml(lang, dark)
    const base = 'https://onespace.invalid' + (native?.path || '/apps/onespace/')
    await page.route('**/*', (route) =>
      route.request().url() === base ? route.fulfill({ contentType: 'text/html', body }) : route.abort(),
    )
    if (sample)
      await page.route('https://onespace.invalid/apps/example/js/assistant.js?v=1.0', (route) =>
        route.fulfill({
          contentType: 'text/javascript',
          body: read('tests/workspace/sample-panel.mjs'),
        }),
      )
    await page.goto(base)
    await page.evaluate(installNextcloud, { lang, messages: lang === 'nl' ? {} : english })
    if (davOnly) {
      await page.evaluate(() => {
        const { links } = window._nc_initial_state.get('#initial-state-onespace-navigation')
        delete links.calendar
        links.onespace_calendar = '/apps/onespace/calendar'
      })
    }
    if (native) {
      await page.evaluate(({ current, title }) => {
        window._nc_initial_state.get('#initial-state-onespace-navigation').current = current
        document.title = title
      }, native)
      await page.addScriptTag({ content: layout })
      return page
    }
    if (sample) await page.evaluate(installSampleApps)
    if (pins) await page.evaluate((ids) => localStorage.setItem('wp-pinned::test', JSON.stringify(ids)), pins)
    await page.addScriptTag({ content: layout })
    await page.addScriptTag({ content: home })
    await page.locator('.wp-table').waitFor()
    return page
  }

  return { fixture, errors }
}
