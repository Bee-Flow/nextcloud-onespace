// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { account } from './session.mjs'
import { createItem } from '../../src/whiteboards/model.js'
import { boardWrite, changedItems } from '../../src/editors/board-transfer.js'

// Exercise both directions with independent accounts. Measure the JSON body,
// excluding HTTP headers, encryption and any transport-level compression.
const owner = await account('designer')
const member = await account('analyst')
const viewer = await account('viewer')
const file = 'Roadmap ' + Date.now() + '.osboard'
const base = Array.from({ length: 500 }, (_, index) =>
  createItem('note', { id: 'tile' + index, text: 'Workshop topic ' + index + ' · timeline', x: index * 180 }),
)
const whole = (items) => JSON.stringify({ version: 1, items })
const length = (result) => Buffer.byteLength(JSON.stringify(result))
const one = base.slice()
one[17] = { ...one[17], text: 'Add a new milestone 🗓️' }
const two = one.slice(1)
two[4] = { ...two[4], votes: { guest: true } }
two.push(createItem('ellipse'))
const put = (user, id, data) => user.client.put(user.route(id) + '/board', { headers: user.headers, data })
try {
  const id = await owner.create(file, whole(base))
  await owner.share(file, member.user, 3)
  await owner.share(file, viewer.user, 1)
  const { revision } = await (await member.open(id)).json()
  const body = { revision, ...boardWrite(base, one) }
  const fullSize = length({ revision, content: whole(one) })
  assert.ok(body.changes && length(body) < fullSize / 100)
  assert.equal((await put(viewer, id, body)).status(), 403)
  for (const patch of [
    { upserts: [], deletes: ['absent'] },
    { upserts: [base[0]], deletes: [base[0].id] },
    { upserts: [base[0], base[0]], deletes: [] },
    { upserts: [{ ...base[0], type: 'script' }], deletes: [] },
    { upserts: [], deletes: ['__proto__'] },
    { upserts: base.slice(0, 200), deletes: [] },
  ]) {
    assert.equal((await put(owner, id, { revision, changes: JSON.stringify(patch) })).status(), 422)
  }
  assert.equal((await put(owner, id, { ...body, content: whole(one) })).status(), 422)
  assert.equal((await put(owner, id, { revision, changes: 'x'.repeat(192 * 1024 + 1) })).status(), 413)
  const saved = await put(owner, id, body)
  assert.equal(saved.status(), 200)
  const next = await saved.json()
  assert.notEqual(next.revision, revision)
  assert.equal((await put(member, id, body)).status(), 409)
  const options = { snapshot: true, since: revision, changes: true }
  const update = await (await member.open(id, options)).json()
  assert.ok(!update.content && update.changes)
  assert.deepEqual(changedItems(base, update.changes), one)
  const normal = await (await member.open(id, { snapshot: true, since: revision })).json()
  assert.deepEqual(JSON.parse(normal.content).items, one)
  assert.ok(length(update) < length(normal) / 100)
  console.log(
    '500 notes, one edit. Request',
    length(body),
    'vs',
    fullSize,
    'bytes, response',
    length(update),
    'vs',
    length(normal),
    'bytes.',
  )
  const savedTwo = await put(member, id, { revision: next.revision, ...boardWrite(one, two) })
  assert.equal(savedTwo.status(), 200)
  const latest = await (await viewer.open(id, options)).json()
  assert.deepEqual(changedItems(base, latest.changes), two)
  assert.equal(latest.revision, (await savedTwo.json()).revision)
  const loaded = await (await owner.open(id, { snapshot: true })).json()
  assert.deepEqual(JSON.parse(loaded.content).items, two)
  const idle = await (await viewer.open(id, { ...options, since: latest.revision })).json()
  assert.ok(!idle.content && !idle.changes)
  const fallback = await (await owner.open(id, { ...options, since: 'f'.repeat(64) })).json()
  assert.equal(fallback.content, loaded.content)
  assert.equal((await owner.save(id, latest.revision, whole([one[0]]))).status(), 200)
  const other = await (await member.open(id, options)).json()
  assert.deepEqual(JSON.parse(other.content).items, [one[0]])
  console.log(
    'Two revisions, new object, removal, vote, stale write, old clients, snapshot fallback and full replacement',
  )
} finally {
  for (const user of [owner, member, viewer]) await user.client.dispose()
}
