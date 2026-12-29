// SPDX-License-Identifier: AGPL-3.0-or-later
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { conceptVan, klapUit, ontleed, onderdelen, verwijderVolgende, wijzigAlle, wijzigVolgende } from '../src/agenda/services/ical.js'
import { bewaarObject, haalAgendas, haalObjecten, verwijderObject, verplaatsObject } from '../src/agenda/services/dav.js'
import { staat, start, ververs, verwijder, voorkomens, wijzig } from '../src/agenda/store.js'

vi.mock('@nextcloud/initial-state', () => ({ loadState: () => undefined }))
vi.mock('../src/services/dav.js', () => ({ eigenAdressen: async () => [] }))
vi.mock('../src/services/l10n.js', () => ({ t: (s) => s }))
vi.mock('../src/agenda/services/dav.js', () => ({
	haalAgendas: vi.fn(), haalObjecten: vi.fn(), bewaarObject: vi.fn(), verwijderObject: vi.fn(), verplaatsObject: vi.fn(),
}))
vi.mock('../src/agenda/services/log.js', () => ({ default: { error: vi.fn(), warn: vi.fn() } }))

const from = new Date('2027-01-01T00:00:00Z')
const until = new Date('2027-01-12T00:00:00Z')
const ctx = { tz: 'UTC', gebruiker: {} }
const series = (extra = [], tail = []) => [
	'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:daily', 'DTSTART:20270101T100000Z',
	'DTEND:20270101T110000Z', 'SUMMARY:Meeting', 'RRULE:FREQ=DAILY;COUNT=5', ...extra,
	'END:VEVENT', ...tail, 'END:VCALENDAR',
].join('\r\n')
const expand = (ics) => klapUit(ontleed(ics), from, until, 'UTC')
const renamed = (v) => ({ ...conceptVan(v), titel: 'Renamed' })

describe('calendar data round trips', () => {
	it('splits the original COUNT before exclusions and partitions EXDATE and RDATE values', () => {
		const ics = series(['EXDATE:20270102T100000Z,20270104T100000Z', 'RDATE:20270109T100000Z'])
		const event = expand(ics)[1]
		const result = wijzigVolgende(ontleed(ics), event, renamed(event), ctx)
		const events = [...expand(result.oud), ...expand(result.nieuw)]
		expect(events.map((v) => v.wandStart.getUTCDate())).toEqual([1, 3, 5, 9])
		expect(events.map((v) => v.titel)).toEqual(['Meeting', 'Renamed', 'Renamed', 'Renamed'])
	})
	it.each(['04', '27'])('keeps the series intact for extra dates on January %s, including after COUNT', (day) => {
		const raw = series(['RDATE:202701' + day + 'T100000Z']).replace('DAILY;COUNT=5', 'WEEKLY;COUNT=3')
		const comp = ontleed(raw)
		const originalText = comp.toString()
		const event = klapUit(comp, from, new Date('2027-02-01T00:00:00Z'), 'UTC')
			.find((v) => v.wandStart.getUTCDate() === Number(day))
		expect(() => wijzigVolgende(comp, event, renamed(event), ctx)).toThrow('extra occurrence')
		expect(() => verwijderVolgende(comp, event, ctx.tz)).toThrow('extra occurrence')
		expect(comp.toString()).toBe(originalText)
	})
	it('keeps moved exceptions in the successor with its new UID', () => {
		const ics = series([], [
			'BEGIN:VEVENT', 'UID:daily', 'RECURRENCE-ID:20270104T100000Z', 'DTSTART:20270104T140000Z',
			'DTEND:20270104T150000Z', 'SUMMARY:Moved', 'END:VEVENT',
		])
		const event = expand(ics).find((v) => v.wandStart.getUTCDate() === 3)
		const result = wijzigVolgende(ontleed(ics), event, renamed(event), ctx)
		const events = expand(result.nieuw)
		expect(events).toHaveLength(3)
		expect(events.find((v) => v.titel === 'Moved').wandStart.getUTCHours()).toBe(14)
		expect(new Set(events.map((v) => v.uid)).size).toBe(1)
		expect(events[0].uid).not.toBe('daily')
		expect(expand(result.oud)).toHaveLength(2)
	})
	it('preserves audio, email, end-relative and unchanged custom alarms', () => {
		const ics = series(['DISPLAY', 'AUDIO', 'EMAIL', 'DISPLAY'].flatMap((kind, i) => [
			'BEGIN:VALARM', 'ACTION:' + kind, 'DESCRIPTION:custom' + i,
			i === 3 ? 'TRIGGER;RELATED=END:-PT5M' : 'TRIGGER:-PT15M', 'END:VALARM',
		]))
		const event = expand(ics)[0]
		expect(event.herinneringen).toEqual([900])
		const changed = wijzigAlle(ontleed(ics), event, renamed(event), ctx)
		expect(changed).toContain('DESCRIPTION:custom0')
		const cleared = wijzigAlle(ontleed(ics), event, { ...renamed(event), herinneringen: [] }, ctx)
		expect(onderdelen(ontleed(cleared)).hoofd.getAllSubcomponents('valarm')).toHaveLength(3)
		expect(cleared).toContain('RELATED=END')
		expect(cleared).toContain('ACTION:AUDIO')
		expect(cleared).toContain('ACTION:EMAIL')
	})
})

const original = { href: '/mine/event.ics', etag: '"one"', ics: series() }
const conflict = { response: { status: 412 } }
describe('versioned calendar writes', () => {
	let event
	beforeEach(async () => {
		vi.stubGlobal('window', { location: { origin: 'https://example.test' } })
		vi.resetAllMocks()
		staat.tz = 'UTC'
		haalAgendas.mockResolvedValue([{ url: '/mine/', naam: 'Mine', kleur: '#246698', schrijfbaar: true }])
		haalObjecten.mockResolvedValue([original])
		await start(from, until)
		event = voorkomens(from, until)[2]
	})
	it('prevents a stale form from overwriting or deleting an updated event after a conflict', async () => {
		bewaarObject.mockRejectedValueOnce(conflict)
		haalObjecten.mockResolvedValue([{ ...original, etag: '"two"' }])
		expect(await wijzig(event, renamed(event))).toBe(false)
		expect(voorkomens(from, until)[2].etag).toBe('"two"')
		expect(await wijzig(event, renamed(event))).toBe(false)
		expect(await verwijder(event)).toBe(false)
		expect(bewaarObject).toHaveBeenCalledTimes(1)
		expect(verwijderObject).not.toHaveBeenCalled()
	})
	it('does not truncate the source when successor creation fails', async () => {
		bewaarObject.mockRejectedValueOnce({ response: { status: 403 } })
		expect(await wijzig(event, renamed(event), 'volgende')).toBe(false)
		expect(bewaarObject).toHaveBeenCalledTimes(1)
		expect(bewaarObject.mock.calls[0][0]).not.toBe(original.href)
		expect(bewaarObject.mock.calls[0][2]).toBeNull()
	})
	it('compensates a rejected source edit with a conditional delete', async () => {
		bewaarObject.mockImplementationOnce(async (href, ics) => ({ href, ics, etag: '"created"', writtenEtag: '"created"' }))
			.mockRejectedValueOnce(conflict)
		verwijderObject.mockResolvedValue()
		expect(await wijzig(event, renamed(event), 'volgende')).toBe(false)
		expect(verwijderObject).toHaveBeenCalledWith(bewaarObject.mock.calls[0][0], '"created"')
	})
	it('keeps the successor and blocks blind resubmission when the source write is ambiguous', async () => {
		bewaarObject.mockImplementationOnce(async (href, ics) => ({ href, ics, etag: '"created"', writtenEtag: '"created"' }))
			.mockRejectedValueOnce(new Error('offline'))
		expect(await wijzig(event, renamed(event), 'volgende')).toBe(false)
		expect(staat.melding.tekst).toContain('beide reeksen')
		expect(await wijzig(event, renamed(event), 'volgende')).toBe(false)
		expect(verwijderObject).not.toHaveBeenCalled()
		expect(bewaarObject).toHaveBeenCalledTimes(2)
	})
	it.each([null, '"other"'])('never uses a mismatched or missing PUT validator (%s) for Undo or MOVE', async (writtenEtag) => {
		bewaarObject.mockImplementation(async (href, ics) => ({ href, ics, etag: '"readback"', writtenEtag }))
		expect(await wijzig(event, renamed(event))).toBe(true)
		expect(staat.melding.ongedaan).toBeNull()
		await ververs()
		const fresh = voorkomens(from, until)[2]
		expect(await wijzig(fresh, { ...renamed(fresh), agendaUrl: '/other/' })).toBe(false)
		expect(verplaatsObject).not.toHaveBeenCalled()
	})
	it('refuses to undo an edit on top of a subsequent update', async () => {
		bewaarObject.mockImplementationOnce(async (href, ics) => ({ href, ics, etag: '"two"', writtenEtag: '"two"' }))
		expect(await wijzig(event, renamed(event))).toBe(true)
		const undo = staat.melding.ongedaan
		haalObjecten.mockResolvedValue([{ ...original, etag: '"three"' }])
		await ververs()
		expect(await undo()).toBe(false)
		expect(bewaarObject).toHaveBeenCalledTimes(1)
	})
})

describe('recurrence time semantics', () => {
	it.each(['Z', ''])('preserves UTC or floating start and EXDATE across DST (%s)', (suffix) => {
		const raw = [
			'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:spring',
			'DTSTART:20270320T100000' + suffix, 'DTEND:20270320T110000' + suffix, 'SUMMARY:Meeting',
			'RRULE:FREQ=WEEKLY;COUNT=4', 'EXDATE:20270403T100000' + suffix, 'END:VEVENT', 'END:VCALENDAR',
		].join('\r\n')
		const tz = 'Europe/Amsterdam'
		const list = (ics) => klapUit(ontleed(ics), new Date('2027-03-19'), new Date('2027-04-15'), tz)
		const before = list(raw)
		const saved = wijzigAlle(ontleed(raw), before[0], renamed(before[0]), { ...ctx, tz })
		expect(saved.split('\r\n')).toContain('DTSTART:20270320T100000' + suffix)
		expect(before).toHaveLength(3)
		expect(list(saved).map((v) => v.start)).toEqual(before.map((v) => v.start))
	})

	it('retains earlier detached instances when deleting this and following without a master', () => {
		const raw = ['BEGIN:VCALENDAR', 'VERSION:2.0', ...['01', '04', '06'].flatMap((day) => [
			'BEGIN:VEVENT', 'UID:detached', 'RECURRENCE-ID:202701' + day + 'T100000Z',
			'DTSTART:202701' + day + 'T100000Z', 'DTEND:202701' + day + 'T110000Z', 'END:VEVENT',
		]), 'END:VCALENDAR'].join('\r\n')
		const result = verwijderVolgende(ontleed(raw), expand(raw)[1], 'UTC')
		expect(expand(result).map((v) => v.wandStart.getUTCDate())).toEqual([1])
	})

	it.each([
		['UTC', false, '20270322T235959Z'],
		['America/New_York', false, '20270323T035959Z'],
		['Europe/Amsterdam', false, '20270322T225959Z'],
		['', false, '20270322T235959'],
		['Europe/Amsterdam', true, '20270322'],
	])('includes the last day in the event zone %s (all day %s)', async (tz, allDay, end) => {
		const { aangepastNaarRegel, regelNaarAangepast } = await import('../src/agenda/services/herhaling.js')
		const start = new Date('2027-03-20T23:30:00Z')
		const rule = aangepastNaarRegel({ freq: 'DAILY', einde: 'op', tot: '2027-03-22' }, start, tz, allDay)
		expect(rule).toBe('FREQ=DAILY;UNTIL=' + end)
		expect(regelNaarAangepast(rule, start, tz).tot).toBe('2027-03-22')
		if (tz === 'UTC') {
			const { nieuwObject } = await import('../src/agenda/services/ical.js')
			const { ics } = nieuwObject({ titel: 'Late event', start, eind: new Date(start.getTime() + 600000), rrule: rule }, ctx)
			expect(klapUit(ontleed(ics), new Date('2027-03-19'), new Date('2027-03-24'), tz)).toHaveLength(3)
		}
	})
})
