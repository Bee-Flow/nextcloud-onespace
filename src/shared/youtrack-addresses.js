// SPDX-License-Identifier: AGPL-3.0-or-later
import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'
import { PasswordConfirmationCancelledError, withStrictPasswordConfirmation } from '@nextcloud/password-confirmation'

const endpoint = generateUrl('/apps/onespace/planner/youtrack/addresses')
const checkEndpoint = generateUrl('/apps/onespace/planner/youtrack/check-address')
export const addressesAnchor = '#onespace-youtrack-addresses'

export async function checkYouTrackAddress(url, signal) {
  const { data } = await axios.post(checkEndpoint, { url }, { signal })
  return data
}

export async function listYouTrackAddresses() {
  return (await axios.get(endpoint)).data.addresses
}

export async function changeYouTrackAddress(url, allow) {
  try {
    return await withStrictPasswordConfirmation(async (client) => (await client.post(endpoint, { url, allow })).data)
  } catch (error) {
    if (!(error instanceof PasswordConfirmationCancelledError)) throw error
  }
}

export function youTrackAddressError(error, t, fallback) {
  const code = error?.response?.data?.code
  if (code === 'youtrack_invalid_address') return t('Dit is geen geldige HTTPS-basis-URL voor YouTrack.')
  return fallback
}

export function youTrackSettingsLink(settingsUrl) {
  if (!settingsUrl) return ''
  try {
    const url = new URL(settingsUrl, window.location.href)
    if (url.origin === window.location.origin && url.hash === addressesAnchor && !url.username && !url.password) {
      return url.href
    }
  } catch {
    return ''
  }
  return ''
}
