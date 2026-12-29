// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../../../onespace/' + file, import.meta.url), 'utf8')
const messages = Object.assign({}, ...Object.values(JSON.parse(read('translations/en.json'))))
const font = readFileSync(new URL('../../../onespace/fonts/source-sans-3-latin-wght-normal.woff2', import.meta.url))
const css = ['layout', 'home', 'editors'].map((name) => read('css/' + name + '.css')).join('\n')
const site = 'https://onespace.invalid/'
const html = `<!doctype html><html lang="en" data-locale="en_GB">
<head data-requesttoken="test"><title>OneSpace</title><style>
html,body{height:100%;margin:0;--color-main-text:#20252c;--color-main-background:white}
@media(prefers-color-scheme:dark){body{--color-main-text:#ededed;--color-main-background:#181818;color-scheme:dark}}
${css}
</style></head><body class="wp-modern"><main id="wp-workspace"></main></body></html>`

export async function routeEditors(page) {
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url === site) return route.fulfill({ contentType: 'text/html', body: html })
    if (url === site + 'editors.js')
      return route.fulfill({ contentType: 'text/javascript', body: read('js/editors.js') })
    if (url.endsWith('.woff2')) return route.fulfill({ contentType: 'font/woff2', body: font })
    return route.abort()
  })
}

export async function mount(page, kind) {
  await page.goto(site)
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  await page.evaluate(
    async ({ kind, messages }) => {
      window.OC = { config: { modRewriteWorking: true } }
      window._oc_webroot = ''
      window._nc_initial_state = new Map([
        ['#initial-state-onespace-home', { user: 'test', name: 'Designer', editors: {} }],
        [
          '#initial-state-onespace-navigation',
          {
            panel: {
              id: 'example',
              provider: 'example',
              alias: 'example',
              name: 'Example',
              icon: '/icon.svg',
              script: '/apps/example/js/assistant.js?v=1.0',
            },
            apps: [{ id: 'example', app: 'example', href: '/apps/example/' }],
            links: { example: '/apps/example/' },
          },
        ],
        ['#initial-state-onespace-i18n', { language: 'en', messages }],
      ])
      const suffix = { diagrams: 'graphml', whiteboards: 'osboard', photoeditor: 'png' }[kind]
      const items = ['Workshop', 'Studio/Café', 'Research/Café', 'Drafts/Review'].map((base, index) => {
        const path = '/' + base + '.' + suffix
        return { id: index + 1, name: path.split('/').pop(), path, mtime: 1797868800 - index * 86400 }
      })
      window.requests = 0
      window.fetch = async (url, options) => {
        window.requests++
        if (window.fail) return new Response(null, { status: 500 })
        if (window.pauseRetry) {
          window.pauseRetry = false
          await new Promise((resolve) => {
            window.finishRetry = resolve
          })
        }
        if (url.endsWith('/items/recent')) return Response.json({ items })
        if (url.endsWith('/items/shared')) return Response.json({ items: [] })
        if (options.method === 'PROPFIND') {
          const details = url.endsWith('/Budget.graphml')
            ? '<oc:fileid>42</oc:fileid><d:getetag>first</d:getetag>'
            : '<d:resourcetype><d:collection/></d:resourcetype>'
          return new Response(`<d:multistatus xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns">
            <d:response><d:href>${url}</d:href>${details}</d:response></d:multistatus>`)
        }
        if (url.endsWith('/Budget.graphml') && options.method === 'PUT') {
          window.saved = options.body
          return new Response(null, { status: 201, headers: { etag: 'first' } })
        }
        if (url.endsWith('/editors/42/open')) {
          return Response.json({
            id: '42',
            name: 'Budget.graphml',
            path: '/Budget.graphml',
            editable: true,
            shareable: true,
            etag: 'first',
            bytes: window.saved.size,
          })
        }
        throw new Error('Unexpected request')
      }
      const { mount } = await import('/editors.js')
      const editor = mount(document.querySelector('main'), { kind, active: true })
      window.addEventListener('wp:navigate', (event) => {
        event.preventDefault()
        editor.update({ path: event.detail.path })
      })
    },
    { kind, messages },
  )
  await page.locator('.oe-filename').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}
