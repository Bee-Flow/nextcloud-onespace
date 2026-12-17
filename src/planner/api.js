// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { getRequestToken, fetchRequestToken } from '@nextcloud/auth'
import { appUrl } from '../shared/nextcloud.js'
import { readBoards } from './pages.js'

function error(status, body) {
  const cases = {
    400: t('Controleer de ingevulde gegevens.'),
    401: t('Je sessie is verlopen. Meld je opnieuw aan.'),
    403: t('Je hebt hier geen toegang toe.'),
    404: t('Dit onderdeel is niet meer beschikbaar.'),
    409: t('Iemand heeft het bord intussen gewijzigd. Controleer de nieuwe versie.'),
    413: t('Het bestand is groter dan de server toestaat.'),
    429: t('Er zijn te veel verzoeken. Probeer het over een paar minuten opnieuw.'),
  }
  const message = typeof body.error === 'string' && body.error.length <= 350 && status < 500 ? body.error : ''
  return Object.assign(
    new Error(
      message || cases[status] || t('De wijziging is niet gelukt. Controleer je verbinding en probeer het opnieuw.'),
    ),
    { status, code: body.code },
  )
}

export async function call(path, data, { binary = false, signal, retried = false } = {}) {
  const upload = data instanceof FormData
  const headers = { requesttoken: getRequestToken(), Accept: binary ? '*/*' : 'application/json' }
  if (data && !upload) headers['Content-Type'] = 'application/json'
  const r = await fetch(appUrl('planner/' + path), {
    credentials: 'same-origin',
    mode: 'same-origin',
    cache: 'no-store',
    signal,
    headers,
    method: data ? 'POST' : 'GET',
    body: data ? (upload ? data : JSON.stringify(data)) : undefined,
  })
  if (!retried && [401, 412].includes(r.status) && /CSRF/i.test(await r.clone().text())) {
    await fetchRequestToken()
    return call(path, data, { binary, signal, retried: true })
  }
  if (!r.ok || r.redirected) throw error(r.redirected ? 401 : r.status, await r.json().catch(() => ({})))
  if (binary) return r.blob()
  return r.json()
}

export const boards = (details) => readBoards(call, details ? 'details' : 'summary')
export const assignedBoards = () => readBoards(call, 'assigned')
export const getBoard = (id, version) => call('boards/' + encodeURIComponent(id) + (version ? '?since=' + version : ''))
export const createBoard = (data) => call('boards', data)
export const changeBoard = (board, action, data = {}) =>
  call('boards/' + encodeURIComponent(board.id), { version: action === 'poker.vote' ? 0 : board.version, action, data })
export function upload(board, cardId, file) {
  const data = new FormData()
  data.append('version', String(board.version))
  data.append('cardId', cardId)
  data.append('file', file)
  return call('boards/' + encodeURIComponent(board.id) + '/files', data)
}
export async function download(board, file) {
  const blob = await call('boards/' + encodeURIComponent(board.id) + '/files/' + encodeURIComponent(file.id), null, {
    binary: true,
  })
  saveAs(blob, file.name)
}
export function saveAs(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = name
  link.href = url
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 120000)
}
export const tasksChanged = (detail) => window.dispatchEvent(new CustomEvent('wp:tasks-changed', { detail }))
