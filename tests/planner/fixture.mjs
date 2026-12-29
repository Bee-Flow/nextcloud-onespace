// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

import { url, createPlannerApi } from './api.mjs'
import { createLayoutChecks } from './layout.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (path) => readFileSync(root + path, 'utf8')
const [bundle] = await build({
  root,
  configFile: false,
  plugins: [
    vue(),
    {
      name: 'planner-fixture',
      resolveId(id) {
        if (id === root + 'src/fixture.js') return root + 'src/fixture.js'
      },
      load(id) {
        if (id === root + 'src/fixture.js')
          return `
    import {createApp,h,ref} from 'vue'
    import '@nextcloud/password-confirmation/style.css'
    import Planner from './planner/Planner.vue'
    const path=ref(window.fixturePlannerPath ?? 'atlas/bord')
    window.addEventListener('wp:navigate',e=>{e.preventDefault();path.value=e.detail.path})
    if(document.getElementById('wp-workspace')) createApp({render:()=>h(Planner,{path:path.value,active:true})}).mount('#wp-workspace')`
      },
    },
  ],
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, lib: { entry: 'src/fixture.js', name: 'OneSpacePlanner', formats: ['iife'] } },
})
const font = readFileSync(
  root + 'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
).toString('base64')
const fixtureCSS = bundle.output.find((asset) => asset.fileName.endsWith('.css'))?.source || ''
const css = ['layout', 'shell', 'tasks', 'planner']
  .map((name) => read('onespace/css/' + name + '.css'))
  .concat(fixtureCSS)
  .join('\n')
  .replace('../fonts/source-sans-3-latin-wght-normal.woff2', 'data:font/woff2;base64,' + font)
const english = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))
const axe = read('node_modules/axe-core/axe.min.js')

export async function createWorkspace(browser) {
  const api = createPlannerApi()
  const { errors, requests } = api
  const page = await browser.newPage({
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    locale: 'nl-NL',
    timezoneId: 'UTC',
    viewport: { width: 1440, height: 900 },
  })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  await page.route('**/*', async (route) => {
    const req = route.request()
    if (req.url() === url && req.isNavigationRequest())
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html lang="nl" data-locale="nl_NL"><head data-requesttoken="test" data-user="lotte"><style>
      html,body{height:100%;margin:0;--color-main-background:white;--color-main-text:#20252c}
      @media(prefers-color-scheme:dark){html,body{--color-main-background:#181818;--color-main-text:#ededed;color-scheme:dark}}
      ${css}
      body.wp-assistant-docked{--wp-dock:clamp(352px,27vw,420px)}
      [data-wp-assistant-panel]{position:fixed;right:0;top:var(--header-height);bottom:0;width:var(--wp-dock);background:var(--wp-paper);box-shadow:0 0 0 1px var(--wp-line)}
      </style></head><body class="wp-shell wp-modern"><div id="wp-stage" class="wp-has-view"><div id="wp-workspace"></div></div><aside data-wp-assistant-panel hidden><button>Zijpaneel</button></aside></body></html>`,
      })

    return api.handleRequest(route)
  })
  async function mount(en = false) {
    await page.goto(url)

    const { empty } = api.state
    await page.evaluate(
      ({ messages, empty }) => {
        window.fixturePlannerPath = empty ? '' : 'atlas/bord'
        window.OC = { config: { modRewriteWorking: true } }
        window._oc_webroot = ''
        window._oc_config = { version: '33.0.0', modRewriteWorking: true }
        window.backendAllowsPasswordConfirmation = true
        window._nc_initial_state = new Map([
          ['#initial-state-onespace-home', { user: 'lotte', name: 'Lotte de Boer', creators: [] }],
          [
            '#initial-state-onespace-navigation',
            { user: 'lotte', enabled: true, apps: [], links: { files: '/apps/files/' } },
          ],
          ['#initial-state-onespace-i18n', messages ? { language: 'en', messages } : {}],
        ])
        if (messages) {
          document.documentElement.lang = 'en'
          document.documentElement.dataset.locale = 'en_GB'
        }
      },
      { messages: en ? english : null, empty },
    )
    await page.addScriptTag({ content: bundle.output[0].code })
    await page.addScriptTag({ content: axe })
    await page
      .locator(empty ? '.pl-welcome h2' : '.pl-lane')
      .first()
      .waitFor()
    await page.evaluate(() => document.fonts.ready)
  }
  const main = page.locator('#wp-planner')
  const pop = main.locator('.pl-pop:popover-open')
  const editor = main.locator('.pl-aside[open]')
  const shot = async (name, el = main) => {
    if (process.env.PLANNER_SHOTS) await el.screenshot({ path: process.env.PLANNER_SHOTS + '/' + name + '.png' })
  }
  async function size(width, dock = false, height = 844) {
    await page.setViewportSize({ width, height })
    await page.evaluate((dock) => {
      document.body.classList.toggle('wp-assistant-docked', dock)
      document.querySelector('[data-wp-assistant-panel]').hidden = !dock
    }, dock)
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  }
  const tabs = main.locator('.pl-tabs')
  const nav = async (name) => {
    if (!(await byName(tabs, name).isVisible())) await tabs.locator('.pl-more-views').click()
    await byName(tabs, name).click()
  }
  const byName = (root, name) => root.getByRole('button', { name, exact: typeof name === 'string' })
  const search = main.getByLabel('Zoeken op het bord')

  const layout = createLayoutChecks({ page, main, size })
  return {
    page,
    api,
    errors,
    requests,
    main,
    pop,
    editor,
    shot,
    size,
    mount,
    nav,
    tabs,
    byName,
    search,
    english,
    ...layout,
  }
}
