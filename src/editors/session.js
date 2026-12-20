// SPDX-License-Identifier: AGPL-3.0-or-later
import { appUrl, home, request } from '../shared/nextcloud.js'

// Never let a stalled read hold a board's write queue indefinitely. If a
// write times out, reconcile against the server before attempting it again.
export function deadline(signal, milliseconds = 15000) {
  const expiry = AbortSignal.timeout(milliseconds)
  return signal ? AbortSignal.any([signal, expiry]) : expiry
}

// A Nextcloud login in a second tab can change the user while this tab still
// has an editable draft. A refreshed CSRF token alone does not bind the draft
// to the original account, especially when both accounts can edit the file.
export async function editorRequest(id, action, method, data, signal) {
  const headers = { 'X-OneSpace-Actor': home.editors?.actor || '' }
  try {
    return await request(appUrl('editors/' + id + '/' + action), method, data, headers, {
      signal: deadline(signal, method === 'PUT' || (data?.snapshot && !data.since) ? 60000 : 15000),
    })
  } catch (error) {
    if (error.cause === 200 || (error.cause === 412 && !(await sameSession(signal)))) error.cause = 401
    throw error
  }
}

export async function sameSession(signal) {
  try {
    const response = await request(appUrl('editors/session'), 'POST', {}, {}, { signal: deadline(signal) })
    return (await response.json()).account === home.editors?.actor
  } catch {
    return false
  }
}
