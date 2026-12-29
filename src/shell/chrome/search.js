// SPDX-License-Identifier: AGPL-3.0-or-later
const keywords = {
  planner: 'deck kanban board bord sprint planning poker',
  tasks: 'my tasks mijn taken todo to do taak',
  diagrams: 'diagram visio vsdx graphml flowchart schema',
  photoeditor: 'image photo editor photos foto bewerken',
  whiteboards: 'whiteboard miro canvas brainstorm workshop',
  calendar: 'agenda kalender calendar afspraken vergadering meeting plannen',
  bookings: 'afspraaklinks boekingen bookings booking links',
  spreed: 'chat gesprekken',
}

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

// Prefer the app's own name over aliases. For example, "Photos" should
// select Photos before Photo editor, which also handles image searches.
function score(app, parent, query, words) {
  if (!query) return 1
  const name = normalize(app.name)
  if (name === query) return 4
  if (name.startsWith(query)) return 3
  if (words.every((word) => name.includes(word))) return 2
  // A destination can include its app name, as in "Planner My tasks".
  const context = app.parent ? normalize(parent.name) : ''
  const terms = [name, keywords[app.id], context].join(' ')
  return words.every((word) => terms.includes(word)) ? 1 : 0
}

export function searchApps(apps, input) {
  const query = normalize(input)
  const words = query.split(/\s+/)
  const matches = new Map()
  for (const app of apps.values()) {
    const id = app.parent || app.id
    const parent = apps.get(id)
    if (!parent) continue
    const rank = score(app, parent, query, words)
    if (!rank) continue
    // Keep a single tile and pin for the parent app. Search can still
    // surface a child such as My tasks as a direct destination.
    const previous = matches.get(id)
    if (!previous || rank > previous.rank || (rank === previous.rank && !app.parent)) {
      matches.set(id, { app, rank })
    }
  }
  const sorted = [...matches].sort(([, a], [, b]) => b.rank - a.rank)
  return new Map(sorted.map(([id, match]) => [id, match.app]))
}
