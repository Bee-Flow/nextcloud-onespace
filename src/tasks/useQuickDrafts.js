// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, shallowReactive } from 'vue'

// Quick entries stay in this tab, scoped to their view, list and day.
// In particular, never carry a personal title over to a shared list.
export function useQuickDrafts({ screen, assignedSource, defaults }) {
  const drafts = shallowReactive(new Map())
  const key = (view, source, due) => JSON.stringify([view, source, due])
  const active = computed(() => key(screen.value, assignedSource.value, defaults.value.due))
  const newTitle = computed({
    get: () => drafts.get(active.value)?.text || '',
    set: (text) => {
      if (text) drafts.set(active.value, { text })
      else drafts.delete(active.value)
    },
  })
  function captureDraft() {
    const origin = active.value
    const entry = drafts.get(origin)
    const source = assignedSource.value
    const view = screen.value
    const due = defaults.value.due
    return (result) => {
      // The next entry can have the same title as the one that was saved.
      if (drafts.get(origin) === entry) drafts.delete(origin)
      if (source || !result?.sourceKey) return active.value === origin

      // Creating the very first task can also create the user's first list.
      const target = key(view, result.sourceKey, due)
      if (drafts.has(origin) && !drafts.has(target)) {
        drafts.set(target, drafts.get(origin))
        drafts.delete(origin)
      }
      return active.value === target
    }
  }
  return { newTitle, captureDraft }
}
