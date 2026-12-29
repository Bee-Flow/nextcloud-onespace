// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

const root = new URL('../../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8')
const origin = 'https://onespace.invalid'
const api = '/apps/onespace'
const settingsPath = '/settings/admin/onespace'
export const password = 'synthetic-nextcloud-password'
export const expectedAuth = 'Basic ' + Buffer.from('admin:' + password).toString('base64')
export const trackers = {
  configured: 'https://server.example.test/youtrack',
  shared: 'https://shared.example.test/youtrack',
  managed: 'https://managed.example.test/youtrack',
  added: 'https://new.example.test/youtrack',
  rejected: 'https://invalid.example.test/youtrack',
}
const extension = {
  id: 'onespace_beeflow',
  name: 'Bee Flow',
  version: null,
  enabled: false,
  writable: true,
  managed: false,
  service: 'Bee Flow',
  groups: [],
  previousGroups: [],
  suggested: [],
  repository: 'Bee-Flow/OneSpace',
  dependency: 'connector',
  revision: '1',
}
const english = Object.assign({}, ...Object.values(JSON.parse(read('onespace/translations/en.json'))))
const [bundle] = await build({
  root: fileURLToPath(root),
  configFile: false,
  plugins: [vue()],
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    write: false,
    lib: { entry: fileURLToPath(new URL('src/extensions.js', root)), name: 'OneSpaceExtensions', formats: ['iife'] },
  },
})
const styles = bundle.output.find((file) => file.type === 'asset' && file.fileName.endsWith('.css')).source
const script = bundle.output.find((file) => file.type === 'chunk').code

export async function openSettings(browser, width, { anchor = '', failGroups = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: 'block' })
  page.setDefaultTimeout(7500)
  const errors = []
  const searches = []
  const changes = []
  const confirmations = []
  const managed = new Set([trackers.shared, trackers.managed])
  const addresses = () => [
    { url: trackers.configured, managed: false },
    { url: trackers.shared, managed: managed.has(trackers.shared), configured: managed.has(trackers.shared) },
    ...[...managed].filter((url) => url !== trackers.shared).map((url) => ({ url, managed: true })),
  ]
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/*', async (route) => {
    const req = route.request()
    const { pathname, searchParams } = new URL(req.url())
    if (pathname === settingsPath) {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html lang="en"><head data-requesttoken="test" data-user="admin">
          <title>OneSpace settings</title><style>body{margin:0;font:16px sans-serif}${styles}</style></head>
          <body><main id="onespace-extensions"></main></body></html>`,
      })
    }
    if (pathname === '/favicon.ico') return route.fulfill({ status: 204 })
    if (pathname === api + '/extensions') return route.fulfill({ json: [extension] })
    if (pathname === api + '/extensions/onespace_beeflow/check') return route.fulfill({ json: { version: '1.2.0' } })
    if (pathname === api + '/extensions/groups') {
      const query = searchParams.get('search')
      const firstAttempt = !searches.includes(query)
      searches.push(query)
      if (failGroups && query && firstAttempt) {
        return route.fulfill({ status: 400, json: {} })
      }
      return route.fulfill({ json: [{ id: 'pilot', label: 'Pilot' }] })
    }
    if (pathname === '/login/confirm' && req.method() === 'POST') {
      confirmations.push(req.postDataJSON())
      return route.fulfill({ json: { lastLogin: 1777777777 } })
    }
    if (pathname === api + '/planner/youtrack/addresses') {
      if (req.method() === 'GET') return route.fulfill({ json: { addresses: addresses() } })
      const { url, allow } = req.postDataJSON()
      changes.push({ url, allow, authorization: (await req.allHeaders()).authorization })
      if (url === trackers.rejected) {
        return route.fulfill({ status: 422, json: { code: 'youtrack_invalid_address' } })
      }
      if (allow) managed.add(url)
      else managed.delete(url)
      return route.fulfill({ json: { approved: allow || url === trackers.shared, addresses: addresses() } })
    }
    errors.push(req.method() + ' ' + pathname)
    return route.abort()
  })
  await page.goto(origin + settingsPath + anchor)
  await page.evaluate((messages) => {
    window.OC = { config: { modRewriteWorking: true } }
    window._oc_config = { version: '33.0.0', modRewriteWorking: true }
    window._oc_webroot = ''
    window.backendAllowsPasswordConfirmation = true
    window._nc_initial_state = new Map([['#initial-state-onespace-extensions', { language: 'en', messages }]])
  }, english)
  await page.addScriptTag({ content: script })
  return { page, errors, searches, changes, confirmations }
}

export const axeSource = read('node_modules/axe-core/axe.min.js')
