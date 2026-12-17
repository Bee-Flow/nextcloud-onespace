// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref } from 'vue'
import { t, n } from '../shared/i18n.js'
import { request } from '../shared/nextcloud.js'
import { davUrl } from './files.js'

export function useUpload(tell, showRecent) {
  const picker = ref(null)
  const uploading = ref(false)
  const dragging = ref(false)
  function drag(event) {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    dragging.value = true
  }
  function leave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) dragging.value = false
  }
  async function upload(event) {
    const files = Array.from(event.dataTransfer?.files || event.target.files || [])
    if (event.dataTransfer) {
      dragging.value = false
      if ([...event.dataTransfer.items].some((item) => item.webkitGetAsEntry?.()?.isDirectory)) {
        tell(t('Open Bestanden om een hele map te uploaden.'))
        return
      }
    } else {
      event.target.value = ''
    }
    if (!files.length || uploading.value) return
    uploading.value = true
    const errors = []
    for (const file of files) {
      try {
        await request(davUrl(file.name), 'PUT', file, { 'If-None-Match': '*' })
      } catch (e) {
        errors.push(
          e.cause === 412
            ? t('{name} bestaat al', { name: file.name })
            : t('{name} kon niet worden geüpload', { name: file.name }),
        )
      }
    }
    uploading.value = false
    showRecent()
    if (!errors.length) tell(n('Bestand geüpload', '{count} bestanden geüpload', files.length))
    else if (errors.length === 1) tell(errors[0])
    else tell(n('{error} (+1 andere)', '{error} (+{count} andere)', errors.length - 1, { error: errors[0] }))
  }

  return { dragging, drag, leave, picker, upload, uploading }
}
