// SPDX-License-Identifier: AGPL-3.0-or-later
// Exercise a real web session. A basic-auth request can be redirected to login.
import assert from 'node:assert/strict'
import { request } from 'playwright'
import { installedFiles } from './installed-files.mjs'

const port = Number(process.env.NC_TEST_PORT)
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535)
const origin = 'http://127.0.0.1:' + port
const password = process.env.OC_PASS
assert.ok(password)
const token = html => html.match(/data-requesttoken="([^"]+)"/)?.[1]

async function check(user, allowed) {
  const client = await request.newContext({ baseURL: origin, maxRedirects: 0 })
  try {
    const form = await client.get('/login')
    const login = await client.post('/login', {
      headers: { origin },
      form: { user, password, requesttoken: token(await form.text()) },
    })
    assert.ok([302, 303].includes(login.status()), 'Unexpected login response')
    const files = await client.get('/apps/files/')
    assert.equal(files.status(), 200)
    const page = await files.text()
    assert.equal(page.includes('/onespace/js/layout.js'), allowed, 'Files integration')
    assert.equal(page.includes('/onespace/js/file-actions.js'), allowed, 'Native Files actions')
    const home = await client.get('/apps/onespace/')
    const body = await home.text()
    assert.equal(body.includes('id="wp-workspace"'), allowed, 'Workspace mount')
    assert.equal(body.includes('/onespace/js/home.js'), allowed, 'Workspace script')
    assert.ok(!body.includes('/onespace/js/file-actions.js'), 'Files actions stay in Files')
    const headers = { requesttoken: token(page), accept: 'application/json' }
    for (const path of ['items/recent', 'planner/boards']) {
      const result = await client.get('/apps/onespace/' + path, { headers })
      if (allowed) {
        assert.equal(result.status(), 200, path)
        assert.ok(await result.json())
      } else {
        assert.ok([401, 403, 404, 412].includes(result.status()), path + ' ' + result.status())
      }
    }
    if (allowed) {
      assert.equal(home.status(), 200)
      await installedFiles(client, origin, headers.requesttoken)
      const safari = await client.get('/apps/onespace/', { headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15'
      } })
      assert.match(await safari.text(), /rel="manifest" href="\/core\/img\/manifest.json"/)
      assert.ok((await client.get('/core/img/manifest.json')).ok())
    } else {
      assert.ok([401, 403, 404, 412].includes(home.status()), 'Workspace access')
    }
    console.log(user, allowed ? 'can open the workspace and API' : 'has no workspace access')
  } finally {
    await client.dispose()
  }
}

if (process.argv.includes('--disabled')) {
  await check('member', false)
} else {
  const guest = await request.newContext({ baseURL: origin, maxRedirects: 0 })
  assert.equal((await guest.get('/apps/onespace/items/recent')).status(), 401)
  await guest.dispose()
  await check('member', true)
  await check('outside', false)
}
