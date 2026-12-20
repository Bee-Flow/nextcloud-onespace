// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref } from 'vue'

// The task sidebar and the board picker need the same summaries. Their lifetime
// spans tab changes, but ends when the user leaves Planner or loses access.
export function boardDirectory(overview, fetchSummaries) {
  const boardsLoading = ref(false)
  const boardsFailed = ref(false)
  let pending = null
  let generation = 0
  let loadedAt = null
  function fresh(maxAge = 20000) {
    return loadedAt !== null && Date.now() - loadedAt < maxAge
  }
  function invalidate(failed = false) {
    ++generation
    pending = null
    loadedAt = null
    boardsLoading.value = false
    boardsFailed.value = failed
    overview.value = []
  }
  async function load(ticket) {
    const before = overview.value
    try {
      const data = await fetchSummaries()
      if (ticket !== generation) return false
      // A newer detail read or write may have finished while paginating.
      // The response still decides membership, including revocations.
      if (before === overview.value) overview.value = data
      else {
        const latest = new Map(overview.value.map((s) => [s.id, s]))
        overview.value = data.map((s) => {
          const item = latest.get(s.id)
          return item?.version > s.version ? { ...item, role: s.role } : s
        })
      }
      loadedAt = Date.now()
      return true
    } catch (error) {
      if (ticket !== generation) return false
      invalidate(true)
      throw error
    } finally {
      if (ticket === generation) {
        pending = null
        boardsLoading.value = false
      }
    }
  }
  function read(force = false) {
    if (pending) return pending
    if (!force && fresh()) return Promise.resolve(true)
    const ticket = generation
    boardsLoading.value = true
    boardsFailed.value = false
    pending = Promise.resolve().then(() => ticket === generation && load(ticket))
    return pending
  }
  return { boardsLoading, boardsFailed, read, fresh, invalidate }
}
