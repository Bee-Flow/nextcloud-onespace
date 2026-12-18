// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { parseTask, serializeTask } from '../../src/tasks/ical.js'

const previousRaw = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:Test',
  'BEGIN:VTODO',
  'UID:trial',
  'SUMMARY:Zomertijd',
  'DUE;TZID=Europe/Amsterdam:20270610T084500',
  'CATEGORIES:Grijs,Blauw',
  'X-EIGEN:bewaar dit',
  'DESCRIPTION:Regel 1\\nRegel 2',
  'BEGIN:VALARM',
  'ACTION:DISPLAY',
  'TRIGGER:-PT15M',
  'DESCRIPTION:Alarm',
  'END:VALARM',
  'END:VTODO',
  'END:VCALENDAR',
  '',
].join('\r\n')
const previous = { ...parseTask(previousRaw), raw: previousRaw }
assert.equal(previous.due, '2027-06-10')
assert.equal(previous.reminders, 1)
assert.ok(previous.timed)
assert.deepEqual(previous.labels, ['Grijs', 'Blauw'])
const { body } = serializeTask(previous, {
  title: 'Nieuwe titel',
  done: true,
  labels: ['Blauw', 'Tekst, komma', 'Tekst, komma'],
})
for (const marker of [
  'BEGIN:VALARM',
  'X-EIGEN:bewaar dit',
  'DUE;TZID=Europe/Amsterdam:20270610T084500',
  'TRIGGER:-PT15M',
  'SUMMARY:Nieuwe titel',
])
  assert.ok(body.includes(marker), marker)
const parsed = parseTask(body)
assert.deepEqual(parsed.labels, ['Blauw', 'Tekst, komma'])
assert.equal(parsed.done, true)
assert.equal(parsed.description, 'Regel 1\nRegel 2')
assert.throws(() => serializeTask(previous, { due: '2026-01-03' }))
for (const field of ['RRULE:FREQ=DAILY', 'ATTENDEE:mailto:test@example.invalid', 'STATUS:CANCELLED']) {
  const raw = previousRaw.replace('UID:trial', field + '\r\nUID:trial')
  const item = parseTask(raw)
  assert.ok(item.locked)
  assert.throws(() => serializeTask({ ...item, raw }, { done: true }))
}
const created = serializeTask(null, {
  title: 'Gré & Zoë ✨',
  parent: 'parent-id',
  due: '2027-02-11',
  priority: 'high',
  description: 'Nieuwe regel\r\nSTATUS:COMPLETED',
  labels: ['Contacten'],
})
const task = parseTask(created.body)
assert.equal(task.done, false)
assert.equal(task.parent, 'parent-id')
assert.equal(task.title, 'Gré & Zoë ✨')
assert.equal(task.priority, 'high')
assert.equal(task.due, '2027-02-11')
assert.throws(() => serializeTask(null, { title: 'Test', due: '2027-02-29' }))
console.log(
  '✓ iCalendar round trip with time zone, labels, priority, subtasks, alarms, unknown fields, recurrence and invitations',
)
