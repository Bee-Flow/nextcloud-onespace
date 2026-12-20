// SPDX-License-Identifier: AGPL-3.0-or-later
import { generateOcsUrl } from '@nextcloud/router'
import { request, home, appUrl } from '../shared/nextcloud.js'
import { deadline, editorRequest } from './session.js'
import { t } from '../shared/i18n.js'

export function documentLink(kind, id) {
  const url = new URL(appUrl(''), location.href)
  url.hash = '/' + kind + '/' + id
  return url.href
}
async function ocs(path, signal) {
  const url = generateOcsUrl('/apps/files_sharing/api/v1/' + path)
  const response = await request(
    url,
    'GET',
    undefined,
    { 'OCS-APIRequest': 'true' },
    { signal: deadline(signal), retry: false },
  )
  const { ocs } = await response.json()
  if (ocs?.meta?.status !== 'ok') throw new Error(t('Delen is niet gelukt. Controleer je rechten.'))
  return ocs.data
}

export async function searchUsers(term, signal) {
  const query = new URLSearchParams({
    search: term,
    itemType: 'file',
    format: 'json',
    'shareType[]': '0',
    perPage: '10',
  })
  const result = await ocs('sharees?' + query, signal)
  const users = new Map()
  for (const { value, label } of [...(result.exact?.users || []), ...(result.users || [])]) {
    if (value?.shareType !== 0 || !value.shareWith || value.shareWith === home.user) continue
    users.set(value.shareWith, { uid: value.shareWith, label: label || value.shareWith })
  }
  return [...users.values()].slice(0, 10)
}

export async function invite({ id, path, etag }, recipient, edit, signal) {
  await editorRequest(id, 'invite', 'POST', { path, etag, recipient, edit }, signal)
}
