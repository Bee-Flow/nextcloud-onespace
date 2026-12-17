// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from '../shared/i18n.js'
import { addDays } from '../shared/dates.js'

const ids = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
export const important = (item) => ['high', 'urgent'].includes(item.priority)
const compare = (a, b) =>
  ids.compare(a.due || '9999', b.due || '9999') ||
  Number(important(b)) - Number(important(a)) ||
  ids.compare(a.title, b.title)

function dueBucket(due, today, tomorrow, nextWeek) {
  if (!due) return 5
  if (due < today) return 0
  if (due === today) return 1
  if (due === tomorrow) return 2
  return due <= nextWeek ? 3 : 4
}

export function groupTasks(tasks, groupBy, today) {
  const dates = [t('Te laat'), t('Vandaag'), t('Morgen'), t('Komende 7 dagen'), t('Later'), t('Geen einddatum')]
  const tomorrow = addDays(today, 1),
    nextWeek = addDays(today, 7)
  const result = new Map()
  for (const task of tasks) {
    let name = t('Taken'),
      order = 0
    if (task.done) {
      name = t('Voltooid')
      order = 100
    } else if (groupBy === 'due') {
      order = dueBucket(task.due, today, tomorrow, nextWeek)
      name = dates[order]
    } else if (groupBy === 'source') name = task.source
    else if (groupBy === 'priority') {
      order = ['urgent', 'high', 'normal', 'low'].indexOf(task.priority)
      name = [t('Urgent'), t('Hoog'), t('Normaal'), t('Laag')][order] || t('Normaal')
    }
    const key = JSON.stringify([name, order, groupBy === 'source' && !task.done ? task.sourceKey : ''])
    if (!result.has(key)) result.set(key, { name, key, order, items: [] })
    result.get(key).items.push(task)
  }
  return [...result.values()]
    .sort((a, b) => a.order - b.order || ids.compare(a.name, b.name))
    .map((g) => ({
      ...g,
      items: g.items.sort(groupBy === 'alpha' ? (a, b) => ids.compare(a.title, b.title) : compare),
    }))
}

// Task identifiers are scoped to a list. A Planner card with a similar
// id must never appear as the parent or child of a CalDAV task.
export function taskFamily(tasks) {
  const listKey = (task, id) => JSON.stringify([task.sourceKey, id])
  const parents = new Map(),
    children = new Map()
  for (const item of tasks) {
    if (item.boardId) continue
    parents.set(listKey(item, item.id), item)
    if (item.parent) {
      const key = listKey(item, item.parent)
      if (!children.has(key)) children.set(key, [])
      children.get(key).push(item)
    }
  }

  return {
    parentOf: (task) => (task?.parent && !task.boardId ? parents.get(listKey(task, task.parent)) : null),
    childrenOf: (task) => (task && !task.boardId ? children.get(listKey(task, task.id)) || [] : []),
  }
}
