// SPDX-License-Identifier: AGPL-3.0-or-later
import { important } from './task-groups.js'

export function dayTasks(tasks, date, today) {
  const planned = [],
    overdue = []
  for (const task of tasks) {
    if (task.done || task.deck) continue
    if ((task.due || task.start) === date) planned.push(task)
    else if (date === today && task.due && task.due < today) overdue.push(task)
  }
  const priority = (a, b) => Number(important(b)) - Number(important(a)) || a.title.localeCompare(b.title)
  planned.sort(priority)
  overdue.sort((a, b) => b.due.localeCompare(a.due) || priority(a, b))
  // Keep the selected day first so an old backlog cannot displace today's work.
  return [...planned, ...overdue]
}
