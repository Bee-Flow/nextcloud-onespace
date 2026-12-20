// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, shallowRef, reactive, watch } from 'vue'
import { listCalendars } from './dav.js'

// On a board only the collection names are needed. Do not fetch personal
// task bodies, assigned cards or events until the user opens a task view.
export function useListNames(visible) {
  const sources = shallowRef([])
  const failed = ref(false)
  const loading = ref(false)
  const version = ref(0)
  function retry() {
    version.value++
  }
  watch(
    [visible, version],
    ([show], _, cleanup) => {
      let current = show
      sources.value = []
      failed.value = false
      loading.value = show
      if (!show) return
      const refresh = () => {
        if (!document.hidden && !loading.value) retry()
      }
      window.addEventListener('focus', refresh)
      document.addEventListener('visibilitychange', refresh)
      cleanup(() => {
        current = false
        window.removeEventListener('focus', refresh)
        document.removeEventListener('visibilitychange', refresh)
      })
      listCalendars(() => current)
        .then((items) => {
          if (current) sources.value = items
        })
        .catch(() => {
          if (current) failed.value = true
        })
        .finally(() => {
          if (current) loading.value = false
        })
    },
    { immediate: true },
  )
  return reactive({ sources, failed, loading, retry })
}
