// SPDX-License-Identifier: AGPL-3.0-or-later
import { moduleId, readInitialState } from './initial-state.js'
import { generateUrl } from '@nextcloud/router'
import { fetchRequestToken, getRequestToken } from '@nextcloud/auth'
import { t } from './i18n.js'

export const home = readInitialState('home')
export const navigation = readInitialState('navigation')
export const appUrl = (path) => generateUrl('/apps/' + moduleId + '/' + path)

export async function request(url, method = 'GET', data, headers = {}, { signal, retry = true } = {}) {
  const json = data && typeof data === 'object' && !(data instanceof Blob || data instanceof FormData)
  const response = await fetch(url, {
    method,
    signal,
    headers: {
      requesttoken: getRequestToken(),
      Accept: 'application/json',
      ...(json && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    credentials: 'same-origin',
    mode: 'same-origin',
    cache: 'no-store',
    body: json ? JSON.stringify(data) : data,
  })
  // Only retry a request that Nextcloud explicitly rejected before handling it.
  // DAV also returns 412 for uploads with an existing filename.
  if (retry && [401, 412].includes(response.status) && /CSRF/i.test(await response.clone().text())) {
    await fetchRequestToken()
    return request(url, method, data, headers, { signal, retry: false })
  }
  if (!response.ok || response.redirected) throw new Error(t('Verzoek mislukt'), { cause: response.status })
  return response
}
