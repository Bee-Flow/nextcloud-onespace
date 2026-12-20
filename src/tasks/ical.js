// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import ICAL from 'ical.js'
import { DateTime } from 'luxon'

export function identifier() {
  return (
    globalThis.crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  )
}
const string = (todo, prop) => String(todo.getFirstPropertyValue(prop) ?? '')
const clean = (value) => String(value).replace(/\r\n?/g, '\n').replace(/\0/g, '')
const now = () => ICAL.Time.fromJSDate(new Date(), true)
const date = (todo, name) => {
  const prop = todo.getFirstProperty(name)
  if (!prop) return ''
  const time = prop.getFirstValue()
  if (time.isDate) return time.toString().slice(0, 10)
  const parsed = DateTime.fromISO(time.toString(), { zone: prop.getFirstParameter('tzid') || 'local' })
  return parsed.isValid ? parsed.toLocal().toISODate() : time.toString().slice(0, 10)
}

function taskPriority(priority) {
  if (priority === 1) return 'urgent'
  if (priority > 1 && priority < 5) return 'high'
  return priority > 5 ? 'low' : 'normal'
}

export function parseTask(raw) {
  const calendar = new ICAL.Component(ICAL.parse(raw))
  const todos = calendar.getAllSubcomponents('vtodo')
  const item = todos.find((t) => !t.hasProperty('recurrence-id')) || todos[0]
  if (!item) throw new Error(t('Geen taak'))
  const priority = Number(item.getFirstPropertyValue('priority'))
  const status = string(item, 'status').toUpperCase()
  const recurring = todos.length > 1 || ['rrule', 'rdate', 'recurrence-id', 'exdate'].some((p) => item.hasProperty(p))
  const invited = item.hasProperty('organizer') || item.hasProperty('attendee')
  const cancelled = status === 'CANCELLED'
  const completed =
    status === 'COMPLETED' || (!cancelled && Number(item.getFirstPropertyValue('percent-complete')) === 100)
  const relation = item
    .getAllProperties('related-to')
    .find((p) => [undefined, 'PARENT'].includes(p.getFirstParameter('reltype')))
  const labels = item.getAllProperties('categories').flatMap((p) => p.getValues().map(String))
  const timed = ['due', 'dtstart'].some((prop) => item.hasProperty(prop) && !item.getFirstPropertyValue(prop).isDate)
  const locked = recurring || invited || cancelled || !string(item, 'uid')
  return {
    id: string(item, 'uid'),
    type: relation ? 'subtask' : 'task',
    parent: String(relation?.getFirstValue() || ''),
    title: string(item, 'summary') || t('Zonder titel'),
    description: string(item, 'description'),
    url: item.getAllProperties('url').length === 1 ? string(item, 'url') : '',
    priority: taskPriority(priority),
    start: date(item, 'dtstart'),
    due: date(item, 'due'),
    labels,
    done: completed || cancelled,
    progress: completed ? 100 : Math.min(99, Math.max(0, Number(item.getFirstPropertyValue('percent-complete')) || 0)),
    timed: timed || item.hasProperty('duration'),
    recurring,
    invited,
    cancelled,
    locked,
    reminders: item.getAllSubcomponents('valarm').length,
  }
}

function updateDates(todo, previous, patch) {
  for (const [key, field] of [
    ['start', 'dtstart'],
    ['due', 'due'],
  ]) {
    if (!(key in patch) || patch[key] === previous?.[key]) continue
    // Do not turn a timed deadline into an all-day task while editing a title.
    if (previous?.timed) throw new Error(t('Bewerk tijdstippen in Taken'))
    todo.removeAllProperties(field)
    if (patch[key]) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(patch[key]) || !DateTime.fromISO(patch[key]).isValid)
        throw new Error(t('Ongeldige datum'))
      todo.addPropertyWithValue(field, ICAL.Time.fromDateString(patch[key]))
    }
  }
}

function updateDetails(todo, previous, patch) {
  if (patch.title !== undefined && patch.title !== previous?.title) {
    const value = clean(patch.title).replace(/\n/g, ' ').trim()
    if (!value) throw new Error(t('Geen titel'))
    todo.updatePropertyWithValue('summary', value)
  }
  if (!todo.hasProperty('summary') && !previous) throw new Error(t('Geen titel'))
  if (patch.description !== undefined && patch.description !== previous?.description) {
    if (patch.description) todo.updatePropertyWithValue('description', clean(patch.description))
    else todo.removeAllProperties('description')
  }
  if (patch.priority && patch.priority !== previous?.priority)
    todo.updatePropertyWithValue('priority', { urgent: 1, high: 3, normal: 5, low: 9 }[patch.priority] || 5)
  if (patch.labels && JSON.stringify(patch.labels) !== JSON.stringify(previous?.labels)) {
    todo.removeAllProperties('categories')
    const labels = [...new Set(patch.labels.map((label) => clean(label).replace(/\n/g, ' ').trim()).filter(Boolean))]
    if (labels.length) {
      const prop = new ICAL.Property('categories')
      prop.setValues(labels)
      todo.addProperty(prop)
    }
  }
}
function setCompletion(todo, previous, patch, stamp) {
  const original = patch.restore
  if (original?.raw && original.id === previous?.id && original.key === previous?.key && original.done === patch.done) {
    // Restore progress and the original completion timestamp, including
    // missing properties, without rolling back unrelated calendar fields.
    const before = new ICAL.Component(ICAL.parse(original.raw)).getFirstSubcomponent('vtodo')
    for (const name of ['status', 'percent-complete', 'completed']) {
      const field = before.getFirstProperty(name)
      todo.removeAllProperties(name)
      if (field) todo.addProperty(field)
    }
    return
  }
  todo.updatePropertyWithValue('status', patch.done ? 'COMPLETED' : 'NEEDS-ACTION')
  todo.updatePropertyWithValue('percent-complete', patch.done ? 100 : 0)
  if (patch.done) todo.updatePropertyWithValue('completed', stamp)
  else todo.removeAllProperties('completed')
}

export function serializeTask(previous, patch) {
  if (previous?.locked) throw new Error(t('Alleen-lezen'))
  const calendar = previous ? new ICAL.Component(ICAL.parse(previous.raw)) : new ICAL.Component('vcalendar')
  let todo = calendar.getFirstSubcomponent('vtodo')
  const stamp = now()
  if (!previous) {
    calendar.addPropertyWithValue('prodid', '-//OneSpace//Tasks//NL')
    calendar.addPropertyWithValue('version', '2.0')
    todo = new ICAL.Component('vtodo')
    calendar.addSubcomponent(todo)
    todo.addPropertyWithValue('uid', identifier())
    todo.addPropertyWithValue('created', stamp)
    todo.addPropertyWithValue('status', 'NEEDS-ACTION')
    if (patch.fileUrl) todo.addPropertyWithValue('url', patch.fileUrl)
    if (patch.parent) todo.addPropertyWithValue('related-to', clean(patch.parent).replace(/\n/g, ' '))
  }
  if (!todo || !string(todo, 'uid')) throw new Error(t('Ongeldige taak'))
  // Only modify explicitly changed fields. Keep alarm components, custom
  // metadata, related tasks and existing date/time semantics intact.

  if (previous?.url && patch.fileUrl === '') todo.removeAllProperties('url')
  updateDetails(todo, previous, patch)
  updateDates(todo, previous, patch)
  if (patch.done !== undefined && patch.done !== previous?.done) setCompletion(todo, previous, patch, stamp)
  todo.updatePropertyWithValue('last-modified', stamp)
  todo.updatePropertyWithValue('dtstamp', stamp)
  if (previous) todo.updatePropertyWithValue('sequence', (Number(todo.getFirstPropertyValue('sequence')) || 0) + 1)
  return { uid: string(todo, 'uid'), body: calendar.toString() + '\r\n' }
}
