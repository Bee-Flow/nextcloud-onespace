// SPDX-License-Identifier: AGPL-3.0-or-later
import { watch, onMounted, onBeforeUnmount } from 'vue'
import { dateISO } from '../../shared/dates.js'
import { boardRoute } from './board-routes.js'

// Keep the polling cadence independent of clicks within the board.
// An in-flight poll must not restart its timer after unmount.
export function useBoardRefresh({ props, state, dialogs, route, poll, invalidate, ensureBoards, invalidateDirectory }) {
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
    if (document.hidden || (e?.type === 'wp:tasks-changed' && e.detail === 'planner')) return
    if (props.active) await poll(true)
    else if (props.visible) await ensureBoards(true)
  }
  // A return via the sidebar can name the same board or use its shortcut.
  // Preserve the draft in both cases. Links to other boards or cards still win.
  function resumeDraft() {
    const modal = current.value
    const { shortcut, tab, target } = boardRoute(props.path)
    const sameProject = target && target === board.value?.id && ['bord', 'sprints'].includes(tab)
    if (!modal || (props.path && !shortcut && !sameProject)) return false
    if (shortcut || sameProject) view.value = tab
    if (modal.name === 'new' || modal.name === 'import') {
      dialogs.navigate('planner', modal.name === 'new' ? 'nieuw' : 'import', true)
      return true
    }
    if (board.value && modal.name === 'card' && modal.params.id) {
      go('kaart', modal.params.id, true)
      return true
    }
    return false
  }
  watch(
    () => props.visible ?? props.active,
    (visible) => {
      if (!visible) invalidateDirectory()
    },
  )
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
      if (wasActive || !resumeDraft()) await route()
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
    invalidateDirectory()
    window.removeEventListener('focus', focus)
    window.removeEventListener('wp:tasks-changed', focus)
    document.removeEventListener('visibilitychange', focus)
  })
}
