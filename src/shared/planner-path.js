// SPDX-License-Identifier: AGPL-3.0-or-later
// Task URLs identify a view, never a draft, title, DAV path or file link.
const filters = new Set(['day', 'important', 'assigned', 'planned', 'done'])
const validBoard = /^[a-zA-Z0-9_-]{1,60}$/

function listId(value) {
  try {
    const id = decodeURIComponent(value)
    return id && id !== '.' && id !== '..' && !/[\\/]/.test(id) && !/\p{Cc}/u.test(id) ? id : ''
  } catch {
    return ''
  }
}

export function taskViewKey(path) {
  if (path === 'today') return 'day'
  if (filters.has(path)) return path
  if (path?.startsWith('list/')) {
    const id = listId(path.slice(5))
    if (id) return 'dav:' + id
  }
  if (path?.startsWith('board/') && validBoard.test(path.slice(6))) return 'plan:' + path.slice(6)
  return 'all'
}

export function taskViewPath(key) {
  if (filters.has(key)) return key
  if (key.startsWith('dav:')) return 'list/' + encodeURIComponent(key.slice(4))
  if (key.startsWith('plan:') && validBoard.test(key.slice(5))) return 'board/' + key.slice(5)
  return ''
}

export function resumeTaskPath(path) {
  return taskViewPath(taskViewKey(path))
}
