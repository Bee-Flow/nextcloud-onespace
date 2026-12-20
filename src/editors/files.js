// SPDX-License-Identifier: AGPL-3.0-or-later
import { generateRemoteUrl } from '@nextcloud/router'
import { appUrl, home, request } from '../shared/nextcloud.js'
import { t } from '../shared/i18n.js'
import { deadline, editorRequest } from './session.js'
import { fileId } from '../shared/file-id.js'
import { accepts, checkSource, checkFile, checkPath, formats, validSegment } from './documents.js'

const base = generateRemoteUrl('dav/files/') + encodeURIComponent(home.user) + '/'
function dav(path) {
  return base + checkPath(path).split('/').filter(Boolean).map(encodeURIComponent).join('/')
}

const query =
  '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:resourcetype/><d:getetag/><d:getcontentlength/><d:getlastmodified/><oc:permissions/></d:prop></d:propfind>'
const field = (row, tag, ns = 'DAV:') => row.getElementsByTagNameNS(ns, tag)[0]?.textContent || ''
const oc = (row, tag) => field(row, tag, 'http://owncloud.org/ns')
const revision = (etag) => etag?.replace(/^"|"$/g, '') || ''
const stale = () => new Error(t('Het bestand is gewijzigd.'), { cause: 412 })

export async function bytes(response, limit) {
  if (Number(response.headers.get('content-length')) > limit) throw new Error('', { cause: 413 })
  const stream = response.body?.getReader()
  if (!stream) throw new Error(t('Er zijn geen gegevens ontvangen.'))
  const parts = []
  let size = 0
  while (true) {
    const { done, value } = await stream.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await stream.cancel()
      throw new Error('', { cause: 413 })
    }
    parts.push(value)
  }
  return new Blob(parts, { type: response.headers.get('content-type')?.split(';')[0] || 'application/octet-stream' })
}

async function properties(path, depth, signal) {
  const response = await request(
    dav(path) + (depth && path !== '/' ? '/' : ''),
    'PROPFIND',
    query,
    { Depth: String(depth), Accept: 'application/xml', 'Content-Type': 'application/xml' },
    { signal: deadline(signal, 60000) },
  )
  const xml = new DOMParser().parseFromString(await (await bytes(response, 16 * 1024 * 1024)).text(), 'application/xml')
  if (xml.documentElement.localName !== 'multistatus') throw new Error(t('De bestandslijst kon niet worden gelezen.'))
  return Array.from(xml.getElementsByTagNameNS('DAV:', 'response'))
}

function describe(row) {
  const id = fileId(oc(row, 'fileid'))
  const href = field(row, 'href').replace(/\/$/, '')
  const name = decodeURIComponent(href.slice(href.lastIndexOf('/') + 1))
  const folder = !!row.getElementsByTagNameNS('DAV:', 'collection').length
  const bytes = Number(field(row, 'getcontentlength'))
  return {
    id,
    name,
    folder,
    bytes,
    mtime: Date.parse(field(row, 'getlastmodified')) / 1000,
    etag: revision(field(row, 'getetag')),
  }
}

export async function listFiles(kind, path, signal) {
  const [self, ...rows] = await properties(path, 1, signal)
  if (!self || !describe(self).folder) throw new Error('', { cause: 404 })
  const folders = [],
    files = []
  for (const row of rows) {
    const file = describe(row)
    if (!file.id || !validSegment(file.name) || file.name.startsWith('.')) continue
    if (file.folder) folders.push(file)
    else if (accepts(kind, file.name)) files.push(file)
  }
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })
  const permissions = oc(self, 'permissions')
  return {
    items: [...folders.sort(byName), ...files.sort(byName)],
    writable: !permissions || permissions.includes('C'),
  }
}

export async function recent(kind, signal, shared = false) {
  const response = await request(
    appUrl(shared ? 'items/shared' : 'items/recent'),
    'GET',
    undefined,
    {},
    { signal: deadline(signal) },
  )
  const { items } = await response.json()
  return items.filter((file) => !file.folder && fileId(file.id) && accepts(kind, file.name)).slice(0, 12)
}

// A read can overlap another participant's DAV write between resolving the
// file and reading its bytes. Retry just these transient read conflicts.
// The live synchronizer has its own queue. Never replay a mutation here.
async function readMetadata(id, body, signal) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await editorRequest(id, 'open', 'POST', body, signal)
    } catch (error) {
      if (body.join || body.leave || attempt >= 2 || ![409, 423].includes(error.cause)) throw error
      await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)))
      signal?.throwIfAborted()
    }
  }
}

export async function metadata(id, body = {}, signal) {
  if (!fileId(id)) throw new Error('', { cause: 404 })
  const response = await readMetadata(id, body, signal)
  const meta = checkFile(await response.json(), id)
  if (meta.account !== home.editors?.actor) throw new Error('', { cause: 401 })
  return meta
}

export async function loadContent(kind, meta, signal) {
  checkSource(kind, meta.name, meta.bytes)
  const response = await request(
    dav(meta.path),
    'GET',
    undefined,
    { Accept: '*/*', 'If-Match': '"' + meta.etag + '"' },
    { signal: deadline(signal, 60000) },
  )
  const tag = revision(response.headers.get('etag'))
  if (tag && tag !== meta.etag) throw stale()
  const data = await bytes(response, formats[kind].max)
  if (data.size !== meta.bytes) throw stale()
  return data
}

export async function openDocument(kind, id, signal) {
  if (kind === 'whiteboards') {
    const { content, ...file } = await metadata(id, { snapshot: true }, signal)
    return { file, source: boardSource(file, content) }
  }
  const { content, ...file } = await metadata(id, kind === 'diagrams' ? { snapshot: true } : {}, signal)
  if (kind === 'diagrams' && file.name.toLowerCase().endsWith('.drawio')) {
    checkSource(kind, file.name, file.bytes)
    if (!file.revision || typeof content !== 'string') throw stale()
    const source = new Blob([content], { type: 'application/xml' })
    if (source.size !== file.bytes) throw stale()
    return { file, source }
  }
  const source = await loadContent(kind, file, signal)
  return { file, source }
}

// Only a previously opened native diagram can be replaced. The server
// checks the path, permissions and exact previous contents under a write lock.
export async function storeFile(path, data, original, signal) {
  const headers = { 'Content-Type': data.type || 'application/octet-stream' }
  if (original) {
    if (!original.revision || !original.editable || !original.name.toLowerCase().endsWith('.drawio')) throw stale()
    const response = await editorRequest(
      original.id,
      'diagram',
      'PUT',
      { revision: original.revision, path, content: await data.text() },
      signal,
    )
    return checkFile(await response.json(), original.id)
  }
  headers['If-None-Match'] = '*'
  const sent = await request(dav(path), 'PUT', data, headers, { signal: deadline(signal, 120000), retry: false })
  const tag = revision(sent.headers.get('etag'))
  const [row] = await properties(path, 0, signal)
  const file = describe(row)
  if (!file.id || file.folder || (tag && file.etag !== tag)) throw stale()
  const saved = await metadata(file.id, {}, signal)
  if (saved.etag !== file.etag || saved.path !== path || saved.bytes !== data.size) throw stale()
  return saved
}

export function boardSource(file, content) {
  checkSource('whiteboards', file.name, file.bytes)
  if (!file.revision || typeof content !== 'string') throw stale()
  const source = new Blob([content], { type: 'application/json' })
  if (source.size !== file.bytes) throw stale()
  return source
}

export async function updateTimer(id, action, seconds, revision, signal) {
  const response = await editorRequest(id, 'timer', 'POST', { action, seconds, revision }, signal)
  return (await response.json()).timer
}

export async function writeBoard(file, body, signal) {
  const response = await editorRequest(file.id, 'board', 'PUT', { revision: file.revision, ...body }, signal)
  return checkFile(await response.json(), file.id)
}
