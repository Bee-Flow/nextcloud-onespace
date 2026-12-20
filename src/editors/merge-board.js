// SPDX-License-Identifier: AGPL-3.0-or-later
import { limit, validateBoard, newId } from '../whiteboards/model.js'

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b)
const index = (items) => new Map(items.map((item) => [item.id, item]))
const geometry = ['x', 'y', 'w', 'h', 'flipX', 'flipY', 'points', 'from', 'to']

export function applyCommit(items, { upserts, deletes }) {
  const result = index(items)
  for (const id of deletes) result.delete(id)
  for (const item of upserts) result.set(item.id, item)
  return Array.from(result.values())
}

// Votes are set membership per participant. Geometry moves as one unit so a
// concurrent resize and move can't create a position neither editor chose.
function combine(original, ours, theirs) {
  if (!original || !ours || !theirs || ours.type !== original.type || theirs.type !== original.type) return null
  if (theirs.locked !== ours.locked) {
    // A vote is independent of a lock. A simultaneous change to text,
    // appearance or position still requires a decision from the editor.
    const unchangedLock = original.locked === ours.locked ? ours : theirs
    const fields = new Set([...Object.keys(original), ...Object.keys(unchangedLock)])
    for (const key of fields) if (key !== 'votes' && !same(original[key], unchangedLock[key])) return null
  }
  const merged = { ...theirs, votes: { ...theirs.votes } }
  const changed = (a, b) => geometry.some((key) => !same(a[key], b[key]))
  if (changed(ours, original) && changed(theirs, original) && changed(ours, theirs)) return null
  for (const key of new Set([...Object.keys(original), ...Object.keys(ours)])) {
    if (key === 'votes' || same(original[key], ours[key])) continue
    if (!same(original[key], theirs[key]) && !same(ours[key], theirs[key])) return null
    if (Object.hasOwn(ours, key)) merged[key] = ours[key]
    else delete merged[key]
  }
  for (const id of new Set([...Object.keys(ours.votes), ...Object.keys(original.votes)])) {
    if (original.votes[id] === ours.votes[id]) continue
    if (ours.votes[id]) merged.votes[id] = true
    else delete merged.votes[id]
  }
  return merged
}

// Prefer an open spot next to the original instead of stacking two versions.
// Ignore a surrounding frame and cap the search even for very crowded boards.
function beside(item, output) {
  const gap = 20
  const positions = [
    [0, 0],
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]
  for (const [dx, dy] of positions) {
    const x = item.x + dx * (item.w + gap),
      y = item.y + dy * (item.h + gap)
    if (Math.abs(x) > limit || Math.abs(y) > limit) continue
    let free = true
    for (const other of output.values()) {
      if ((other.type === 'frame' && item.type !== 'frame') || other.type === 'arrow') continue
      if (x < other.x + other.w && x + item.w > other.x && y < other.y + other.h && y + item.h > other.y) {
        free = false
        break
      }
    }
    if (free) return { x, y }
  }
  return { x: item.x + (item.x > 0 ? -gap : gap), y: item.y + (item.y > 0 ? -gap : gap) }
}

export function conflictsForReview(ids, local, remote) {
  const ours = index(local)
  const shared = index(remote)
  return ids.map((id) => ({ id, ours: ours.get(id), shared: shared.get(id) }))
}

// Inputs are already normalised by the board model. A conflicting local edit
// is never uploaded until the participant chooses a resolution. Non-conflicting
// changes survive either choice, including edits to other objects.
export function mergeBoard(base, local, remote, resolution = 'pause') {
  const before = index(base),
    current = index(local),
    output = index(remote)
  const conflicts = []
  for (const id of new Set([...before.keys(), ...current.keys()])) {
    const original = before.get(id),
      ours = current.get(id),
      theirs = output.get(id)
    if (same(ours, original) || same(ours, theirs)) continue
    if (same(theirs, original)) {
      if (ours) output.set(id, ours)
      else output.delete(id)
      continue
    }
    const merged = combine(original, ours, theirs)
    if (merged) {
      output.set(id, merged)
      continue
    }
    const choice = resolution instanceof Map ? resolution.get(id) : resolution
    if (choice !== 'both' && choice !== 'remote') conflicts.push(id)
    if (choice === 'both' && ours) {
      const key = newId()
      output.set(key, { ...ours, id: key, votes: {}, ...beside(ours, output) })
    }
  }
  if (conflicts.length) return { conflicts, items: local, pending: true }
  const { items } = validateBoard({ version: 1, items: Array.from(output.values()) })
  return { conflicts: [], items, pending: !same(items, remote) }
}
