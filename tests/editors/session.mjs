// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { request } from 'playwright'

const port = Number(process.env.NC_TEST_PORT)
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535 && process.env.OC_PASS)
export const origin = 'http://127.0.0.1:' + port
const token = (html) => html.match(/data-requesttoken="([^"]+)"/)?.[1]

export async function account(user) {
  const client = await request.newContext({ baseURL: origin, maxRedirects: 0 })
  const form = await client.get('/login')
  const login = await client.post('/login', {
    headers: { origin },
    form: { user, password: process.env.OC_PASS, requesttoken: token(await form.text()) },
  })
  assert.ok([302, 303].includes(login.status()), 'Unexpected login response ' + login.status())
  const home = await client.get('/apps/onespace/')
  assert.equal(home.status(), 200, 'Workspace for ' + user)
  const headers = { requesttoken: token(await home.text()), accept: 'application/json' }
  assert.ok(headers.requesttoken)
  const session = await client.post('/apps/onespace/editors/session', { headers })
  assert.equal(session.status(), 200)
  headers['X-OneSpace-Actor'] = (await session.json()).account
  assert.match(headers['X-OneSpace-Actor'], /^[0-9a-f]{64}$/)
  const dav = (filename) => '/remote.php/dav/files/' + user + '/' + encodeURIComponent(filename)
  async function create(filename, content) {
    const put = await client.put(dav(filename), {
      data: content,
      headers: { ...headers, 'If-None-Match': '*', 'Content-Type': 'application/octet-stream' },
    })
    assert.equal(put.status(), 201)
    const check = await client.fetch(dav(filename), {
      method: 'PROPFIND',
      headers: { ...headers, Depth: '0', 'Content-Type': 'application/xml' },
      data: '<d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/></d:prop></d:propfind>',
    })
    const id = (await check.text()).match(/<oc:fileid>(\d+)</)?.[1]
    assert.ok(id)
    return id
  }
  async function share(filename, recipient, permissions) {
    const output = await client.post('/ocs/v2.php/apps/files_sharing/api/v1/shares?format=json', {
      form: { path: '/' + filename, shareWith: recipient, shareType: '0', permissions: String(permissions) },
      headers: { ...headers, 'OCS-APIRequest': 'true' },
    })
    assert.ok(output.ok(), 'Share fixture ' + output.status())
    const body = await output.json()
    return body.ocs.data.id
  }
  async function revoke(id) {
    const output = await client.delete('/ocs/v2.php/apps/files_sharing/api/v1/shares/' + id + '?format=json', {
      headers: { ...headers, 'OCS-APIRequest': 'true' },
    })
    assert.ok(output.ok())
  }
  const route = (id) => '/apps/onespace/editors/' + id
  const open = (id, data = {}) => client.post(route(id) + '/open', { headers, data })
  // Polling for an assertion can intersect the actual write under test.
  // Allow the same busy window as the editor's initial snapshot read.
  async function items(id) {
    for (let attempt = 0; ; attempt++) {
      const response = await open(id, { snapshot: true })
      if (attempt === 2 || ![409, 423].includes(response.status())) {
        assert.equal(response.status(), 200, 'Read the board after a write')
        return JSON.parse((await response.json()).content).items
      }
      await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)))
    }
  }
  const save = (id, revision, content) => client.put(route(id) + '/board', { headers, data: { revision, content } })
  return { client, user, headers, dav, create, share, revoke, route, open, items, save }
}
