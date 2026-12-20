// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { types } from './model.js'
import { home } from '../shared/nextcloud.js'
import { assignedBoards, changeBoard, getBoard, tasksChanged } from './api.js'

// The Tasks view consumes only this adapter and these display options.
export { types, priorities, palette } from './model.js'

export async function listPlannerTasks() {
  const all = await assignedBoards()
  return all
    .filter((board) => !board.deleted && !board.archived)
    .flatMap((board) => {
      const active = new Set(board.lists.filter((l) => !l.deleted && !l.archived).map((l) => l.id))
      const labels = new Map(board.labels.map((l) => [l.id, l.title]))
      return board.cards
        .filter((c) => !c.archived && !c.deleted && active.has(c.list) && c.assignees.includes(home.user))
        .map((c) => ({
          key: board.id + '-' + c.id,
          id: c.id,
          boardId: board.id,
          title: c.title,
          source: board.title,
          // Older card data can lack a type. Keep the rest of the task list usable.
          type: Object.hasOwn(types, c.type) ? c.type : 'task',
          start: c.start || '',
          due: c.due || '',
          priority: c.priority,
          done: c.status === 'done',
          path: board.id + '/kaart/' + c.id,
          labels: c.labels.map((id) => labels.get(id)).filter(Boolean),
          readOnly: board.role === 'viewer',
          description: c.description,
        }))
    })
}

export async function completePlannerTask(task, done) {
  const { board } = await getBoard(task.boardId)
  const card = board.cards.find((c) => c.id === task.id)
  if (!card || card.archived || card.deleted || !card.assignees.includes(home.user))
    throw new Error(t('Deze kaart staat niet meer op jouw lijst.'))
  if ((card.status === 'done') === done) return
  const patch = { id: card.id, status: done ? 'done' : 'todo' }
  const target = board.lists.find((l) => !l.deleted && !l.archived && Boolean(l.done) === done)
  const from = board.lists.find((l) => l.id === card.list)
  if (target && from && Boolean(from.done) !== done) patch.list = target.id
  await changeBoard(board, 'card.update', patch)
  tasksChanged()
}
