// SPDX-License-Identifier: AGPL-3.0-or-later
// New servers use a stable ID cursor so editing a title or a date cannot
// reorder later pages. Older servers return one complete, sorted list.
export async function readBoards(request, view = 'summary') {
  const options = { summary: 'limit=80', assigned: 'assigned=1&limit=12', details: 'details=1&limit=2' }
  const result = []
  let after = ''
  for (;;) {
    const { boards, next } = await request('boards?' + options[view] + (after ? '&after=' + after : ''))
    if (!Array.isArray(boards)) throw new Error('Invalid Planner response')
    if (after === '' && next === undefined) return boards
    for (const board of boards) {
      if (typeof board.id !== 'string' || !/^[a-f0-9]{24}$/.test(board.id) || board.id <= after) {
        throw new Error('Invalid Planner page')
      }
      result.push(board)
      after = board.id
    }
    if (next === null) break
    if (!boards.length || next !== after) throw new Error('Invalid Planner cursor')
  }
  const order = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
  return result.sort((a, b) => b.changed - a.changed || order.compare(a.title, b.title))
}
