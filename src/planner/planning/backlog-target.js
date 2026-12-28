// SPDX-License-Identifier: AGPL-3.0-or-later
export function backlogTarget(id) {
  const backlog = id === 'backlog' || id === '-'
  return { backlog, sprint: backlog || id === 'board' ? '' : id }
}
