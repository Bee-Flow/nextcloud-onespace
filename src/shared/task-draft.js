// SPDX-License-Identifier: AGPL-3.0-or-later

import { fileId } from './file-id.js'

// A draft travels between authenticated workspace panes in memory. Carry an
// identifier, never a URL, a DAV path or a caller-supplied task description.
export function taskDraft(input) {
  if (typeof input?.title !== 'string') return
  const draft = {
    title: input.title
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 512),
  }
  const id = fileId(input.fileId)
  if (id && draft.title) draft.fileId = id
  return draft
}

export function startFileTask(name, id) {
  const draft = taskDraft({ title: name, fileId: id })
  if (!draft?.fileId) return false
  return !window.dispatchEvent(
    new CustomEvent('wp:navigate', {
      detail: { app: 'tasks', path: 'nieuw', draft },
      cancelable: true,
    }),
  )
}
