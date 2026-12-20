// SPDX-License-Identifier: AGPL-3.0-or-later
import { generateRemoteUrl } from '@nextcloud/router'
import { home, request } from '../shared/nextcloud.js'
import { fileId } from '../shared/file-id.js'
import { bytes, metadata } from './files.js'
import { deadline } from './session.js'
import { checkSource, fileStem, formats } from './documents.js'

const query =
  '<d:propfind xmlns:d="DAV:" xmlns:nc="http://nextcloud.org/ns"><d:prop><d:getlastmodified/><d:getcontentlength/><d:resourcetype/><nc:version-label/></d:prop></d:propfind>'

function directory(id) {
  if (!home.editors?.versions || !fileId(id)) throw new Error('', { cause: 404 })
  return generateRemoteUrl('dav/versions/') + encodeURIComponent(home.user) + '/versions/' + id + '/'
}

// Never follow hrefs from the DAV listing. Only accept IDs, then reconstruct
// the read URL under the signed-in user's own versions collection.
export async function listVersions(id, signal) {
  const response = await request(
    directory(id),
    'PROPFIND',
    query,
    {
      Depth: '1',
      Accept: 'application/xml',
      'Content-Type': 'application/xml',
    },
    { signal: deadline(signal) },
  )
  const xml = new DOMParser().parseFromString(await (await bytes(response, 4 * 1024 * 1024)).text(), 'application/xml')
  if (xml.documentElement.localName !== 'multistatus') throw new Error('', { cause: 422 })
  const result = []
  for (const row of xml.getElementsByTagNameNS('DAV:', 'response')) {
    if (row.getElementsByTagNameNS('DAV:', 'collection').length) continue
    const prop = (tag, ns = 'DAV:') => row.getElementsByTagNameNS(ns, tag)[0]?.textContent || ''
    const revision = fileId(prop('href').split('/').pop())
    const time = Date.parse(prop('getlastmodified'))
    const size = Number(prop('getcontentlength'))
    if (revision && Number.isFinite(time))
      result.push({
        revision,
        time,
        size,
        label: prop('version-label', 'http://nextcloud.org/ns').slice(0, 160),
      })
  }
  return result.sort((a, b) => b.time - a.time)
}

export async function openVersion(kind, path, signal) {
  const [id, action, revision, ...extra] = path.split('/')
  if (extra.length || action !== 'versions' || !fileId(id) || !fileId(revision)) throw new Error('', { cause: 404 })
  const url = directory(id) + revision
  const archived = await metadata(id, {}, signal)
  checkSource(kind, archived.name, 0)
  const response = await request(url, 'GET', undefined, { Accept: '*/*' }, { signal: deadline(signal, 60000) })
  const data = await bytes(response, formats[kind].max)
  const stem = fileStem(archived.name)
  const date = new Date(response.headers.get('Last-Modified') || '')
  const label = Number.isFinite(date.getTime())
    ? date.toISOString().slice(0, 19).replace('T', ' ').replaceAll(':', '.') + ' UTC'
    : revision
  const source = new File([data], stem + ' - ' + label + archived.name.slice(stem.length), { type: data.type })
  // No current file ID here. The editor must only offer to create a new file.
  return { file: null, archived, history: path, source }
}
