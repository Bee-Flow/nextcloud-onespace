// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarDay, occurrences, timeline } from '../../src/tasks/agenda.js'
import { dayTasks } from '../../src/tasks/day-tasks.js'

const range = calendarDay('2026-03-29', 'Europe/Amsterdam')
const calendar = (...events) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    ...events.flatMap((lines, i) => ['BEGIN:VEVENT', 'UID:event-' + i, ...lines, 'END:VEVENT']),
    'END:VCALENDAR',
    '',
  ].join('\r\n')

test('Local CalDAV boundaries follow both clock changes and non-integer offsets', () => {
  assert.equal(range.start, '20260328T230000Z')
  assert.equal(range.end, '20260329T220000Z')
  assert.equal(range.until - range.from, 23 * 3600000)
  const autumn = calendarDay('2026-10-25', 'Europe/Amsterdam')
  assert.equal(autumn.until - autumn.from, 25 * 3600000)
  assert.equal(calendarDay('2026-12-31', 'Asia/Kathmandu').end, '20261231T181500Z')
  assert.throws(() => calendarDay('invalid date'))
})

test('Event duration distinguishes elapsed hours from local days across clock changes', () => {
  for (const [date, hours] of [
    ['2026-03-29', 23],
    ['2026-10-25', 25],
  ]) {
    const start = 'DTSTART;TZID=Europe/Amsterdam:' + date.replaceAll('-', '') + 'T013000'
    const raw = calendar(...['PT2H', 'P1D', 'P1DT30M', 'PT24H'].map((duration) => [start, 'DURATION:' + duration]))
    const { items, incomplete } = occurrences(raw, calendarDay(date, 'Asia/Tokyo'))
    assert.equal(incomplete, false)
    assert.deepEqual(
      items.map((item) => (item.end - item.start) / 3600000),
      [2, hours, hours + 0.5, 24],
    )
  }
})

test('All-day, floating, timezone, instant and overlapping events use exclusive ends', () => {
  const raw = calendar(
    ['DTSTART;VALUE=DATE:20260329', 'SUMMARY:Conference'],
    ['DTSTART;VALUE=DATE:20260328', 'DTEND;VALUE=DATE:20260329', 'SUMMARY:Ended yesterday'],
    ['DTSTART:20260328T223000Z', 'DTEND:20260328T233000Z', 'SUMMARY:Late call'],
    ['DTSTART:20260329T093000', 'DURATION:PT1H30M', 'SUMMARY:Floating'],
    ['DTSTART;TZID=America/New_York:20260329T113000', 'DTEND;TZID=America/New_York:20260329T123000', 'SUMMARY:Review'],
    ['DTSTART:20260329T183000Z', 'SUMMARY:Reminder'],
    ['DTSTART:20260329T220000Z', 'SUMMARY:Starts tomorrow'],
    ['DTSTART:20260329T102000Z', 'STATUS:CANCELLED'],
  )
  const { items, incomplete } = occurrences(raw, range)
  assert.equal(incomplete, false)
  assert.deepEqual(
    items.map((item) => item.title),
    ['Conference', 'Late call', 'Floating', 'Review', 'Reminder'],
  )
  assert.equal(items[0].allDay, true)
  assert.equal(items[0].start, range.from)
  assert.equal(items[0].end, range.until)
  assert.equal(items[2].start, Date.parse('2026-03-29T07:30:00Z'))
  assert.equal(items[2].end, Date.parse('2026-03-29T09:00:00Z'))
  assert.equal(items[3].start, Date.parse('2026-03-29T15:30:00Z'))
  assert.equal(items[4].end, items[4].start)
  const { elapsed, pending } = timeline(items, items[2].end)
  assert.deepEqual(
    elapsed.map((item) => item.title),
    ['Late call', 'Floating'],
  )
  assert.deepEqual(
    pending.map((item) => item.title),
    ['Review', 'Reminder', 'Conference'],
  )
})

test('A moved occurrence links to its original instance and a broken sibling is reported', () => {
  const raw = calendar(
    [
      'DTSTART:20260329T090000Z',
      'RECURRENCE-ID:20260329T073000Z',
      'SUMMARY:Moved\\, not duplicated',
      'LOCATION:Room 3',
    ],
    ['SUMMARY:Missing start'],
  )
  const { items, incomplete } = occurrences(raw, range)
  assert.equal(incomplete, true)
  assert.equal(items.length, 1)
  assert.equal(items[0].occurrence, Date.parse('2026-03-29T07:30:00Z') / 1000)
  assert.equal(items[0].title, 'Moved, not duplicated')
  assert.equal(items[0].place, 'Room 3')
  assert.equal(occurrences('unreadable', range).incomplete, true)
  assert.equal(occurrences(calendar(['DTSTART:20260329T080000Z', 'RRULE:FREQ=DAILY']), range).incomplete, true)
})

test('My day combines scheduled and assigned work and only shows overdue tasks on the current day', () => {
  const now = '2026-03-29',
    next = '2026-03-30'
  const items = Object.freeze([
    { title: 'Last week', due: '2026-03-20' },
    { title: 'Start now', start: now },
    { title: 'Review', boardId: 'atlas', due: now, priority: 'high' },
    { title: 'Yesterday', due: '2026-03-28' },
    { title: 'Tomorrow', start: now, due: next },
    { title: 'Open', due: now },
    { title: 'Unscheduled' },
    { title: 'Archived', deck: true, due: now },
    { title: 'Done', done: true, due: now },
  ])
  assert.deepEqual(
    dayTasks(items, now, now).map((r) => r.title),
    ['Review', 'Open', 'Start now', 'Yesterday', 'Last week'],
  )
  assert.deepEqual(
    dayTasks(items, next, now).map((r) => r.title),
    ['Tomorrow'],
  )
})
