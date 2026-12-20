// SPDX-License-Identifier: AGPL-3.0-or-later
import { validateBoard } from '../whiteboards/model.js'
import { applyCommit } from './merge-board.js'

// The portable file remains authoritative. Optimise small edits only when an
// ID-preserving patch can exactly reproduce this snapshot, including order.
const maxChanges = 128
const maxBytes = 192 * 1024

export function boardWrite(base, items) {
  const full = () => ({ content: JSON.stringify({ version: 1, items }) })
  if (base.length < 12) return full()
  const remaining = new Map(base.map((item) => [item.id, item]))
  const upserts = []
  const ids = new Set()
  for (const item of items) {
    ids.add(item.id)
    const before = remaining.get(item.id)
    if (before !== item && JSON.stringify(before) !== JSON.stringify(item)) upserts.push(item)
    if (upserts.length > maxChanges) return full()
    remaining.delete(item.id)
  }
  const deletes = [...remaining.keys()]
  const count = deletes.length + upserts.length
  if (!count || count > maxChanges || count * 2 >= items.length) return full()
  let i = 0
  for (const item of base) {
    if (ids.has(item.id) && item.id !== items[i++]?.id) return full()
  }
  const changes = JSON.stringify({ upserts, deletes })
  return new Blob([changes]).size <= maxBytes ? { changes } : full()
}

export function changedItems(base, changes) {
  if (typeof changes !== 'string' || new Blob([changes]).size > maxBytes) throw new Error('', { cause: 422 })
  const patch = JSON.parse(changes)
  if (
    !Array.isArray(patch?.upserts) ||
    !Array.isArray(patch.deletes) ||
    patch.upserts.length + patch.deletes.length > maxChanges
  )
    throw new Error('', { cause: 422 })
  const items = applyCommit(base, patch)
  return validateBoard({ version: 1, items }).items
}
