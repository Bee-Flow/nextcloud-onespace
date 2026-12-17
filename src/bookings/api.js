// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from '../shared/i18n.js'
import { generateRemoteUrl, generateUrl } from '@nextcloud/router'
import { getRequestToken } from '@nextcloud/auth'
import { home, request } from '../shared/nextcloud.js'
import { getZone } from './model.js'

const configs = generateUrl('/apps/calendar/v1/appointment_configs')
const publicPath = (c) => generateUrl('/apps/calendar/appointment/{token}', { token: c.token })
export const shareUrl = (c) => new URL(publicPath(c) + '?weergave=onespace', location.href).href

async function calendar(url, method = 'GET', payload) {
  const response = await request(url, method, payload)
  const result = await response.json()
  if (result.status !== 'success') throw new Error(t('Agenda kon de gegevens niet verwerken.'))
  return result.data
}

export const links = () => calendar(configs)

export function available(config, date) {
  const query = new URLSearchParams({ dateSelected: date, timeZone: getZone(config) })
  return calendar(publicPath(config) + '/slots?' + query)
}

export async function save(source, payload) {
  if (!source) return calendar(configs, 'POST', payload)
  await checkCurrent(source)
  return calendar(configs + '/' + source.id, 'PUT', payload)
}

export async function revoke(source) {
  await checkCurrent(source)
  await calendar(configs + '/' + source.id, 'DELETE')
}

// Calendar 6 has no If-Match for appointment configs. Check for changes in a
// second tab / Calendar before updating the entire config or removing a link.
async function checkCurrent(source) {
  const current = (await links()).find((c) => c.id === source.id)
  if (JSON.stringify(current) !== JSON.stringify(source)) throw new Error(t('Gewijzigd'), { cause: 409 })
}

export function failure(e, fallback) {
  switch (e.cause) {
    case 401:
    case 412:
      return t('Meld je opnieuw aan om de gegevens van Agenda te gebruiken.')
    case 403:
      return t('Je hebt geen toegang tot deze gegevens. Controleer je agendarechten.')
    case 404:
      return t('Agenda of deze afspraaklink is niet beschikbaar. Vernieuw het overzicht.')
    case 409:
      return t('Deze link is intussen gewijzigd of ingetrokken. Vernieuw het overzicht voordat je verdergaat.')
    case 422:
      return t('Agenda accepteert deze instellingen niet. Controleer de tijden en de periode.')
    case 429:
      return t('Te veel aanvragen kort na elkaar. Probeer het over een paar minuten opnieuw.')
    default:
      return fallback
  }
}

// Discover calendars without fetching events or attendee data. Only consider
// properties returned in a successful propstat and calendars supporting VEVENT.
export async function calendars() {
  const ns = {
    d: 'DAV:',
    c: 'urn:ietf:params:xml:ns:caldav',
    oc: 'http://owncloud.org/ns',
    nc: 'http://nextcloud.org/ns',
  }
  const body = `<?xml version="1.0"?>
    <d:propfind xmlns:d="${ns.d}" xmlns:c="${ns.c}" xmlns:oc="${ns.oc}" xmlns:nc="${ns.nc}">
      <d:prop><d:resourcetype/><d:displayname/><d:current-user-privilege-set/>
        <c:supported-calendar-component-set/><oc:owner-principal/><nc:deleted-at/>
      </d:prop>
    </d:propfind>`
  const url = generateRemoteUrl('dav/calendars/') + encodeURIComponent(home.user) + '/'
  const response = await fetch(url, {
    method: 'PROPFIND',
    body,
    credentials: 'same-origin',
    mode: 'same-origin',
    cache: 'no-store',
    headers: { Depth: '1', 'Content-Type': 'application/xml', requesttoken: getRequestToken() },
  })
  if (!response.ok || response.redirected) throw new Error(t('Agenda’s ophalen mislukt'), { cause: response.status })
  const xml = new DOMParser().parseFromString(await response.text(), 'application/xml')
  if (xml.querySelector('parsererror')) throw new Error(t('Onleesbaar antwoord van Agenda'))
  const results = []
  const all = (root, group, key) => Array.from(root?.getElementsByTagNameNS(ns[group], key) || [])
  for (const resource of all(xml, 'd', 'response')) {
    const ok = all(resource, 'd', 'propstat').filter((row) => /\s2\d\d\b/.test(all(row, 'd', 'status')[0]?.textContent))
    const prop = (group, key) => ok.flatMap((row) => all(row, group, key))[0]
    const type = prop('d', 'resourcetype')
    if (
      !all(type, 'c', 'calendar').length ||
      all(type, 'nc', 'deleted-calendar').length ||
      prop('nc', 'deleted-at')?.textContent
    )
      continue
    const components = all(prop('c', 'supported-calendar-component-set'), 'c', 'comp')
    if (components.length && !components.some((c) => c.getAttribute('name') === 'VEVENT')) continue
    const path = all(resource, 'd', 'href')[0]?.textContent
    if (!path) continue
    const uri = decodeURIComponent(path.split('/').filter(Boolean).at(-1))
    const rights = prop('d', 'current-user-privilege-set')
    const writable = ['write', 'bind'].some((key) => all(rights, 'd', key).length)
    const owner = decodeURIComponent(prop('oc', 'owner-principal')?.textContent || '')
    const owned = owner.replace(/\/$/, '').endsWith('principals/users/' + home.user)
    results.push({ uri, name: prop('d', 'displayname')?.textContent || uri, writable, owned })
  }
  return results.sort((a, b) => Number(b.owned) - Number(a.owned) || a.name.localeCompare(b.name, locale))
}
