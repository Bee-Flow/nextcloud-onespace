// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from '../shared/i18n.js'
import { contains } from './geometry.js'
import { tools } from './tools.js'

// The sentinel cannot collide with an object ID in an .osboard file.
export const outside = '!outside'

function candidate(item, actor) {
  if (item.type === 'comment') return null
  const score = Object.keys(item.votes).length
  const label = ['pen', 'arrow'].includes(item.type) ? '' : item.text.trim()
  if (!score && (item.type !== 'note' || !label)) return null
  return {
    id: item.id,
    title: label || tools[item.type].label,
    color: item.color,
    sticky: item.type === 'note' && !!label,
    mine: !!actor && Object.hasOwn(item.votes, actor),
    score,
  }
}
function order(a, b) {
  return b.row.score - a.row.score || a.item.y - b.item.y || a.item.x - b.item.x || (a.item.id < b.item.id ? -1 : 1)
}

// Competition ranking is scoped to the chosen frame. A search must not turn
// the third-place idea into a winner just because the other two are hidden.
export function rankedIdeas(items, frames, scope, actor) {
  const frame = frames.find((item) => item.id === scope)
  if (scope && !frame && (scope !== outside || !frames.length)) return null
  const candidates = []
  for (const item of items) {
    const row = candidate(item, actor)
    if (!row) continue
    if (frame && !contains(frame, item)) continue
    if (scope === outside && frames.some((entry) => contains(entry, item))) continue
    candidates.push({ row, item })
  }
  candidates.sort(order)
  let rank = null
  return candidates.map(({ row }, index) => {
    const prior = candidates[index - 1]?.row.score
    const next = candidates[index + 1]?.row.score
    if (row.score !== prior) rank = row.score ? index + 1 : null
    return { ...row, rank, tied: !!rank && (row.score === prior || row.score === next) }
  })
}

export function shownIdeas(ranked, query, votedOnly) {
  const key = query.trim().toLocaleLowerCase(locale)
  const rows = (ranked || []).filter(
    (row) => (!votedOnly || row.score) && (!key || row.title.toLocaleLowerCase(locale).includes(key)),
  )
  const total = rows.reduce((count, row) => count + row.score, 0)
  const mine = rows.filter((row) => row.mine).length
  return { rows, total, mine, maximum: ranked?.[0]?.score || 0 }
}

function cell(value) {
  const text = String(value)
    .replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, ' ')
    .trim()
  const first = text.normalize('NFKC').replace(/^[\s\p{Cf}]+/u, '')
  // Spreadsheet importers may interpret quoted text as a formula.
  const safe = /^[=+@-]/u.test(first) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function resultsCsv(rows) {
  const heading = [t('Rang'), t('Idee'), t('Aantal stemmen')].map(cell).join(',')
  // Explicit columns keep account identifiers, drafts and board metadata out.
  const lines = rows.map(({ rank, title, score }) => [rank ?? '', title, score].map(cell).join(','))
  return '\uFEFF' + [heading, ...lines, ''].join('\r\n')
}
