// SPDX-License-Identifier: AGPL-3.0-or-later
import { locale } from './i18n.js'

export function fileSize(bytes) {
  if (bytes < 0) return '—'
  const n = Math.min(4, Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)))
  return (
    (bytes / 1024 ** n).toLocaleString(locale, { maximumFractionDigits: 1 }) + ' ' + ['B', 'kB', 'MB', 'GB', 'TB'][n]
  )
}
