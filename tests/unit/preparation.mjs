// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canPrepare, desktopBudget } from '../../src/shell/preload.js'

const location = new URL('https://cloud.example.test/nc/index.php/apps/onespace/')
globalThis.location = location

test('Preparation permits only known local landing pages', () => {
  const prepare = (key, href, extra = {}) => canPrepare({ key, href, ...extra }, location.href)
  for (const id of ['onespace', 'files', 'calendar', 'contacts', 'beeflow_mail']) {
    assert.equal(prepare(id, '/nc/index.php/apps/' + id + '/'), true)
    assert.equal(prepare(id, '/nc/apps/' + id), true)
  }
  assert.equal(prepare('beeflow_mail', '/nc/apps/beeflow_mail/#/agenda'), true)
  assert.equal(prepare('onespace_mail', '/nc/index.php/apps/onespace/mail#/agenda'), true)
  assert.equal(prepare('onespace_mail', '/nc/apps/onespace/mail#/mail'), true)
  for (const path of ['mail#/mail/message/42', 'mail/message/42', 'mail?message=42', 'mail#/agenda/week', '']) {
    assert.equal(prepare('onespace_mail', '/nc/apps/onespace/' + path), false)
  }
  assert.equal(prepare('onespace_mail', '/nc/apps/onespace_mail/'), false)
  assert.equal(prepare('onespace_calendar', '/nc/index.php/apps/onespace/calendar#/agenda'), true)
  assert.equal(prepare('onespace_calendar', '/nc/apps/onespace/calendar'), true)
  for (const path of ['calendar#/mail', 'calendar#/agenda/week/2026-12-29', 'calendar?view=1', 'mail#/agenda']) {
    assert.equal(prepare('onespace_calendar', '/nc/apps/onespace/' + path), false)
  }
  for (const id of ['mail', 'spreed', 'talk', 'notes', 'app_api', 'custom_panel', 'office', 'document', 'external']) {
    assert.equal(prepare(id, '/nc/apps/' + id), false)
  }
  for (const href of [
    'https://elsewhere.test/nc/apps/files',
    '/nc/apps/files/?fileid=1',
    '/nc/apps/files/#recent',
    '/nc/apps/files/folder',
    '/nc/apps/spreed',
    '/apps/files/',
    '/nc/apps/files?dir=/',
    'https://name@cloud.example.test/nc/apps/files',
  ]) {
    assert.equal(prepare('files', href), false)
  }
  assert.equal(prepare('files', '/nc/apps/files/', { external: true }), false)
  assert.equal(prepare('beeflow_mail', '/nc/apps/beeflow_mail/#/mail/thread/42'), false)
})

test('Preparation respects data saving, device and tab limits', () => {
  const env = { online: true, desktop: true, cores: 8, memory: 8 }
  assert.equal(desktopBudget(env), 3)
  assert.equal(desktopBudget({ ...env, memory: 4 }), 1)
  for (const limit of [
    { saver: true },
    { slow: true },
    { hidden: true },
    { desktop: false },
    { online: false },
    { cores: 2 },
    { memory: 2 },
  ]) {
    assert.equal(desktopBudget({ ...env, ...limit }), 0)
  }
})

test('A prepared Viewer accepts only supported file types and exact IDs', async () => {
  const { supportedFile } = await import('../../src/shell/prepared-viewer.js')
  const viewer = { open() {}, mimetypes: ['image/jpeg', 'text/markdown', 'text/html'] }
  const link = new URL('https://cloud.example.test/nc/f/88')
  const file = { id: '88', type: 'text/markdown', path: '/Atlas.md' }
  assert.equal(supportedFile(file, link, viewer), true)
  assert.equal(supportedFile({ ...file, type: 'image/jpeg' }, link, viewer), true)
  for (const exception of [{ id: 8 }, { path: 'relative' }, { type: 'text/html' }, { type: 'application/pdf' }]) {
    assert.equal(supportedFile({ ...file, ...exception }, link, viewer), false)
  }
  assert.equal(supportedFile(file, new URL(link.href + '?opendetails=true'), viewer), false)
  assert.equal(supportedFile(file, link, null), false)
})
