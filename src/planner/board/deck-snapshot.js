// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { dateISO } from '../../shared/dates.js'
import { palette, unique } from '../model.js'

export function number(id) {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error(t('Deck gaf een ongeldige verwijzing terug.'))
  return String(id)
}
const color = (value, fallback) => (/^#?[0-9a-f]{6}$/i.test(value) ? '#' + value.replace(/^#/, '') : fallback)
export const limit = (text, n) =>
  Array.from(String(text ?? ''))
    .slice(0, n)
    .join('')
export const clean = (value, n) =>
  limit(
    String(value || '')
      // eslint-disable-next-line no-control-regex -- Strip control characters from imported data.
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .trim(),
    n,
  )
const rows = (data) => (Array.isArray(data) ? data : [])
function date(value) {
  if (!value) return ''
  if (/^\d{4}-\d\d-\d\d$/.test(value)) return value
  const d = new Date(typeof value === 'number' ? value * 1000 : value)
  return isNaN(d.getTime()) ? '' : dateISO(d)
}

function assignments(c, user) {
  const assignees = [],
    original = []
  for (const row of rows(c.assignedUsers)) {
    const member = row.participant
    const uid = member?.uid ?? member?.primaryKey ?? member
    if (Number(row.type || 0) === 0 && uid === user) assignees.push(uid)
    else if (uid) original.push(clean(member?.displayname || uid, 255))
  }

  return { assignees, original }
}

function mapCard(c, { user, list, first, archived, labels, notices }) {
  const { assignees, original } = assignments(c, user)
  const text = String(c.description ?? '')
  const checks = []
  for (const m of text.matchAll(/^\s*[-+*]\s+\[([xX ])\]\s+(.+)$/gm)) {
    if (clean(m[2], 500)) checks.push({ done: m[1] !== ' ', text: clean(m[2], 500) })
  }
  const assignText = original.length
    ? '\n\n' + t('In Deck toegewezen aan {people}.', { people: original.join(', ') })
    : ''
  // eslint-disable-next-line no-control-regex -- Strip control characters from imported data.
  const description = (text + assignText).trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
  const title = clean(c.title, 255) || t('Deck-kaart {id}', { id: c.id })
  if (description.length > 65535 || String(c.title).length > 255 || checks.length > 500)
    notices.push(t('Ingekorte tekst of checklist op {name}', { name: title }))
  const start = date(c.startdate),
    due = date(c.duedate)
  if (start && due && start > due) notices.push(t('Ongeldige begindatum overgeslagen op {name}', { name: title }))

  return {
    id: 'card' + number(c.id),
    title,
    type: 'task',
    list: list.id,
    status: c.done || list.done ? 'done' : first ? 'todo' : 'busy',
    description: limit(description, 65535),
    assignees: unique(assignees),
    checks: checks.slice(0, 500),
    start: start && due && start > due ? '' : start,
    due,
    archived: Boolean(c.archived || archived),
    color: color(c.color, ''),
    labels: labels.filter((l) => rows(c.labels).some((v) => 'label' + v.id === l.id)).map((l) => l.id),
    depends: unique(rows(c.dependentCards).map((dep) => 'card' + (dep.id || dep))),
    comments: [],
  }
}

// Keep the ordered source list aligned with the converted cards. Attachments
// and comments are fetched only after the user opts in.
export function deckSnapshot({ path, detail, source, archive, withArchived, user }) {
  if (!Array.isArray(source) || !Array.isArray(archive)) throw new Error(t('De kolommen konden niet worden gelezen.'))
  const stacks = source.filter((s) => !s.deletedAt).sort((a, b) => a.order - b.order)
  const labels = rows(detail.labels).map((l, i) => ({
    id: 'label' + number(l.id),
    title: clean(l.title, 60) || t('Label {number}', { number: i + 1 }),
    color: color(l.color, palette[i % palette.length]),
  }))
  const lists = stacks.map((s, i) => ({
    id: 'list' + number(s.id),
    title: clean(s.title, 120) || t('Kolom {number}', { number: i + 1 }),
    done: Boolean(s.isDoneColumn),
    color: s.isDoneColumn ? '#128564' : i === 0 ? '#697D9D' : palette[(i + 1) % palette.length],
  }))
  const seen = new Set(),
    sourceCards = []
  const notices = []
  const cards = []
  for (const [i, s] of stacks.entries()) {
    const archived = rows(archive.find((a) => a.id === s.id)?.cards)
    for (const c of [...rows(s.cards), ...archived].sort((a, b) => a.order - b.order)) {
      if (c.deletedAt || seen.has(c.id) || (!withArchived && c.archived)) continue

      seen.add(c.id)
      cards.push(mapCard(c, { user, list: lists[i], first: i === 0, archived: archived.includes(c), labels, notices }))
      sourceCards.push(c)
    }
  }
  const ids = new Set(cards.map((c) => c.id))
  for (const c of cards) {
    const refs = c.depends.filter((id) => ids.has(id) && id !== c.id)
    if (refs.length !== c.depends.length) notices.push(t('Ontbrekende afhankelijkheid bij {name}', { name: c.title }))
    c.depends = refs
  }
  return {
    path,
    title: detail.title,
    color: color(detail.color, palette[0]),
    seed: { lists, labels, cards },
    sourceCards,
    notices,
  }
}
