// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, shallowRef, onBeforeUnmount } from 'vue'
import { t } from '../shared/i18n.js'
import { important } from './task-groups.js'
import { failure } from './useTasks.js'

// Both My day and My tasks must use the same permission checks, conditional
// writes and undo rules. Never apply an undo to a newer server revision.
export function useTaskFeedback({ tasks, busy, save }, onError) {
  const notice = ref('')
  const problematic = ref(false)
  const undo = shallowRef(null)
  let timeout
  let alive = true
  onBeforeUnmount(() => {
    alive = false
    clearTimeout(timeout)
  })
  function dismiss() {
    clearTimeout(timeout)
    notice.value = ''
    undo.value = null
  }
  function tell(text, error = false, restore = null) {
    if (!alive) return
    clearTimeout(timeout)
    notice.value = text
    problematic.value = error
    undo.value = restore
    if (!restore) timeout = setTimeout(dismiss, error ? 9000 : 5200)
  }

  async function change(item, patch) {
    if (item.readOnly || busy.has(item.key)) return false
    if (undo.value) dismiss()
    try {
      const next = await save(item, patch)
      if ('done' in patch)
        tell(
          patch.done ? t('Taak voltooid') : t('Taak heropend'),
          false,
          !item.boardId && next?.etag && next.done === patch.done && next.etag !== item.etag
            ? { previous: item, etag: next.etag }
            : null,
        )
      else tell(important(patch) ? t('Gemarkeerd als belangrijk') : t('Markering verwijderd'))
      return true
    } catch (e) {
      if (onError) onError(e)
      else tell(failure(e), true)
      return false
    }
  }

  function reverse() {
    if (!undo.value) return
    const { previous, etag } = undo.value
    const row = tasks.value.find((task) => task.key === previous.key)
    if (row?.etag === etag && !row.readOnly && row.id === previous.id)
      return change(row, { done: previous.done, restore: previous })
    tell(t('De taak is intussen gewijzigd.'), true)
  }
  return { notice, problematic, undo, tell, dismiss, change, reverse }
}
