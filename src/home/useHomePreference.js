// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch } from 'vue'
import { appUrl, home } from '../shared/nextcloud.js'

// Only store the display choice. Paths, searches and task data stay in memory.
export function useHomePreference(name) {
  const key = JSON.stringify(['onespace', appUrl(''), home.user, name])
  const enabled = ref(false)
  try {
    enabled.value = localStorage.getItem(key) === '1'
  } catch {
    // The preference still works for the open page.
  }
  watch(enabled, (on) => {
    try {
      if (on) localStorage.setItem(key, '1')
      else localStorage.removeItem(key)
    } catch {
      // Private browsing or a full storage quota.
    }
  })
  return enabled
}
