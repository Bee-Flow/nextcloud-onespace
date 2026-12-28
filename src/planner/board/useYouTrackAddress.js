// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue'
import { t } from '../../shared/i18n.js'
import {
  changeYouTrackAddress,
  checkYouTrackAddress,
  youTrackAddressError,
  youTrackSettingsLink,
} from '../../shared/youtrack-addresses.js'
import { usePlan } from '../model.js'

// Keep approval while moving between import steps. Address checks never need the token.
export function useYouTrackAddress(url, dialog) {
  const p = usePlan()
  const address = computed(() => url.value.trim())
  const https = computed(() => /^https:\/\//i.test(address.value))
  const invalid = computed(() => !!address.value && !https.value)
  const approval = shallowRef(null)
  const approved = computed(() => approval.value?.approved === true)
  const needsApproval = computed(() => !!approval.value && !approved.value)
  const settingsUrl = computed(() => youTrackSettingsLink(approval.value?.settingsUrl))
  const checking = ref(false)
  const allowing = ref(false)
  const error = ref('')
  let timer, request

  function stop() {
    clearTimeout(timer)
    request?.abort()
    request = null
    checking.value = false
  }
  onBeforeUnmount(stop)

  watch(
    address,
    () => {
      stop()
      approval.value = null
      error.value = ''
      p.error = ''
      if (https.value) timer = setTimeout(refresh, 250)
    },
    { flush: 'sync' },
  )

  async function refresh() {
    stop()
    if (!https.value) return
    const controller = new AbortController()
    request = controller
    checking.value = true
    approval.value = null
    error.value = ''
    try {
      const result = await checkYouTrackAddress(address.value, controller.signal)
      if (!controller.signal.aborted) approval.value = result
    } catch (cause) {
      if (!controller.signal.aborted) {
        error.value = youTrackAddressError(cause, t, t('Het YouTrack-adres kon niet worden gecontroleerd.'))
      }
    } finally {
      if (request === controller) {
        request = null
        checking.value = false
      }
    }
    return !controller.signal.aborted
  }

  async function allow() {
    const element = dialog.value?.el
    if (!element?.open || !settingsUrl.value || !needsApproval.value || allowing.value) return
    const modal = p.current
    const target = approval.value
    const isCurrent = () => p.current === modal && dialog.value?.el === element
    allowing.value = true
    p.error = ''
    // Nextcloud mounts its password prompt outside the native Planner dialog.
    element.close()
    try {
      const result = await changeYouTrackAddress(target.url, true)
      if (result?.approved === true && approval.value === target) {
        approval.value = { ...target, approved: true }
      }
    } catch (cause) {
      if (isCurrent()) p.error = youTrackAddressError(cause, t, t('Het YouTrack-adres kon niet worden toegestaan.'))
    } finally {
      allowing.value = false
      await nextTick()
      if (isCurrent() && p.active && !element.open) element.showModal()
    }
    return isCurrent() && element.open
  }

  return reactive({ invalid, approved, needsApproval, settingsUrl, checking, allowing, error, refresh, allow })
}
