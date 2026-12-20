// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileFilter, fileMatches } from '../../src/home/file-filter.js'
import { fileId } from '../../src/shared/file-id.js'
import { taskDraft } from '../../src/shared/task-draft.js'
import { taskFileUrl } from '../../src/tasks/file-url.js'
import { parseTask, serializeTask } from '../../src/tasks/ical.js'

test('Home matches words in any order across the name and folder, regardless of case and accents', () => {
  const file = { name: 'Café notes.md', path: '/Project Atlas/Café notes.md' }
  assert.equal(fileFilter('  Cafe   ATLAS   ')(file), true)
  assert.equal(fileFilter('Café  budget')(file), false)
  assert.equal(fileFilter(' \t ')(file), true)
  assert.equal(fileFilter('a+b')({ name: 'a+b.ods' }), true)
  assert.equal(fileFilter('travel')({ name: 'TRAVEL', path: '/Receipts' }), true)
})

test('File search keeps valid unique references, without provider URLs or hidden paths', () => {
  const match = (fileId, path, title = 'Plan') => ({
    title,
    resourceUrl: 'https://outside.invalid',
    thumbnailUrl: 'https://outside.invalid/thumb',
    attributes: { fileId, path },
  })
  const folder = { ...match(34, '/Work/Plan'), icon: 'icon-folder' }
  const first = fileMatches([
    folder,
    null,
    {},
    match(1, '/.cache/Plan'),
    match(2, '../Plan'),
    match(3, '/Other'),
    match(-7, '/Plan'),
  ])
  assert.deepEqual(first, [{ id: '34', path: '/Work/Plan', name: 'Plan', folder: true }])
  assert.deepEqual(fileMatches([folder, match('1234567890123456789', '/Plan')], first), [
    ...first,
    { id: '1234567890123456789', path: '/Plan', name: 'Plan', folder: false },
  ])
})

test('Only a short single-line title and an internal file identifier can enter a task draft', () => {
  assert.deepEqual(
    taskDraft({ title: ' Project\nbrief ', fileId: 82, url: 'https://example.invalid/', description: 'extra' }),
    { title: 'Project brief', fileId: '82' },
  )
  assert.equal(taskDraft({ title: 'abc'.repeat(500) }).title.length, 512)
  assert.equal(taskDraft(null), undefined)
  assert.deepEqual(taskDraft({ title: '  ', fileId: 9 }), { title: '' })
  assert.equal(fileId('1234567890123456789'), '1234567890123456789')
  for (const id of [
    '',
    '01',
    '../7',
    0,
    -2,
    3.8,
    {},
    [5],
    true,
    Number.MAX_SAFE_INTEGER + 1,
    '7?share',
    '19\n',
    '7#open',
    '9'.repeat(20),
  ])
    assert.equal(fileId(id), '')
})

const root = 'https://cloud.example.invalid/subfolder/index.php/f/'
const task = (raw) => ({ ...parseTask(raw), key: 'work/project', raw })
test('Keep file links inside this installation, including subdirectories and index.php', () => {
  assert.equal(taskFileUrl(root, null, 42), root + '42')
  assert.equal(taskFileUrl(root, { url: root + '42' }), root + '42')
  for (const url of [
    'https://cloud.example.invalid/f/42',
    'https://other.invalid/f/42',
    root + '42/../9',
    root + 'abc',
    root + '123?view',
    '#external',
    'javascript:noop',
    '',
  ])
    assert.equal(taskFileUrl(root, { url }, 42), '')
})

test('A linked task round-trips through iCalendar, preserving external and ambiguous links', () => {
  const { body } = serializeTask(null, { title: 'Check forecast', fileUrl: root + '17' })
  const saved = task(body)
  assert.equal(saved.url, root + '17')
  assert.equal(task(serializeTask(saved, { title: 'Revised' }).body).url, root + '17')
  assert.equal(task(serializeTask(saved, { fileUrl: '' }).body).url, '')
  const ext = 'https://example.invalid/project'
  const imported = task(body.replace(saved.url, ext))
  assert.equal(task(serializeTask(imported, { title: 'External' }).body).url, ext)
  const multiple = task(body.replace('END:VTODO', 'URL:' + ext + '\r\nEND:VTODO'))
  assert.equal(multiple.url, '')
  assert.equal(serializeTask(multiple, { title: 'Multiple' }).body.match(/^URL:/gm).length, 2)
})

test('Undo restores progress exactly and retains other calendar fields', () => {
  const original = task(
    serializeTask(null, { title: 'Draft' }).body.replace(
      'STATUS:NEEDS-ACTION',
      'STATUS:IN-PROCESS\r\nPERCENT-COMPLETE:60',
    ),
  )
  const done = task(serializeTask(original, { done: true }).body)
  assert.equal(done.progress, 100)
  const back = task(serializeTask(done, { done: false, restore: original }).body)
  assert.equal(back.progress, 60)
  assert.match(back.raw, /STATUS:IN-PROCESS/)
  assert.doesNotMatch(back.raw, /^COMPLETED:/m)
  const again = task(serializeTask(back, { done: true, restore: done }).body)
  assert.equal(again.raw.match(/^COMPLETED:.*$/m)[0], done.raw.match(/^COMPLETED:.*$/m)[0])
})
