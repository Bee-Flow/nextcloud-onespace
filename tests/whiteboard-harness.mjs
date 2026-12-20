// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

const entry = resolve('src/whiteboards/test-entry.js')
const script = `
import { createApp, h, reactive, shallowRef } from 'vue'
import Whiteboard from './Whiteboard.vue'
const api = shallowRef()
const props = reactive(window.initial)
if (props.source != null) props.source = new Blob([props.source])
const events = { patches: [], dirty: [], tasks: [], errors: [], ready: false }
createApp({ render: () => h(Whiteboard, {
  ...props, ref: api,
  onReady: () => { events.ready = true },
  onPatch: patch => events.patches.push(patch),
  onDirty: value => events.dirty.push(value),
  onDraft: value => { events.draft = value },
  onTask: text => events.tasks.push(text),
  onError: message => events.errors.push(message),
  onPointer: point => { events.pointer = point },
  onViewport: view => { events.view = view },
  onUnfollow: () => { events.unfollowed = true },
}) }).mount('#editor')
window.testBoard = { props, events,
  get api() { return api.value },
  snapshot: async () => JSON.parse(await (await api.value.serialize()).text()),
}
`
const read = (file) => readFileSync(file, 'utf8')
const font = readFileSync('onespace/fonts/source-sans-3-latin-wght-normal.woff2').toString('base64')
const layout = read('onespace/css/layout.css').replace(
  '../fonts/source-sans-3-latin-wght-normal.woff2',
  'data:font/woff2;base64,' + font,
)
const dictionary = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))

async function bundle() {
  const [result] = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [
      vue(),
      {
        name: 'whiteboard-test-entry',
        resolveId(id) {
          if (id === entry) return entry
        },
        load(id) {
          if (id === entry) return script
        },
      },
    ],
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, lib: { entry, name: 'WhiteboardTest', formats: ['iife'] } },
  })
  const code = result.output.find((file) => file.type === 'chunk').code
  const css = result.output.find((file) => file.fileName.endsWith('.css')).source
  return { code, css }
}
const { code, css } = await bundle()
export const errors = []
export async function fixture(browser, options = {}) {
  const { width = 1280, height = 780, dark = false, ...props } = options
  const page = await browser.newPage({
    viewport: { width, height },
    serviceWorkers: 'block',
    colorScheme: dark ? 'dark' : 'light',
  })
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(5000)
  const base = 'https://onespace.invalid/'
  const body = `<!doctype html><html lang="en" data-locale="en"><head data-requesttoken="test"><title>Whiteboard</title>
  <style>body{margin:0;--color-main-text:${dark ? '#dedede' : '#242424'};--color-main-background:${dark ? '#171717' : '#fff'}}
  #editor{height:100vh;display:flex;flex-direction:column}${layout}${css}</style></head>
  <body class="wp-modern" data-theme-${dark ? 'dark' : 'light'}><main id="editor"></main></body></html>`
  await page.route(/^https?:/i, (route) =>
    route.request().url() === base ? route.fulfill({ contentType: 'text/html', body }) : route.abort(),
  )
  await page.goto(base)
  await page.evaluate(async () => {
    await document.fonts.load('600 18px "Source Sans 3"')
  })
  await page.evaluate(
    ({ props, messages }) => {
      window.initial = { filename: 'Planning.osboard', actor: 'alice', active: true, ...props }
      window._nc_initial_state = new Map([['#initial-state-onespace-i18n', { language: 'en', messages }]])
    },
    { props, messages: dictionary },
  )
  await page.addScriptTag({ content: code })
  await page.waitForFunction(() => window.testBoard?.events.ready || window.testBoard?.events.errors.length)
  return page
}
export const button = (page, name) => page.getByRole('button', { name, exact: true })
export const state = (page) => page.evaluate(() => window.testBoard.snapshot())
export const command = (page, name, args) =>
  page.evaluate(([name, args]) => window.testBoard.api.execute('board.' + name, args), [name, args])
