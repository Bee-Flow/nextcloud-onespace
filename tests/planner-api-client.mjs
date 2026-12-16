// SPDX-License-Identifier: AGPL-3.0-or-later
import { readFileSync } from 'node:fs'

// Only use disposable accounts from the isolated Nextcloud created by the test.
export async function connect(user) {
  if (!['lotte', 'sanne', 'robin'].includes(user)) throw new Error('Unknown test account')
  const dir = process.env.PLANNER_API_TESTDIR || ''
  if (!/^\.test\/isolated-planner\.[a-zA-Z0-9]+$/.test(dir)) throw new Error('Invalid test directory')
  const port = Number(readFileSync(dir+'/port','utf8').trim())
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid test port')
  const password = readFileSync(dir+'/'+user+'-pass','utf8').trim()
  const origin = 'http://127.0.0.1:' + port
  const app = origin + '/apps/onespace/'
  const cookies = new Map()
  const token = html => html.match(/data-requesttoken="([^"]+)"/)?.[1]
  function remember(response) {
    for (const header of response.headers.getSetCookie()) {
      const pair = header.split(';')[0]
      cookies.set(pair.split('=')[0], pair)
    }
    return [...cookies.values()].join('; ')
  }
  const login = await fetch(origin + '/login', { redirect: 'manual' })
  const formToken = token(await login.text())
  if (!formToken) throw new Error('Geen inlogformulier op ' + origin)
  const session = await fetch(origin + '/login', {
    method: 'POST', headers: { cookie: remember(login), origin }, redirect: 'manual',
    body: new URLSearchParams({ user, password, requesttoken: formToken })
  })
  const page = await fetch(user === 'robin' ? origin + '/apps/files/' : app, { headers: { cookie: remember(session) }, redirect: 'manual' })
  const requesttoken = token(await page.text())
  if (!page.ok || !requesttoken) throw new Error('Kan niet aanmelden als ' + user + ' (' + page.status + ')')
  const cookie = remember(page)
  return async function api(endpoint, payload, expected = 200, binary = false, token = true) {
    const headers = { cookie, accept: 'application/json' }
    if (token) headers.requesttoken = requesttoken
    let body
    if (payload instanceof FormData) {
      body = payload
    } else if (payload !== undefined) {
      headers['content-type'] = 'application/json'
      body = JSON.stringify(payload)
    }
    const result = await fetch(app + 'planner/' + endpoint, {
      method: body === undefined ? 'GET' : 'POST',
      headers, body, redirect: 'manual'
    })
    if (binary && result.status === expected) return result
    const text = await result.text()
    let json
    try { json = JSON.parse(text) } catch { /* hide HTML login and error pages */ }
    const statuses = Array.isArray(expected) ? expected : [expected]
    if (!json || !statuses.includes(result.status)) {
      throw new Error(user + ' ' + endpoint + ' ' + (payload?.action || '') + ' verwacht ' + expected + ', ontvangen ' +
        result.status + ' ' + (json?.error || json?.message || 'ongeldig antwoord'))
    }
    return json
  }
}
