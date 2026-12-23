// SPDX-License-Identifier: AGPL-3.0-or-later
// End-to-end through Nextcloud login, permissions, routing, database and appdata.
// Each run only modifies temporary boards created by the run itself.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { connect } from './planner-api-client.mjs'

const owner = await connect('alice')
const editor = await connect('jamie')
const created = new Set()
const title = 'ZZ API test ' + randomUUID()
const path = board => 'boards/' + board.id
let board
const card = id => board.cards.find(c => c.id === id)
const sprint = id => board.sprints.find(s => s.id === id)

async function make(data, who = owner) {
  const { board: b } = await who('boards', data)
  created.add({ id: b.id, who })
  return b
}
async function change(action, data = {}, who = owner, status = 200, version = board.version) {
  const answer = await who(path(board), { version, action, data }, status)
  if (status === 200) {
    board = answer.board
    if (board && version > 0) assert.equal(board.version, version + 1)
    return answer.id
  }
  assert.ok(answer.error)
  return answer
}
async function cleanup() {
  for (const { id, who } of created) {
    const endpoint = 'boards/' + id
    let { board: b } = await who(endpoint)
    if (!b.deleted) {
      b = (await who(endpoint, { action: 'board.update', data: { deleted: true }, version: b.version })).board
    }
    const result = await who(endpoint, { action: 'board.purge', data: {}, version: b.version })
    assert.equal(result.purged, true)
    await who(endpoint, undefined, 404)
  }
}

async function pages() {
  for (const q of ['limit=0', 'limit=101', 'after=bad', 'limit=10&after=wrong', 'limit=1.5']) {
    await owner('boards?' + q, undefined, 400)
  }
  const before = (await editor('boards')).boards.map(item=>item.id).sort()
  const privateIds = new Set()
  for(let n=0;n<10;n++){
    const createdBoard=await make({title:title+' page '+n,template:'kanban'})
    privateIds.add(createdBoard.id)
  }
  const ids=(await owner('boards')).boards.map(item=>item.id).sort()
  for (const [view,limit] of [['',9],['details=1&',2]]) {
    let after=''
    const found=[]
    do {
      const result=await owner('boards?'+view+'limit='+limit+(after?'&after='+after:''))
      assert(result.boards.length>0&&result.boards.length<=limit)
      for (const item of result.boards) {
        assert.equal('cards' in item,Boolean(view))
        found.push(item.id)
      }
      assert.equal(result.next,found.length<ids.length?found.at(-1):null)
      after=result.next
    } while(after)
    assert.deepEqual(found,ids)
  }
  const visible=[]
  let cursor=''
  do {
    const page=await editor('boards?limit=1'+(cursor?'&after='+cursor:''))
    assert.ok(page.boards.every(item=>!privateIds.has(item.id)))
    assert.ok(!page.next||(!privateIds.has(page.next)&&page.next>cursor))
    visible.push(...page.boards.map(item=>item.id))
    cursor=page.next
  } while(cursor)
  assert.deepEqual(visible,before)
  assert.deepEqual(await owner('boards?limit=2&after='+ids.at(-1)),{boards:[],next:null})
  console.log('✓ Planner pagination across database batches, detail fields and hidden boards')
}

async function permissions() {
  const outside = await connect('robin')
  await outside('boards', undefined, [403, 404, 412])
  await owner('boards', undefined, [401, 403, 412], false, false)
  const importPath = 'import/youtrack/boards'
  const unsupported = { url: 'https://tracker.example.invalid', token: 'test-token' }
  const rejected = await owner(importPath, unsupported, 400, true)
  assert.match(rejected.headers.get('cache-control'), /no-store/)
  assert.ok(!(await rejected.text()).includes(unsupported.token))
  await owner(importPath, unsupported, [401, 403, 412], false, false)
  await outside(importPath, unsupported, [403, 404, 412])
  console.log('✓ Group access and required Nextcloud request token')
  board = await make({ title, template: 'scrum' })
  assert.equal(board.version, 1)
  assert.equal(board.role, 'owner')
  assert.equal(board.lists.length, 4)
  assert.ok((await owner('boards')).boards.some(b => b.id === board.id && !('cards' in b)))
  assert.equal((await owner(path(board) + '?since=1')).unchanged, true)
  assert.equal((await owner('people?q=s')).people.length, 0)
  assert.ok((await owner('people?q=jamie')).people.some(p => p.id === 'jamie'))
  assert.ok((await owner('people?q=workspace-test')).people.some(p => p.kind === 'group' && p.id === 'workspace-test'))
  assert.ok(!(await owner('people?q=robin')).people.some(p => p.id === 'robin'))
  await owner(path(board), { version: ['1'], action: 'card.create', data: { title: 'Invalid version' } }, 400)
  await owner(path(board), { version: 1, action: 'card.create', data: 'Invalid' }, 400)
  await owner(path(board), { version: 1, action: ['card.create'], data: {} }, 400)
  await change('member.set', { id: 'robin', kind: 'user', role: 'editor' }, owner, 403)
  await change('member.remove', { id: 'alice' }, owner, 403)
  await change('board.purge', {}, owner, 403)
  await editor(path(board), undefined, 404)
  await editor(path(board) + '?since=1', undefined, 404)
  await change('card.create', { title: 'Forbidden' }, editor, 404)
  assert.ok(!(await editor('boards?details=1')).boards.some(b => b.id === board.id))
  await change('member.set', { id: 'jamie', role: 'viewer' })
  assert.equal((await editor(path(board))).board.role, 'viewer')
  await change('card.create', { title: 'No write access' }, editor, 403)
  await change('board.update', { title: 'Unauthorized' }, editor, 403)
  await change('poker.vote', { roundId: 'secret', value: '5' }, editor, 403, 0)
  await change('member.set', { id: 'workspace-test', kind: 'group', role: 'editor' })
  let shared = (await editor(path(board))).board
  assert.equal(shared.role, 'editor')
  assert.equal(shared.people.find(p => p.id === 'jamie').role, 'editor')
  await change('member.set', { id: 'workspace-test', kind: 'group', role: 'manager' }, editor, 403)
  await change('member.remove', { id: 'workspace-test', kind: 'group' })
  assert.equal((await editor(path(board))).board.role, 'viewer')
  await change('member.set', { id: 'jamie', role: 'manager' })
  await change('member.set', { id: 'workspace-test', kind: 'group', role: 'manager' }, editor, 403)
  await change('member.set', { id: 'jamie', role: 'editor' })
  await change('board.update', { title: 'Unauthorized' }, editor, 403)
  const conflict = await change('board.update', { title: 'Old' }, owner, 409, 1)
  assert.equal(conflict.version, board.version)
  const old = board.version
  const race = (who, name) => who(path(board), {
    action: 'label.create', version: old, data: { title: name }
  }, [200, 409])
  const concurrent = await Promise.all([race(editor, 'Proposal A'), race(owner, 'Proposal B')])
  assert.equal(concurrent.filter(r => r.board).length, 1)
  assert.equal(concurrent.filter(r => r.code === 'changed').length, 1)
  board = (await owner(path(board))).board
  assert.equal(board.version, old + 1)
  assert.equal(board.labels.filter(l => l.title.startsWith('Proposal ')).length, 1)
  console.log('✓ Private boards, sharing, groups, roles and concurrent edit conflicts')
}

async function kanban() {
  const [todo, busy, review, done] = board.lists
  const label = await change('label.create', { title: 'Action', color: '#3F3489' }, editor)
  await change('label.update', { id: label, color: '#1277CE' })
  const otherList = await change('list.create', { title: 'Testing', index: 1 })
  assert.equal(board.lists[1].id, otherList)
  await change('list.update', { id: otherList, deleted: true })
  await change('card.create', { title: 'Deleted list', list: otherList }, editor, 400)
  await change('list.update', { id: otherList, deleted: false, index: 3 })
  await change('card.create', { title: '', list: todo.id }, editor, 400)
  await change('card.create', { title: 'date', due: '2027-02-29' }, editor, 400)
  await change('card.create', { title: 'date', start: '2027-05-01', due: '2027-04-04' }, editor, 400)
  await change('card.create', { title: 'private', assignees: ['robin'] }, editor, 400)
  await change('card.create', { title: 'points', points: -1 }, owner, 400)
  const epic = await change('card.create', { type: 'epic', title: 'Large project', backlog: true })
  const story = await change('card.create', {
    type: 'story', title: 'As a user, I want to sort items', parent: epic, points: 3.5,
    assignees: ['alice', 'jamie'], priority: 'high', labels: [label],
    start: '2027-05-01', due: '2027-05-04', color: '#EA7640',
    checks: [{ text: 'Research' }, { text: 'Implementation', done: true }]
  }, editor)
  const task = await change('card.create', { title: 'Add details', parent: story, status: 'busy', points: 2 })
  const bug = await change('card.create', { type: 'bug', title: 'Fix the issue', parent: epic, status: 'done' })
  const child = await change('card.create', { type: 'subtask', title: 'Small', parent: task, depends: [bug], backlog: true })
  assert.equal(card(story).parent, epic)
  assert.equal(card(story).checks.length, 2)
  assert.equal(card(task).list, busy.id)
  assert.equal(card(bug).list, done.id)
  assert.ok(card(bug).completed > 0)
  await change('card.update', { id: epic, parent: task }, owner, 400)
  await change('card.update', { id: task, parent: bug }, owner, 400)
  await change('card.update', { id: task, depends: [child] })
  assert.equal((await change('card.update', { id: bug, depends: [task] }, editor, 400)).code, 'cycle')
  await change('card.update', { id: bug, status: 'todo' })
  assert.equal(card(bug).list, todo.id)
  assert.equal(card(bug).completed, 0)
  await change('card.move', { id: task, list: done.id, before: '' }, editor)
  assert.equal(card(task).status, 'done')
  await change('card.move', { id: task, list: review.id, before: '' }, editor)
  assert.equal(card(task).status, 'busy')
  await change('list.update', { id: review.id, limit: 1 })
  assert.equal((await change('card.bulk', { ids: [story, bug], patch: { list: review.id } }, owner, 400)).code, 'wip')
  const after = (await owner(path(board))).board
  assert.equal(after.version, board.version)
  assert.equal(after.cards.find(c => c.id === bug).list, todo.id)
  await change('card.move', { id: bug, list: todo.id, before: story })
  assert.ok(board.cards.indexOf(card(bug)) < board.cards.indexOf(card(story)))
  const mine = (await editor('boards?assigned=1')).boards.find(item => item.id === board.id)
  assert.deepEqual(await editor('boards?assigned=1&limit=1'),{boards:[mine],next:null})
  assert.equal(mine.cards.length, 1)
  assert.equal(mine.cards[0].id, story)
  assert.equal(mine.labels[0].id, label)
  assert.equal(mine.lists.length, 1)
  assert.deepEqual(mine.cards[0].assignees, ['jamie'])
  assert.ok(!('poker' in mine) && !('members' in mine) && !('comments' in mine.cards[0]))
  const clone = await change('card.copy', { id: story })
  assert.notEqual(card(clone).checks[0].id, card(story).checks[0].id)
  assert.notEqual(card(clone).number, card(story).number)
  await change('card.bulk', { ids: [clone, bug], patch: { archived: true } })
  await change('card.update', { id: clone, deleted: true })
  await change('card.update', { id: clone, archived: false, deleted: false })
  assert.equal(card(clone).archived, false)
  assert.equal(card(clone).deleted, false)
  await change('label.delete', { id: label })
  assert.equal(card(story).labels.length, 0)
  const comment = await change('comment.create', { cardId: story, text: 'Good question' }, editor)
  await change('comment.update', { cardId: story, id: comment, text: 'Not mine' }, owner, 403)
  await change('comment.update', { cardId: story, id: comment, text: 'Good solution' }, editor)
  assert.equal(card(story).comments[0].user, 'jamie')
  assert.equal(card(story).comments[0].text, 'Good solution')
  await change('comment.delete', { cardId: story, id: comment }, owner)
  assert.equal(card(story).comments.length, 0)
  await change('comment.create', { cardId: story, text: 'Thank you' }, owner)
  console.log('✓ Columns, hierarchy, scheduling, limits, sorting, copying and comments')
  return { story, task }
}

async function sprints(story, task) {
  await change('sprint.create', { title: 'Invalid date range', start: '2027-10-10', end: '2027-09-10' }, owner, 400)
  const first = await change('sprint.create', { title: 'Sprint 1', start: '2027-02-01', end: '2027-02-14' })
  const next = await change('sprint.create', { title: 'Sprint 2' })
  await change('sprint.update', { id: next, goal: 'Finish' })
  await change('card.bulk', { ids: [story, task], patch: { sprint: first } })
  await change('card.update', { id: task, before: story, backlog: false, sprint: first })
  assert.ok(board.cards.indexOf(card(task)) < board.cards.indexOf(card(story)))
  await change('sprint.start', { id: first }, editor)
  await change('sprint.delete', { id: first }, owner, 400)
  await change('sprint.start', { id: next }, owner, 400)
  await change('card.update', { id: story, status: 'done' })
  await change('sprint.close', { id: first, target: next }, editor)
  const report = sprint(first).report
  assert.equal(report.total, 2)
  assert.equal(report.done, 1)
  assert.equal(report.points, 5.5)
  assert.equal(report.donePoints, 3.5)
  assert.equal(card(task).sprint, next)
  assert.equal(card(story).sprint, first)
  await change('sprint.update', { id: first, title: 'No further changes' }, editor, 400)
  await change('card.update', { id: task, sprint: first }, editor, 400)
  await change('card.update', { id: story, points: 8, status: 'todo' })
  assert.equal(card(story).sprint, '')
  assert.equal(card(story).backlog, false)
  assert.equal(card(story).list, board.lists[0].id)
  assert.deepEqual(sprint(first).report, report)
  await change('sprint.delete', { id: next })
  assert.equal(card(task).backlog, true)
  const third = await change('sprint.create', { title: 'Sprint 3' })
  await change('card.update', { id: task, sprint: third })
  assert.equal(card(task).backlog, false)
  await change('sprint.start', { id: third })
  await change('sprint.close', { id: third, target: 'backlog' })
  assert.equal(card(task).backlog, true)
  assert.equal(card(task).sprint, '')
  console.log('✓ Sprint status, rollover, backlog and immutable reports')
}

async function poker(task) {
  const roundId = await change('poker.start', { card: task }, owner)
  await change('poker.reveal', { roundId }, owner, 400)
  await change('poker.vote', { roundId, value: '9876' }, editor, 400, 0)
  const vote = (who, value) => who(path(board), {
    version: 0, action: 'poker.vote', data: { roundId, value, user: 'robin' }
  })
  const oldVersion = board.version
  const [a, b] = await Promise.all([vote(owner, '89'), vote(editor, 'coffee')])
  assert.equal(a.board.poker.mine, '89')
  assert.equal(b.board.poker.mine, 'coffee')
  board = (await owner(path(board))).board
  assert.equal(board.version, oldVersion + 2)
  assert.equal(board.poker.votes.length, 2)
  assert.ok(board.poker.votes.every(v => v.value === null))
  assert.ok(!JSON.stringify(board).includes('"coffee"'))
  const checkEditor = (await editor('boards?details=1')).boards.find(item => item.id === board.id)
  assert.ok(!JSON.stringify(checkEditor).includes('"89"'))
  assert.equal(checkEditor.poker.mine, 'coffee')
  assert.ok(checkEditor.poker.votes.every(v => v.value === null))
  await change('poker.reveal', { roundId }, editor, 403)
  await change('poker.finish', { roundId, points: 5 }, owner, 400)
  await change('poker.vote', { roundId, value: '5' }, editor, 200, 0)
  assert.equal(board.poker.votes.length, 2)
  await change('poker.reveal', { roundId })
  assert.deepEqual(Object.fromEntries(board.poker.votes.map(v => [v.user, v.value])), { alice: '89', jamie: '5' })
  await change('poker.vote', { roundId, value: '1' }, editor, 409, 0)
  const replacement = await change('poker.restart', { roundId })
  assert.notEqual(replacement, roundId)
  assert.equal(board.poker.round, 2)
  assert.equal(board.poker.votes.length, 0)
  await change('poker.vote', { roundId, value: '3' }, editor, 409, 0)
  await change('poker.vote', { roundId: replacement, value: '8' }, editor, 200, 0)
  await change('poker.reveal', { roundId: replacement })
  await change('poker.finish', { roundId: replacement, points: 8 })
  assert.equal(card(task).points, 8)
  assert.equal(board.poker.status, 'finished')
  const last = await change('poker.start', { card: task }, editor)
  await change('poker.vote', { roundId: last, value: '?' }, editor, 200, 0)
  await change('member.set', { id: 'jamie', role: 'viewer' })
  assert.equal(board.poker.host, 'alice')
  assert.equal(board.poker.votes.length, 0)
  await change('poker.cancel', { roundId: last })
  assert.equal(board.poker, null)
  await change('member.set', { id: 'jamie', role: 'editor' })
  console.log('✓ Concurrent votes, privacy, reveal, revoting and saving estimates')
}

async function attachmentsAndCopies(story) {
  const name = 'Notes – team meeting.html'
  const form = new FormData()
  const bytes = Buffer.from([0, 0x3c, 0x61, 0x3e, 0x20, 0x7f, 0xff])
  form.set('version', String(board.version))
  form.set('cardId', story)
  form.set('file', new Blob([bytes], { type: 'text/html' }), name)
  const result = await editor(path(board) + '/files', form)
  board = result.board
  const item = card(story).attachments[0]
  assert.equal(item.name, name)
  assert.equal(item.size, bytes.length)
  assert.equal(item.user, 'jamie')
  const endpoint = path(board) + '/files/' + item.id
  const res = await owner(endpoint, undefined, 200, true)
  assert.match(res.headers.get('content-disposition'), /^attachment/)
  assert.match(res.headers.get('content-type'), /application\/octet-stream/)
  assert.match(res.headers.get('cache-control'), /no-store/)
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), bytes)
  await editor(path(board) + '/files', form, 409)
  const copy = await make({ copyFrom: board.id, title: title + ' copy', withCards: true }, editor)
  assert.equal(copy.owner, 'jamie')
  assert.equal(copy.members.length, 1)
  assert.equal(copy.poker, null)
  assert.ok(copy.cards.every(c => !c.attachments.length && !c.comments.length && !c.assignees.length && !c.sprint))
  await owner(path(copy), undefined, 404)
  await editor(path(copy) + '/files/' + item.id, undefined, 404)
  await change('member.remove', { id: 'jamie' })
  assert.ok(board.cards.every(c => !c.assignees.includes('jamie')))
  await editor(endpoint, undefined, 404)
  await change('file.delete', { id: item.id, cardId: story })
  await owner(endpoint, undefined, 404)
  assert.equal(card(story).attachments.length, 0)
  console.log('✓ Attachments, file contents, private copies and access revocation')
}

async function removeItems(story, task) {
  await change('member.set', { id: 'jamie', role: 'manager' })
  await change('card.purge', { id: story }, owner, 400)
  const before = board.sprints[0].report
  await change('card.update', { id: story, deleted: true })
  await change('card.purge', { id: story }, editor, 403)
  await change('card.purge', { id: story })
  assert.equal(card(story), undefined)
  assert.equal(card(task).parent, '')
  assert.ok(!board.activity.some(entry => entry.card === story))
  const report = board.sprints[0].report
  assert.equal(report.donePoints, before.donePoints)
  assert.equal(report.total, before.total)
  assert.ok(!report.cards.some(c => c.id === story))
  assert.ok(report.cards.some(c => c.title === 'Deleted card'))
  const list = await change('list.create', { title: 'Temporary' })
  const a = await change('card.create', { title: 'Archive', list, archived: true })
  const b = await change('card.create', { title: 'Backlog', list, backlog: true })
  const c = await change('card.create', { title: 'Trash', list, deleted: true })
  await change('card.update', { id: task, depends: [b] })
  await change('poker.start', { card: b })
  const form = new FormData()
  form.set('version', String(board.version))
  form.set('cardId', b)
  form.set('file', new Blob(['Temporary']), 'test.txt')
  const result = await owner(path(board) + '/files', form)
  board = result.board
  const file = path(board) + '/files/' + result.id
  await change('list.purge', { id: list }, owner, 400)
  await change('list.update', { id: list, deleted: true })
  assert.equal(board.poker, null)
  await change('list.purge', { id: list }, editor, 403)
  await change('list.purge', { id: list })
  assert.ok(!board.lists.some(l => l.id === list))
  assert.ok([a, b, c].every(id => !card(id)))
  assert.deepEqual(card(task).depends, [])
  await owner(file, undefined, 404)
  console.log('✓ Permanent removal, dependent cards and historical estimates')
}

async function importAndArchive() {
  const seed = {
    members: [{ id: 'jamie', role: 'manager' }], poker: { votes: [{ user: 'jamie', value: '8' }] },
    lists: [{ id: '123', title: 'New' }],
    labels: [{ id: 'tag-1', title: 'Open' }],
    cards: [
      { id: 'early', type: 'task', list: '123', labels: ['tag-1'], title: 'First', parent: 'later',
        attachments: [{ id: '../extern' }], assignees: ['jamie', 'alice'],
        checks: [{ id: '1', text: 'Done', done: true }],
        comments: [{ user: 'jamie', author: 'Customer', text: 'Good!', created: 1700000000 }] },
      { id: 'later', type: 'story', list: '123', title: 'Second' }
    ]
  }
  const b = await make({ title: title + ' import', seed })
  assert.equal(b.cards[0].parent, 'later')
  assert.equal(b.cards[0].comments[0].user, '')
  assert.ok(b.cards[0].comments[0].imported)
  assert.deepEqual(b.cards[0].assignees, ['alice'])
  assert.deepEqual(b.cards[0].attachments, [])
  assert.equal(b.poker, null)
  await editor(path(b), undefined, 404)
  await owner('boards', { title, seed: { ...seed, cards: [...seed.cards, seed.cards[0]] } }, 400)
  await change('member.set', { id: 'jamie', role: 'editor' })
  await change('board.update', { archived: true })
  await change('card.create', { title: 'Archived' }, editor, 400)
  await change('board.update', { archived: false })
  await change('board.update', { deleted: true })
  await editor(path(board), undefined, 404)
  await change('board.update', { deleted: false })
  assert.equal((await editor(path(board))).board.deleted, false)
  await change('member.set', { id: 'jamie', role: 'manager' })
  await change('board.update', { deleted: true }, editor)
  await change('board.purge', {}, editor, 403)
  console.log('✓ Import with identity protection, archive, trash and restore')
}

async function fullBoard() {
  const cards = Array.from({ length: 5000 }, (_, i) => ({
    id: 'c' + i, title: 'Test card ' + i, list: 'todo', points: 2,
    depends: i > 0 ? ['c' + (i - 1)] : [], assignees: i % 50 === 0 ? ['alice'] : []
  }))
  board = await make({ title: title + ' large', seed: { lists: [{ id: 'todo', title: 'Open' }], cards } })
  assert.equal(board.cards.length, 5000)
  const mine = (await owner('boards?assigned=1')).boards.find(item => item.id === board.id)
  assert.equal(mine.cards.length, 100)
  await change('card.bulk', { ids: cards.slice(0, 250).map(c => c.id), patch: { priority: 'urgent' } })
  assert.equal(board.cards.filter(c => c.priority === 'urgent').length, 250)
  const loop = await change('card.update', { id: 'c0', depends: ['c4999'] }, owner, 400)
  assert.equal(loop.code, 'cycle')
  await change('card.create', { title: 'Another card' }, owner, 413)
  console.log('✓ 5,000 linked cards, 250 cards per request and 100 personal tasks')
}

async function simultaneousFiles() {
  board = await make({ title: title + ' uploads', seed: {
    lists: [{ id: 'todo', title: 'Open' }],
    cards: [{ id: 'c', title: 'Card', list: 'todo' }]
  } })
  await change('member.set', { id: 'jamie', role: 'editor' })
  const blob = new Blob(['é'.repeat(1024 * 1024)])
  const upload = (api, name) => {
    const form = new FormData()
    form.set('version', String(board.version))
    form.set('cardId', 'c')
    form.set('file', blob, name + '.txt')
    return api(path(board) + '/files', form, [200, 409])
  }
  const both = await Promise.all([upload(owner, 'alice'), upload(editor, 'jamie')])
  assert.equal(both.filter(r => r.board).length, 1)
  assert.equal(both.filter(r => r.code === 'changed').length, 1)
  board = (await owner(path(board))).board
  assert.equal(board.cards[0].attachments.length, 1)
  assert.equal(board.cards[0].attachments[0].size, blob.size)
  // A conflict must leave the winning attachment intact and allow a fresh retry.
  const winner = board.cards[0].attachments[0]
  const retry = await (both[0].board ? upload(editor, 'jamie') : upload(owner, 'alice'))
  assert.equal(retry.board.version, board.version + 1)
  const files = retry.board.cards[0].attachments
  assert.deepEqual(files.map(item => item.name).sort(), ['alice.txt', 'jamie.txt'])
  assert.ok(files.some(item => item.id === winner.id && item.size === blob.size))
  console.log('✓ Concurrent first uploads, revision conflict and retry')
}

try {
  await permissions()
  const { story, task } = await kanban()
  await sprints(story, task)
  await poker(task)
  await attachmentsAndCopies(story)
  await removeItems(story, task)
  await importAndArchive()
  await pages()
  await fullBoard()
  await simultaneousFiles()
} finally {
  await cleanup()
}
console.log('✓ Test boards permanently deleted from SQLite')
