// SPDX-License-Identifier: AGPL-3.0-or-later

// Keep large server identifiers as strings. A rounded number could open a different file.
export function fileId(value) {
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) return ''
  return /^[1-9]\d{0,18}$/.test(value) ? String(value) : ''
}
