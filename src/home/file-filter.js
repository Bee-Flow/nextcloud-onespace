// SPDX-License-Identifier: AGPL-3.0-or-later

import { fileId } from '../shared/file-id.js'

export { fileFilter } from '../shared/file-filter.js'

// Build all links locally, as for the recent list. Do not follow resource,
// icon or thumbnail URLs supplied by a search result.
export function fileMatches(entries, previous = []) {
  const files = new Map(previous.map((file) => [file.id, file]))
  for (const entry of entries) {
    const id = fileId(entry?.attributes?.fileId)
    const path = entry?.attributes?.path
    const name = entry?.title
    if (!id || files.has(id) || typeof path !== 'string' || typeof name !== 'string' || !name.trim()) continue
    if (!path.startsWith('/') || path.includes('//') || path.includes('/.') || path.split('/').pop() !== name) continue
    files.set(id, { id, path, name, folder: entry.icon === 'icon-folder' })
  }
  return [...files.values()]
}
