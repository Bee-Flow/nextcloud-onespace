// SPDX-License-Identifier: AGPL-3.0-or-later
import { watch, onMounted, onBeforeUnmount } from 'vue'
import { dateISO } from '../../shared/dates.js'

// Keep the polling cadence independent of clicks within the board.
// An in-flight poll must not restart its timer after unmount.
export function useBoardRefresh({ props, state, dialogs, route, poll, invalidate }) {
  const { board, view, today } = state
  const { current, go } = dialogs
  let timer,
    disposed = false
  function restartTimer() {
    clearTimeout(timer)
    if (disposed || !props.active) return
    timer = setTimeout(
      async () => {
        today.value = dateISO()
        await poll()
        restartTimer()
      },
      view.value === 'poker' ? 2000 : 10000,
    )
  }
  async function focus(e) {
    if (e?.type !== 'wp:tasks-changed' || e.detail !== 'planner') await poll(true)
  }
  watch(
    () => [props.active, props.path],
    async ([active], [wasActive] = []) => {
      if (!active) {
        invalidate()
        clearTimeout(timer)
        return
      }
      const previous = board.value?.id
      const wasPoker = view.value === 'poker'
      // The app switcher sends a bare Planner route. Restore the open card
      // in place, keeping unsaved fields and still polling for access below.
      if (!wasActive && !props.path && previous && current.value?.name === 'card' && current.value.params.id) {
        go('kaart', current.value.params.id, true)
      } else await route()
      if (disposed || !props.active) return
      // A card or tab change renders local data. Keep polling independently of
      // those clicks so a busy user still sees other people's updates on time.
      if (previous && previous === board.value?.id && (!wasActive || (!wasPoker && view.value === 'poker')))
        void poll(false, !wasActive)
      if (!wasActive) restartTimer()
    },
    { immediate: true },
  )
  watch(() => view.value === 'poker', restartTimer)
  onMounted(() => {
    window.addEventListener('focus', focus)
    window.addEventListener('wp:tasks-changed', focus)
    document.addEventListener('visibilitychange', focus)
  })
  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timer)
    invalidate()
    window.removeEventListener('focus', focus)
    window.removeEventListener('wp:tasks-changed', focus)
    document.removeEventListener('visibilitychange', focus)
  })
}
