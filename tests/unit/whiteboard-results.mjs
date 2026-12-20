// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createItem } from '../../src/whiteboards/model.js'
import { outside, rankedIdeas, resultsCsv, shownIdeas } from '../../src/whiteboards/results.js'

const frame = createItem('frame', { id: 'discovery', text: 'Research', x: -40, y: -40, w: 800, h: 600 })
const idea = (text, x, y, votes = {}) => createItem('note', { x, y, text, votes })
const a = idea('Interview customers', 0, 0, { actorA: true, actorB: true })
const b = idea('Try a new layout', 210, 0, { actorB: true, actorC: true })
const c = idea('Design a prototype', 210, 205, { actorA: true })
const d = idea('Open a pilot', 0, 205)
const partial = idea('Outside the frame', 744, 0)
const discussion = createItem('comment', {
  text: 'Private discussion',
  parent: null,
  by: 'secretID',
  author: 'Person',
  resolved: false,
  at: 1,
  votes: { actorD: true },
})
const entries = [frame, discussion, c, b, d, a, partial, idea('   ', 0, 0)]

test('ranking is deterministic across peers and gives equal scores equal ranks', () => {
  const results = rankedIdeas(entries, [frame], '', 'actorA')
  assert.deepEqual(
    results.map((item) => item.rank),
    [1, 1, 3, null, null],
  )
  assert.deepEqual(
    results.map((item) => item.tied),
    [true, true, false, false, false],
  )
  assert.deepEqual(
    results.map((item) => item.mine),
    [true, false, true, false, false],
  )
  assert.deepEqual(rankedIdeas([...entries].reverse(), [frame], '', 'actorA'), results)
  assert.equal(results[0].title, a.text)
  assert.doesNotMatch(JSON.stringify(results), /secretID|Private discussion|actorA|actorB/)
  assert.deepEqual(shownIdeas(results, '  prototype   ', true), { rows: [results[2]], total: 1, mine: 1, maximum: 2 })
  assert.equal(shownIdeas(results, '', false).total, 5)
  assert.equal(shownIdeas(results, '', true).rows.length, 3)
})

test('filters require full frame containment and missing frames never leak unrelated results', () => {
  assert.equal(rankedIdeas(entries, [frame], frame.id, 'viewer').length, 4)
  assert.deepEqual(
    rankedIdeas(entries, [frame], outside, 'viewer').map((item) => item.title),
    [partial.text],
  )
  assert.equal(rankedIdeas(entries, [], frame.id, 'viewer'), null)
  assert.equal(rankedIdeas(entries, [], outside, 'viewer'), null)
  assert.deepEqual(shownIdeas(null, '', false).rows, [])
  const votedShape = createItem('rectangle', { text: 'Shipped', votes: { actorA: true } })
  assert.equal(rankedIdeas([votedShape], [], '', 'viewer')[0].sticky, false)
  assert.equal(rankedIdeas([votedShape], [], '', 'viewer')[0].title, 'Shipped')
})

test('CSV exports only selected data and quotes untrusted spreadsheet text safely', () => {
  const labels = ['=1+1', '\t+1', '\r\n-1', ' @price', '\u200B=1', '＝3', 'A, "quoted"\nline']
  const rows = labels.map((title, i) => ({
    title,
    rank: i === 6 ? null : i + 1,
    score: i,
    id: 'internal',
    actor: 'ignoreMe',
    mine: true,
  }))
  const csv = resultsCsv(rows)
  assert.equal(csv.charCodeAt(0), 0xfeff)
  assert.doesNotMatch(csv, /ignoreMe|internal|true/)
  const lines = csv.trim().split('\r\n')
  assert.equal(lines.length, 8)
  for (const line of lines.slice(1, 7)) assert.match(line, /^"\d+","'/)
  assert.equal(lines[7], '"","A, ""quoted"" line","6"')
  const filtered = shownIdeas(rankedIdeas(entries, [frame], frame.id, 'actorA'), 'design', true).rows
  const report = resultsCsv(filtered)
  assert.match(report, /"3","Design a prototype","1"/)
  assert.doesNotMatch(report, /secretID|actorA|actorB|Private discussion|Outside the frame|Try a new layout/)
})
