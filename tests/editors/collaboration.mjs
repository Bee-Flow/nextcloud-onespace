// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { account } from './session.mjs'
import { createItem } from '../../src/whiteboards/model.js'

// The first sign-in provisions the account in SQLite. Synchronise real writes below.
const users = []
for (const name of ['designer', 'analyst', 'viewer', 'guest']) users.push(await account(name))
const [owner, editor, viewer, guest] = users
const name = 'Sprint ' + Date.now() + '.osboard'
const content = (...items) => JSON.stringify({ version: 1, items })
const note = createItem('note', { text: 'Confirm the launch date' })
const board = content(note)
const other = content(createItem('note', { text: 'Research' }))
const room = { join: true, point: { x: 12, y: -73 }, name: 'Forged name', actor: 'another' }
try {
  const id = await owner.create(name, content())
  const first = await owner.open(id, room)
  assert.equal(first.status(), 200)
  const file = await first.json()
  assert.ok(file.editable && file.shareable && file.revision && file.name === name)
  assert.equal((await editor.open(id, room)).status(), 404)
  const share = await owner.share(name, editor.user, 3)
  await owner.share(name, viewer.user, 1)
  const member = await editor.open(id, room)
  assert.equal(member.status(), 200, 'Shared recipient can open by stable identifier')
  const shared = await member.json()
  assert.equal(shared.editable, true)
  // Same shared file, second account and a valid new CSRF token. A stale tab
  // bound to the first user must not write or broadcast on the second's behalf.
  const switched = { ...editor.headers, 'X-OneSpace-Actor': owner.headers['X-OneSpace-Actor'] }
  assert.equal(
    (
      await editor.client.put(editor.route(id) + '/board', {
        headers: switched,
        data: { revision: file.revision, content: other },
      })
    ).status(),
    401,
  )
  assert.equal((await editor.client.post(editor.route(id) + '/open', { headers: switched, data: room })).status(), 401)
  assert.equal(
    (
      await editor.client.post(editor.route(id) + '/timer', {
        headers: switched,
        data: { action: 'start', seconds: 120 },
      })
    ).status(),
    401,
  )
  assert.equal(shared.revision, file.revision)
  assert.ok(shared.peers.some((p) => p.name === owner.user && p.x === 12 && p.y === -73))
  assert.equal((await (await viewer.open(id)).json()).editable, false)
  assert.equal((await guest.save(id, file.revision, other)).status(), 404)
  assert.equal((await viewer.save(id, file.revision, other)).status(), 403)
  assert.equal((await guest.open(id, room)).status(), 404)
  assert.ok([401, 403, 412].includes((await owner.client.post(owner.route(id) + '/open', { data: room })).status()))
  console.log('Private board, editable share, viewer, outsider, CSRF and server-owned presence')
  const invalid = [
    content({ ...note, html: 'not a supported field' }),
    content(note, note),
    content({ ...note, points: [] }),
    content({ ...note, id: '__proto__' }),
    content({ ...note, text: 'x'.repeat(4001) }),
    '{}',
    '<svg/>',
  ]
  for (const value of invalid) assert.equal((await editor.save(id, file.revision, value)).status(), 422)
  assert.equal((await editor.save(id, file.revision, 'a'.repeat(4194305))).status(), 413)
  const results = await Promise.all([owner.save(id, file.revision, board), editor.save(id, file.revision, other)])
  const codes = results.map((r) => r.status()).sort()
  assert.equal(codes[0], 200, codes.join(','))
  assert.ok([409, 423].includes(codes[1]), codes.join(','))
  const winner = results.findIndex((r) => r.ok())
  const info = await results[winner].json()
  assert.notEqual(info.revision, file.revision)
  const final = await (await editor.open(id)).json()
  assert.equal(info.revision, final.revision)
  const received = await owner.client.get(owner.dav(name), { headers: owner.headers })
  assert.equal(await received.text(), winner === 0 ? board : other)
  assert.equal((await owner.save(id, file.revision, board)).status(), 409)
  const merged = await editor.save(id, final.revision, content(note, createItem('rectangle')))
  assert.equal(merged.status(), 200, 'Can update after merging')
  console.log('Validated board model, concurrent writers, exact readback and retry')
  await editor.open(id, { leave: true })
  assert.ok(!(await (await owner.open(id, room)).json()).peers.some((p) => p.name === editor.user))
  await owner.revoke(share)
  assert.equal((await editor.open(id, room)).status(), 404)
  assert.equal((await editor.save(id, (await merged.json()).revision, other)).status(), 404)
  assert.equal((await owner.open(await owner.create('text-' + Date.now() + '.txt', 'Plain text'))).status(), 404)
  const image = await owner.create('picture-' + Date.now() + '.png', 'fixture')
  assert.equal((await owner.open(image, room)).status(), 404)
  assert.equal((await owner.save(image, 'abc', board)).status(), 422)
  assert.equal((await owner.save(image, file.revision, board)).status(), 404)
  console.log('Share revocation, departure, extension allowlist and unrelated-file protection')
} finally {
  await Promise.all([owner, editor, viewer, guest].map((u) => u.client.dispose()))
}
