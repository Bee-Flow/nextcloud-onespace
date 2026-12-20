// SPDX-License-Identifier: AGPL-3.0-or-later
import { boardBlob, check, maxItems, safeId, validateBoard, validateItem } from './model.js'

const same = (left, right) => left === right || JSON.stringify(left) === JSON.stringify(right)
const indexById = (items) => new Map(items.map((item) => [item.id, item]))

function change(items, { upserts = [], deletes = [] }) {
  check(Array.isArray(upserts) && Array.isArray(deletes))
  check(upserts.length <= maxItems && deletes.length <= maxItems && deletes.every(safeId))
  const incoming = upserts.map(validateItem)
  const ids = new Set([...deletes, ...incoming.map((item) => item.id)])
  check(ids.size === upserts.length + deletes.length)
  const before = indexById(items)
  const after = new Map(before)
  for (const id of deletes) after.delete(id)
  for (const item of incoming) after.set(item.id, item)
  const edits = []
  for (const id of ids) {
    if (!same(before.get(id), after.get(id))) edits.push({ id, from: before.get(id), to: after.get(id) })
  }
  if (!edits.length) return null
  const next = [...after.values()]
  boardBlob(next)
  return { next, edits, size: JSON.stringify(edits).length }
}

// Only revert fields this edit actually changed and that still match our result.
// Restore geometry as a unit and each participant's vote independently.
const geometry = ['x', 'y', 'w', 'h', 'flipX', 'flipY', 'points', 'from', 'to']
function restoreFields(current, from, to) {
  const result = { ...current, votes: { ...current.votes } }
  const sameGeometry = geometry.every((key) => same(current[key], to[key]))
  for (const key of new Set([...Object.keys(to), ...Object.keys(from)])) {
    if (key === 'votes' || same(from[key], to[key])) continue
    // A participant can still vote on a locked note. Never use that to
    // restore geometry or text after someone else has locked it.
    if (current.locked && key !== 'locked') continue
    if (geometry.includes(key) ? sameGeometry : same(current[key], to[key])) {
      if (Object.hasOwn(from, key)) result[key] = from[key]
      else delete result[key]
    }
  }
  for (const actor of new Set([...Object.keys(from.votes), ...Object.keys(to.votes)])) {
    if (from.votes[actor] === to.votes[actor] || current.votes[actor] !== to.votes[actor]) continue
    if (from.votes[actor]) result.votes[actor] = true
    else delete result.votes[actor]
  }
  return result
}

function inverse(items, edits) {
  const index = indexById(items)
  const patch = { upserts: [], deletes: [] }
  const parents = new Set(items.filter((item) => item.type === 'comment').map((item) => item.parent))
  for (const { id, from, to } of edits) {
    const current = index.get(id)
    if (same(current, to)) {
      if (from) patch.upserts.push(from)
      else if (!parents.has(id)) patch.deletes.push(id)
    } else if (current && from && to && current.type === to.type) {
      patch.upserts.push(restoreFields(current, from, to))
    }
  }
  return patch
}

function remember(stack, edit) {
  stack.push(edit)
  let size = 0
  for (let i = stack.length - 1; i >= 0; --i) {
    size += stack[i].size
    if (stack.length - i > 100 || size > 12 * 1024 * 1024) {
      stack.splice(0, i + 1)
      break
    }
  }
}

export function createHistory(initial = []) {
  let items = initial
  const previous = []
  const future = []
  function apply(transaction, stack) {
    if (!transaction) return null
    const { next, edits, size } = transaction
    if (stack) remember(stack, { edits, size })
    items = next
    return {
      upserts: edits.filter((edit) => edit.to).map((edit) => edit.to),
      deletes: edits.filter((edit) => !edit.to).map((edit) => edit.id),
    }
  }
  const artwork = (stack) => stack.at(-1)?.edits.every(({ from, to }) => (to ?? from).type !== 'comment') ?? false
  function reverse(source, target, external) {
    if (!source.length || (external && !artwork(source))) return null
    // A stale change is one history step. Never let a single Undo reach
    // through it and delete an unrelated object on a shared board.
    const result = change(items, inverse(items, source.at(-1).edits))
    source.pop()
    return apply(result, target)
  }
  return {
    get items() {
      return items
    },
    get canUndo() {
      return previous.length > 0
    },
    get canRedo() {
      return future.length > 0
    },
    canReverse(redo) {
      return artwork(redo ? future : previous)
    },
    commit(patch) {
      const result = apply(change(items, patch), previous)
      if (result) future.length = 0
      return result
    },
    undo(external = false) {
      return reverse(previous, future, external)
    },
    redo(external = false) {
      return reverse(future, previous, external)
    },
    applyPatch(patch) {
      apply(change(items, patch))
    },
    replace(incoming) {
      // Keep references for untouched objects so a single remote edit does not
      // recompute text layout and SVG paths across the entire canvas.
      const current = indexById(items)
      const next = validateBoard({ version: 1, items: incoming }).items
      items = next.map((item) => {
        const original = current.get(item.id)
        return same(item, original) ? original : item
      })
    },
  }
}
