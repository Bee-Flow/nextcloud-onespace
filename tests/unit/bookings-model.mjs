// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DateTime } from 'luxon'
import { eligibleDays, firstScheduled, isExpired, isScheduled, scheduleLines } from '../../src/bookings/availability.js'
import { asDate, clock, days } from '../../src/bookings/dates.js'
import { asDraft, freshDraft, serialize } from '../../src/bookings/draft.js'
import { validate } from '../../src/bookings/validate-draft.js'

const zone = 'Europe/Amsterdam'
const calendars = [
  { uri: 'feestdagen', writable: false },
  { uri: 'team', writable: true },
  { uri: 'personal', writable: true, owned: true },
]
const draft = () => ({ ...freshDraft(calendars, zone), name: 'Intake' })
const freeze = (t) => t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-03-20T13:00:00Z') })

test('The default booking link is unlisted and writes to the personal calendar', () => {
  const d = draft()
  const config = serialize(d)
  assert.equal(config.targetCalendarUri, 'personal')
  assert.equal(config.visibility, 'PRIVATE')
  assert.equal(config.futureLimit, 30 * 86400)
  assert.equal(config.increment, 1800)
  assert.equal(config.length, 1800)
  assert.deepEqual(
    Object.keys(config.availability.slots),
    days.map(([key]) => key),
  )
  assert.equal(clock(config.availability.slots.MO[0].start, zone), '09:00')
  assert.deepEqual(config.availability.slots.SU, [])
  assert.deepEqual(asDraft(config), d)
  assert.deepEqual(
    scheduleLines(d).map((s) => s.label),
    ['Ma t/m vr'],
  )
})

test('Time slots, overlaps, input validation and calendars used to check conflicts', () => {
  const d = draft()
  assert.match(validate({ ...d, name: '  ' }, 0), /naam/)
  assert.match(validate({ ...d, length: 0 }, 0), /duur/)
  assert.match(validate({ ...d, increment: 0 }, 1), /startinterval/)
  assert.match(validate({ ...d, zone: 'Europe/GeenStad' }, 1), /tijdzone/)
  d.slots.MO = [
    { from: '11:00', to: '12:00' },
    { from: '09:00', to: '11:30' },
  ]
  assert.match(validate(d, 1), /overlappen/)
  d.slots.MO[1].to = '09:15'
  assert.match(validate(d, 1), /korter/)
  d.slots.MO[1].to = '10:45'
  assert.match(validate(d, 1), /startinterval/)
  d.increment = 15
  d.check = ['personal', 'team', 'team', 'feestdagen']
  d.before = 5
  d.after = 15
  d.lead = 120
  d.talk = true
  d.max = 4
  d.listed = true
  assert.equal(validate(d, 1), '')
  assert.equal(validate(d, 2, calendars), '')
  const config = serialize(d)
  assert.deepEqual(config.calendarFreeBusyUris, ['team', 'feestdagen'])
  assert.deepEqual(
    config.availability.slots.MO.map((s) => clock(s.start, zone)),
    ['09:00', '11:00'],
  )
  assert.equal(config.preparationDuration, 300)
  assert.equal(config.followupDuration, 900)
  assert.equal(config.timeBeforeNextSlot, 7200)
  assert.equal(config.dailyMax, 4)
  assert.equal(config.visibility, 'PUBLIC')
  assert.equal(config.createTalkRoom, true)
  assert.match(validate({ ...d, target: 'feestdagen' }, 2, calendars), /agenda/)
  assert.match(validate({ ...d, horizon: 0 }, 2, calendars), /dagen/)
  assert.match(validate({ ...d, max: 0 }, 2, calendars), /maximum/)
  assert.match(validate({ ...d, lead: -1 }, 2, calendars), /minuten/)
})

test('Single-day availability handles daylight saving changes on Sundays', (t) => {
  freeze(t)
  for (const [date, hours] of [
    ['2026-03-29', 23],
    ['2026-10-25', 25],
  ]) {
    const d = { ...draft(), period: 'single', from: date, until: date, horizon: null }
    assert.deepEqual(eligibleDays(d), ['SU'])
    assert.match(validate(d, 1), /minstens/)
    d.slots.SU = [{ from: '09:00', to: '10:00' }]
    assert.equal(validate(d, 1), '')
    assert.equal(validate(d, 2, calendars), '')
    const config = serialize(d)
    assert.equal(config.end - config.start, 3600 * hours)
    assert.equal(asDraft(config).period, 'single')
    assert.equal(asDraft(config).until, date)
    assert.equal(firstScheduled(config).toISODate(), date)
    assert.equal(isScheduled(config, asDate(date, zone).plus({ days: 1 })), false)
    assert.equal(isScheduled(config, asDate(date, zone).minus({ days: 7 })), false)
    assert.deepEqual(config.availability.slots.MO, [])
  }
})

test('The date range includes the end date and excludes the next day', (t) => {
  freeze(t)
  const d = { ...draft(), period: 'range', from: '2026-03-27', until: '2026-03-30' }
  assert.deepEqual(eligibleDays(d), ['FR', 'SA', 'SU', 'MO'])
  assert.match(validate({ ...d, until: '2026-03-26' }, 1), /voor de begindatum/)
  assert.match(validate({ ...d, until: '2026-02-01' }, 1), /verleden/)
  assert.equal(validate(d, 2, calendars), '')
  const config = serialize(d)
  assert.equal(config.end - config.start, 3600 * 95)
  assert.equal(isScheduled(config, asDate(d.until, zone)), true)
  assert.equal(isScheduled(config, asDate('2026-03-31', zone)), false)
  assert.equal(firstScheduled(config).toISODate(), d.from)
  assert.equal(isExpired(config), false)
  t.mock.timers.tick(12 * 86400000)
  assert.equal(isExpired(config), true)
  assert.equal(firstScheduled(config), null)
})

test('The booking window and minimum notice restrict available time slots', (t) => {
  freeze(t)
  const d = draft()
  const today = DateTime.now().setZone(zone).startOf('day')
  assert.equal(isScheduled(serialize(d), today), true)
  d.lead = 180
  assert.equal(isScheduled(serialize(d), today), false)
  assert.equal(firstScheduled(serialize(d)).toISODate(), '2026-03-23')
  d.horizon = 1
  assert.equal(firstScheduled(serialize(d)), null)
  d.lead = 1440
  assert.match(validate(d, 2, calendars), /aanmeldtermijn/)
})

test('Existing links retain their time slots and non-midnight boundaries', (t) => {
  freeze(t)
  const config = serialize({ ...draft(), period: 'range', from: '2026-03-24', until: '2026-04-04' })
  config.start += 3600
  config.end -= 7200
  config.availability.slots.MO[0].start += 604800
  config.availability.slots.MO[0].end += 604800
  const edited = asDraft(config)
  edited.name = 'Inloop'
  const updated = serialize(edited, config)
  assert.deepEqual(updated, { ...config, name: 'Inloop' })
})
