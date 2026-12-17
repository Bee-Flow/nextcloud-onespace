// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { saveAs } from '../api.js'
import { types, priorities, states } from '../model.js'

function csvCell(value) {
  const text = String(value ?? '')
  // eslint-disable-next-line no-control-regex -- Protect spreadsheet cells even after leading control bytes.
  const escaped = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? "'" + text : text
  return '"' + escaped.replaceAll('"', '""') + '"'
}

export function exportBoard(p, format) {
  const stem = p.board.title.replace(/[^\p{L}\p{N} _.-]/gu, '-').slice(0, 100) || t('Planner')
  if (format === 'json') {
    // Votes in the current planning session are private.
    const snapshot = { ...p.board }
    delete snapshot.poker
    saveAs(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }), stem + '.json')
    return
  }
  const lines = [
    [
      t('Kaart'),
      t('Type'),
      t('Titel'),
      t('Beschrijving'),
      t('Kolom'),
      t('Status'),
      t('Prioriteit'),
      t('Bovenliggende kaart'),
      t('Planning'),
      t('Startdatum'),
      t('Deadline'),
      t('Punten'),
      t('Toegewezen aan'),
      t('Labels'),
      t('Checklist'),
      t('Afhankelijk van'),
      t('Link'),
    ],
    ...p.cards.map((c) => [
      p.key(c),
      types[c.type].label,
      c.title,
      c.description,
      p.listById(c.list)?.title,
      states[c.status].label,
      priorities[c.priority].label,
      c.parent && p.cardById(c.parent) ? p.key(p.cardById(c.parent)) : '',
      c.backlog ? t('Backlog') : p.sprintById(c.sprint)?.title,
      c.start,
      c.due,
      c.points,
      c.assignees.map(p.nameOf).join(', '),
      p
        .labelList(c)
        .map((l) => l.title)
        .join(', '),
      c.checks.map((step) => (step.done ? '[x] ' : '[ ] ') + step.text).join('\n'),
      c.depends.map(p.cardById).filter(Boolean).map(p.key).join(', '),
      p.link('kaart', c.id),
    ]),
  ]
  saveAs(
    new Blob(['\ufeff', lines.map((row) => row.map(csvCell).join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
    stem + '.csv',
  )
}
