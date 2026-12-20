// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { generateRemoteUrl, generateUrl } from '@nextcloud/router'
import { home, request, navigation } from '../shared/nextcloud.js'
import { parseTask, serializeTask, identifier } from './ical.js'
import { taskFileUrl } from './file-url.js'

const fileRoot = new URL(generateUrl('/f/'), location.href).href
export const localFileUrl = (item, draftId) => taskFileUrl(fileRoot, item, draftId)

const root = new URL(generateRemoteUrl('dav/calendars/') + encodeURIComponent(home.user) + '/', location.href)
const ns = 'xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:a="http://apple.com/ns/ical/"'
const xml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const text = (node, key) => node?.getElementsByTagNameNS('*', key)[0]?.textContent || ''
const tags = (node, key) => Array.from(node.getElementsByTagNameNS('*', key))
const listsQuery =
  '<d:propfind ' +
  ns +
  '><d:prop><d:displayname/><d:current-user-privilege-set/><cs:getctag xmlns:cs="http://calendarserver.org/ns/"/><c:supported-calendar-component-set/><a:calendar-color/><oc:calendar-enabled xmlns:oc="http://owncloud.org/ns"/></d:prop></d:propfind>'
const tasksQuery =
  '<c:calendar-query ' +
  ns +
  '><d:prop><d:getetag/><c:calendar-data/></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VTODO"/></c:comp-filter></c:filter></c:calendar-query>'
const xmlHeaders = { 'Content-Type': 'application/xml; charset=utf-8', Accept: 'application/xml' }
const calKeys = (path) => path.split('/').filter(Boolean).map(decodeURIComponent)

async function properties(path, method, body, current, signal) {
  const response = await request(path, method, body, { ...xmlHeaders, Depth: '1' }, { signal })
  // A read started before switching away can finish after the view was hidden.
  // Leave the potentially large XML and iCalendar payloads unparsed in that case.
  if (current && !current()) return []
  const content = await response.text()
  if (current && !current()) return []
  const doc = new DOMParser().parseFromString(content, 'application/xml')
  if (doc.documentElement.localName !== 'multistatus' || doc.documentElement.namespaceURI !== 'DAV:')
    throw new Error(t('Ongeldig antwoord'))
  return tags(doc, 'response').flatMap((row) => {
    const uri = new URL(text(row, 'href'), new URL(path, location.href))
    if (
      uri.origin !== location.origin ||
      uri.username ||
      uri.password ||
      uri.search ||
      uri.hash ||
      !uri.pathname.startsWith(root.pathname) ||
      !uri.pathname.startsWith(new URL(path, location.href).pathname)
    )
      return []
    const ok = tags(row, 'propstat').filter((block) => / 2\d\d\b/.test(text(block, 'status')))
    return ok.map((prop) => ({ href: uri.pathname, prop }))
  })
}

// Coalesce discovery for tasks and events started together. Later visits
// always recheck permissions, even if a previous request is still in flight.
let discovery
export async function listCalendars(current, component = 'VTODO') {
  if (!discovery) {
    discovery = properties(root.href, 'PROPFIND', listsQuery)
    queueMicrotask(() => {
      discovery = null
    })
  }
  const data = await discovery
  if (current && !current()) return []
  return data
    .filter(({ prop }) => tags(prop, 'comp').some((c) => c.getAttribute('name') === component))
    .filter(({ prop }) => component !== 'VEVENT' || !/^(?:0|false)$/i.test(text(prop, 'calendar-enabled').trim()))
    .map(({ href, prop }) => {
      const id = calKeys(href).at(-1)
      const privileges = new Set(tags(prop, 'privilege').map((el) => el.firstElementChild?.localName))
      const permission = (action) => privileges.has(action) || privileges.has('write') || privileges.has('all')
      const color = text(prop, 'calendar-color')
      return {
        href,
        id,
        key: 'dav:' + id,
        name: text(prop, 'displayname') || id,
        color: /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(color) ? color.slice(0, 7) : '#207ec8',
        readOnly: !permission('write-content'),
        add: permission('bind'),
        remove: permission('unbind'),
        rename: permission('write-properties') && !id.startsWith('app-generated--'),
        deck: id.startsWith('app-generated--deck--'),
        // Virtual calendars can be backed by another app without a reliable change tag.
        changeTag: id.startsWith('app-generated--') ? '' : text(prop, 'getctag').trim(),
      }
    })
}

function listInfo(name, color) {
  // eslint-disable-next-line no-control-regex -- Strip control characters before writing XML.
  const value = name.trim().replace(/[\x00-\x1f]/g, ' ')
  if (!value || value.length > 150 || !/^#[a-f0-9]{6}$/i.test(color)) throw new Error(t('Ongeldige lijst'))
  return (
    '<d:displayname>' +
    xml(value) +
    '</d:displayname><a:calendar-color>' +
    color.toUpperCase() +
    'FF</a:calendar-color>'
  )
}
export async function createCalendar(name, color) {
  const id = 'taken-' + identifier()
  const href = root.pathname + id + '/'
  const body =
    '<c:mkcalendar ' +
    ns +
    '><d:set><d:prop>' +
    listInfo(name, color) +
    '<c:supported-calendar-component-set><c:comp name="VTODO"/></c:supported-calendar-component-set></d:prop></d:set></c:mkcalendar>'
  await request(href, 'MKCALENDAR', body, { ...xmlHeaders, 'If-None-Match': '*' })
  return {
    id,
    href,
    key: 'dav:' + id,
    name,
    color,
    readOnly: false,
    add: true,
    remove: true,
    rename: true,
    deck: false,
  }
}
export async function updateCalendar(list, name, color) {
  if (!list.rename) throw new Error(t('Alleen-lezen'))
  const body =
    '<d:propertyupdate ' + ns + '><d:set><d:prop>' + listInfo(name, color) + '</d:prop></d:set></d:propertyupdate>'
  const result = await request(list.href, 'PROPPATCH', body, xmlHeaders)
  const doc = new DOMParser().parseFromString(await result.text(), 'application/xml')
  if (!tags(doc, 'status').length || tags(doc, 'status').some((el) => !/ 2\d\d\b/.test(el.textContent)))
    throw new Error(t('Niet alle wijzigingen zijn opgeslagen.'))
}

// Expand recurring meetings on the CalDAV server. Only ask for instances
// intersecting this day, including exceptions and multi-day events.
export async function readEvents(list, range, signal) {
  const period = `start="${xml(range.start)}" end="${xml(range.end)}"`
  const query = `<c:calendar-query ${ns}>
    <d:prop><c:calendar-data><c:expand ${period}/></c:calendar-data></d:prop>
    <c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT">
      <c:time-range ${period}/>
    </c:comp-filter></c:comp-filter></c:filter>
  </c:calendar-query>`
  const results = await properties(list.href, 'REPORT', query, () => !signal.aborted, signal)
  return results.map(({ href, prop }) => ({ href, raw: text(prop, 'calendar-data') }))
}

export async function readList(list, current) {
  const data = await properties(list.href, 'REPORT', tasksQuery, current)
  const items = []
  let errors = 0
  for (const { href, prop } of data) {
    const raw = text(prop, 'calendar-data')
    if (!raw) {
      errors++
      continue
    }
    try {
      const etag = text(prop, 'getetag')
      const task = parseTask(raw)
      const slug = calKeys(href).at(-1)
      items.push({
        ...task,
        href,
        raw,
        etag,
        key: href,
        deck: list.deck,
        source: list.name,
        sourceKey: list.key,
        readOnly: list.readOnly || task.locked || !etag,
        removable: list.remove && !task.locked && !!etag,
        original:
          navigation.links.tasks && !list.deck
            ? generateUrl('/apps/tasks/calendars/{cal}/tasks/{task}', { cal: list.id, task: slug })
            : '',
      })
    } catch {
      errors++
    }
  }
  return { items, errors }
}
export async function writeTask(list, previous, patch) {
  if (!list || (previous ? previous.readOnly || !previous.etag || previous.sourceKey !== list.key : !list.add))
    throw new Error(t('Geen schrijfrechten'))
  const { uid, body } = serializeTask(previous, patch)
  const href = previous?.href || list.href + encodeURIComponent(uid) + '.ics'
  const response = await request(href, 'PUT', body, {
    'Content-Type': 'text/calendar; charset=utf-8',
    ...(previous ? { 'If-Match': previous.etag } : { 'If-None-Match': '*' }),
  })
  return { href, etag: response.headers.get('etag') }
}
export async function removeTask(item) {
  if (!item?.removable || !item?.etag || item.readOnly) throw new Error(t('Geen schrijfrechten'))
  await request(item.href, 'DELETE', undefined, { 'If-Match': item.etag })
}
