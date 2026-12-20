// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { account } from './session.mjs'
import { createItem } from '../../src/whiteboards/model.js'

const members = []
for (const user of ['designer', 'analyst', 'viewer', 'guest']) members.push(await account(user))
const [owner, editor, viewer, guest] = members
const file = 'Standup ' + Date.now() + '.osboard'
const note = createItem('note', { text: 'Agreed' })
const pin = createItem('comment', {
  text: 'Confirm this approach',
  by: 'reviewer',
  author: 'Casey',
  parent: null,
  resolved: false,
  at: 1,
})
const reply = { ...pin, id: 'reply', parent: pin.id, by: 'analyst', text: 'Approved' }
const arrow = createItem('arrow', { from: note.id, to: pin.id })
const body = (...items) => JSON.stringify({ version: 1, items })
const original = body(note, pin, reply, arrow)
try {
  const id = await owner.create(file, original)
  await owner.share(file, editor.user, 3)
  await owner.share(file, viewer.user, 1)
  const state = async (user, options = {}) => await (await user.open(id, { join: true, ...options })).json()
  const position = { x: 83.25, y: 7, zoom: 1.75 }
  const initial = await state(owner, { present: position, snapshot: true })
  assert.ok(initial.live, 'Test installation needs shared cache support')
  assert.equal(initial.content, original)
  const joined = await state(editor, { present: { ...position, zoom: 6 } })
  assert.deepEqual(joined.peers.find((p) => p.name === owner.user).view, { ...position, x: 83.3 })
  await state(viewer, { present: position })
  const room = await state(owner, { snapshot: true, since: initial.revision })
  assert.ok(room.peers.every((peer) => peer.view === null))
  assert.equal(room.content, undefined)
  const sized = { ...position, width: 1350, height: 720 }
  await state(editor, { present: { ...sized, other: 'ignored' } })
  await state(viewer, { present: sized })
  const roster = (await state(owner)).peers
  assert.deepEqual(roster.find((p) => p.name === editor.user).view, { ...sized, x: 83.3 })
  assert.equal(roster.find((p) => p.name === viewer.user).view, null)
  for (const invalid of [{ width: 800 }, { width: 65537, height: 600 }, { width: 800, height: -8 }]) {
    await state(editor, { present: { ...position, ...invalid } })
    const seen = (await state(viewer)).peers.find((p) => p.name === editor.user)
    assert.deepEqual(seen.view, { ...position, x: 83.3 })
  }
  const timer = (user, action, seconds = 0, revision = '') =>
    user.client.post(user.route(id) + '/timer', { data: { action, seconds, revision }, headers: user.headers })
  for (const [member, expected] of [
    [viewer, 403],
    [guest, 404],
  ])
    assert.equal((await timer(member, 'start', 60)).status(), expected)
  assert.equal((await timer(owner, 'start', 9999)).status(), 422)
  assert.equal((await timer(owner, 'start', 120)).status(), 200)
  const started = (await state(viewer)).timer
  assert.ok(started.running && started.remaining > 100 && started.remaining <= 120)
  assert.equal((await timer(editor, 'start', 30)).status(), 409)
  assert.equal((await timer(editor, 'pause', 0, started.revision)).status(), 200)
  const paused = (await state(owner)).timer
  assert.equal(paused.running, false)
  assert.equal((await timer(editor, 'stop', 0, started.revision)).status(), 409)
  assert.equal((await timer(editor, 'resume', 0, paused.revision)).status(), 200)
  const playing = (await state(viewer)).timer
  assert.ok(playing.running)
  assert.equal((await timer(owner, 'stop', 0, playing.revision)).status(), 200)
  assert.equal((await state(editor)).timer, null)
  console.log('Presenter permission, viewport bounds, read-only clock, stale timer and pause/resume/stop')
  const invalid = [
    { ...pin, parent: pin.id },
    { ...pin, at: -1 },
    { ...reply, author: 'x'.repeat(101) },
    { ...arrow, from: arrow.id },
  ]
  for (const value of invalid) assert.equal((await editor.save(id, initial.revision, body(value))).status(), 422)
  let current = initial
  const loop = Number(process.env.EDITOR_RACES) || 8
  for (let iteration = 0; iteration < loop; iteration++) {
    const item = (k) => body({ ...note, text: k + String(iteration).padStart(6, '0') }, pin, reply, arrow)
    // Same byte length, often the same timestamp and inode. Only one write may commit.
    const data = [item('A'), item('B')]
    const responses = await Promise.all([
      owner.save(id, current.revision, data[0]),
      editor.save(id, current.revision, data[1]),
    ])
    const codes = responses.map((response) => response.status()).sort()
    assert.equal(codes[0], 200, codes.join(','))
    assert.ok([409, 423].includes(codes[1]), codes.join(','))
    const winner = responses.findIndex((response) => response.ok())
    const next = await responses[winner].json()
    assert.notEqual(current.revision, next.revision)
    assert.notEqual(current.etag, next.etag)
    assert.equal((await editor.save(id, current.revision, data[1 - winner])).status(), 409)
    const actual = await state(viewer, { snapshot: true, since: current.revision })
    assert.equal(actual.content, data[winner])
    assert.equal(actual.revision, next.revision)
    assert.equal(actual.etag, next.etag)
    current = next
  }
  console.log(
    loop + ' pairs of concurrent same-size edits, stale retries, linked objects, comments and snapshot readback',
  )
} finally {
  await Promise.all(members.map((member) => member.client.dispose()))
}
