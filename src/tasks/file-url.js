// SPDX-License-Identifier: AGPL-3.0-or-later
import { fileId } from '../shared/file-id.js'

// A VTODO may have been imported from another app. Only expose links that
// match a canonical Nextcloud file URL on this server and installation path.
export function taskFileUrl(root, item, draftId) {
  const id = item ? item.url?.startsWith(root) && fileId(item.url.slice(root.length)) : fileId(draftId)
  return id ? root + id : ''
}
