// SPDX-License-Identifier: AGPL-3.0-or-later
import { loadState } from '@nextcloud/initial-state'

export const moduleId = 'onespace'

// Native Nextcloud pages have navigation data but no OneSpace home data.
// Defer each read and preserve Nextcloud's optional fallback argument.
export function readInitialState(key, ...fallback) {
  return loadState(moduleId, key, ...fallback)
}
