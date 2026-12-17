// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'

// Resolve permissions again when the action runs. A refresh can remove
// access, replace a row, or change which list is writable.
export function useTaskAccess(props, data, view, { connected, editor, saving, issue, newTitle }) {
  const { tasks, loading, refreshing, busy, errors } = data
  const { screen, query, list, assignedSource, sourceMap } = view
  const ready = computed(
    () =>
      connected &&
      props.active &&
      !loading.value &&
      !refreshing.value &&
      !saving.value &&
      !errors.dav &&
      !busy.has('new'),
  )

  function writableList(key) {
    const target = sourceMap.value.get(key)
    if (target && !target.deck && !target.readOnly) return target
  }

  // Never create a calendar implicitly, overwrite a draft or add implicit
  // dates and priorities to a title-only action.
  const canAddByTitle = computed(() => {
    if (!ready.value || editor.value || newTitle.value || query.value || props.draft?.title) return false
    const key = assignedSource.value
    if (!key || !writableList(key)?.add) return false
    return screen.value === 'all' || (list.value?.key === key && !!list.value.add)
  })

  function writableRow(row, key) {
    return (
      !row.boardId &&
      !row.deck &&
      !row.readOnly &&
      !row.locked &&
      !!row.etag &&
      row.sourceKey === key &&
      !busy.has(row.key) &&
      tasks.value.includes(row)
    )
  }

  function taskAccess(key) {
    const state = editor.value
    if (!ready.value || !state || state.listEditor || state.prefill || issue.value) return
    const target = writableList(key)
    if (!target || (!state.item && !target.add)) return
    const row = state.item || state.parent
    if (row && !writableRow(row, key)) return
    return { canAddChild: !!state.item && !!target.add }
  }

  return { canAddByTitle, taskAccess }
}
