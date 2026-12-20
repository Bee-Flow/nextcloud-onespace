// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { translated } from './geometry.js'
import { boardBlob, check, newId } from './model.js'
import { createHistory } from './history.js'

function project({ base, text, fresh }, latest, items) {
  const z = Math.max(0, ...items.map((item) => item.z)) + 1
  if (fresh) return text.trim() || base.type !== 'text' ? { ...base, text, z } : null
  if (text === base.text || latest?.text === text) return null
  if (!latest || latest.locked || latest.text !== base.text) {
    return translated({ ...base, text, id: newId(), votes: {}, z }, base.w + 24, 0)
  }
  return { ...latest, text }
}

// A read-only transition can arrive between typing and blur. Keep the local
// label available until the user can edit again, discards it or saves a copy.
// Unposted discussion drafts never enter the document, even in a copy.
export function draftActions(props, { ready, draft, index, items, commit, accept, select, notice }) {
  let staged
  const projected = () => draft.value && project(draft.value, index.value.get(draft.value.base.id), items.value)
  function complete(entry) {
    if (entry && draft.value) {
      if (draft.value.fresh || entry.id !== draft.value.base.id) select([entry])
      if (!draft.value.fresh && entry.id !== draft.value.base.id) {
        notice(t('Iemand anders heeft dit object gewijzigd. Jouw tekst staat in een kopie.'))
      }
    }
    draft.value = null
  }
  function finish() {
    if (!draft.value || props.readOnly) return
    const entry = projected()
    if (entry) commit([entry])
    complete(entry)
  }
  async function serialize() {
    check(ready.value)
    finish()
    return boardBlob(items.value)
  }
  async function serializeCopy() {
    check(ready.value)
    staged = null
    const entry = projected()
    const preview = createHistory(items.value)
    if (entry) preview.commit({ upserts: [entry] })
    const blob = boardBlob(preview.items)
    staged = { base: items.value, draft: draft.value, text: draft.value?.text, entry }
    return blob
  }
  // The host waits for sync to go idle and holds the surface inert until save
  // returns. Never apply an old projection after an intervening edit.
  function acceptCopy() {
    check(staged && items.value === staged.base && draft.value === staged.draft && draft.value?.text === staged.text)
    if (staged.entry) accept(staged.entry)
    complete(staged.entry)
    staged = null
    return items.value
  }
  return { finish, serialize, serializeCopy, acceptCopy }
}
