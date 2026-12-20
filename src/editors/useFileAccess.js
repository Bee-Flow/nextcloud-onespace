// SPDX-License-Identifier: AGPL-3.0-or-later
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { metadata } from './files.js'
import { sameSession } from './session.js'
import { t } from '../shared/i18n.js'

// Boards already re-check access on every heartbeat. For other editors,
// re-check after switching tabs, while the file is in use, and before writes.
export function useFileAccess({ active, board, file, archived, revoked, suspended, problem, signal, busy }) {
  let timer
  async function handleFailure(error, opened, copy) {
    if (signal.aborted || file.value !== opened) return
    if (error.cause === 401) suspended.value = true
    else if ([403, 404].includes(error.cause)) {
      const account = await sameSession(signal)
      if (!signal.aborted && file.value === opened) {
        if (account) revoked.value = true
        else suspended.value = true
      }
    } else if (!board || copy || !opened)
      problem.value = t('Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw.')
  }
  async function verify({ copy = false } = {}) {
    const opened = file.value
    if (signal.aborted || revoked.value) return false
    if (suspended.value) {
      if (!(await sameSession(signal))) return false
      if (!opened) suspended.value = false
    }
    if (!opened && !archived) return true
    try {
      const latest = await metadata((opened || archived).id, {}, signal)
      if (signal.aborted || file.value !== opened) return false
      suspended.value = false
      // Earlier versions remain separate drafts. Never attach an old board
      // to the current file's autosave queue.
      if (!opened) return true
      if (latest.editable !== opened.editable || latest.shareable !== opened.shareable) {
        file.value = { ...opened, editable: latest.editable, shareable: latest.shareable }
      }
      // A copy may contain an older revision, but still requires read access.
      if (copy) return true
      const current = latest.etag === opened.etag && latest.path === opened.path && latest.revision === opened.revision
      if (!current && !board)
        problem.value = t('Het bestand is ergens anders aangepast of verplaatst. Bewaar je werk als kopie.')
      return current
    } catch (error) {
      await handleFailure(error, opened, copy)
      return false
    }
  }
  const synced = () => board && !!file.value
  function resume() {
    clearTimeout(timer)
    if (synced() || signal.aborted || !active.value || revoked.value || document.hidden) return
    if (!busy.value) void verify()
    timer = setTimeout(resume, 30000)
  }
  watch(active, resume)
  onMounted(() => {
    document.addEventListener('visibilitychange', resume)
    if (!synced()) timer = setTimeout(resume, 30000)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', resume)
  })
  return verify
}
