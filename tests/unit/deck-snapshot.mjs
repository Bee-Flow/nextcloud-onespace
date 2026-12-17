// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deckSnapshot } from '../../src/planner/board/deck-snapshot.js'

function input() {
  const card = {
    id: 11,
    title: 'Review',
    description: '- [x] Read\n- [ ] Respond',
    dependentCards: [{ id: 12 }, 11, 42, 12],
    assignedUsers: [{ participant: { uid: 'me' } }, { participant: { primaryKey: 'peer', displayname: 'Sam' } }],
    labels: [{ id: 9 }, { id: 4 }],
  }
  return {
    detail: { title: 'Project', labels: [{ id: 9, title: 'Support' }] },
    user: 'me',
    source: [
      { id: 2, order: 2, isDoneColumn: true, cards: [{ id: 12, title: 'Closed' }] },
      { id: 1, order: 1, cards: [card, { id: 5, deletedAt: 1 }] },
    ],
    archive: [
      {
        id: 1,
        cards: [
          { ...card, archived: true },
          { id: 13, title: 'Archived' },
        ],
      },
    ],
    withArchived: true,
  }
}

test('Import keeps comments and files aligned with sorted, deduplicated cards', () => {
  const options = input()
  const original = structuredClone(options)
  const { seed, sourceCards, notices } = deckSnapshot(options)
  assert.deepEqual(options, original)
  assert.deepEqual(
    seed.cards.map((c) => c.id),
    ['card11', 'card13', 'card12'],
  )
  assert.deepEqual(
    sourceCards.map((c) => c.id),
    [11, 13, 12],
  )
  assert.equal(seed.cards[1].archived, true)
  assert.equal(seed.cards[2].status, 'done')
  assert.equal(notices.length, 1)
  const [first] = seed.cards
  assert.deepEqual(first.depends, ['card12'])
  assert.deepEqual(first.labels, ['label9'])
  assert.deepEqual(first.assignees, ['me'])
  assert.match(first.description, /Sam/)
  assert.deepEqual(first.checks, [
    { text: 'Read', done: true },
    { text: 'Respond', done: false },
  ])
})

test('Import rejects invalid identifiers and skips archived or deleted rows', () => {
  const options = input()
  options.archive = []
  options.withArchived = false
  options.source[0].cards[0].archived = true
  assert.deepEqual(
    deckSnapshot(options).sourceCards.map((c) => c.id),
    [11],
  )
  options.source[1].id = '../untrusted'
  assert.throws(() => deckSnapshot(options), /ongeldige verwijzing/)
})
