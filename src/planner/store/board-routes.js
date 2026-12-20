// SPDX-License-Identifier: AGPL-3.0-or-later
import { active } from '../model.js'

// Only exact top-level destinations are shortcuts. Existing card links,
// directly addressed boards (including archived ones) and Poker keep their paths.
export function boardRoute(path = '') {
  if (path === 'nieuw' || path === 'import') return { dialog: path === 'nieuw' ? 'new' : 'import' }
  if (path === 'boards' || path === 'sprints') return { shortcut: true, tab: path === 'boards' ? 'bord' : 'sprints' }
  if (path === 'poker') return { tab: 'poker' }
  const [id, tab, detail] = path.split('/')
  return { target: /^[\w-]{1,60}$/.test(id) ? id : '', tab, detail }
}

function choose(boards, recent, shortcut) {
  const choices = boards.filter(active)
  return choices.find((b) => b.id === recent) || choices[0] || (!shortcut && boards[0])
}

// A remembered board is a preference, never a grant. A stale preference may
// fall back to another permitted board. An explicit link never calls this code.
export async function preferredBoard({ recent, shortcut, directory, summaryList, getBoard, current, forget }) {
  let previous
  const unavailable = new Set()
  async function read(id) {
    try {
      return (await getBoard(id)).board
    } catch (error) {
      if (![403, 404].includes(error.status)) throw error
      unavailable.add(id)
      if (current()) {
        directory.invalidate(true)
        if (id === recent) forget()
      }
      return null
    }
  }
  if (!directory.fresh() && typeof recent === 'string' && /^[a-f0-9]{24}$/.test(recent)) {
    previous = await read(recent)
    if (active(previous)) return previous
  }
  // Recheck the index once if a selected board disappeared or was archived
  // between the summary read and the detail request.
  for (const force of [false, true]) {
    if (!current() || !(await directory.read(force)) || !current()) return null
    const choice = choose(
      summaryList.value.filter((b) => !unavailable.has(b.id)),
      recent,
      shortcut,
    )
    if (!choice) return null
    if (previous?.id === choice.id && previous.version === choice.version && previous.role === choice.role)
      return previous
    const next = await read(choice.id)
    if (next && (!shortcut || active(next))) return next
    unavailable.add(choice.id)
  }
  return null
}
