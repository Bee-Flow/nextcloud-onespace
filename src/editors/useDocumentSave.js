// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { checkSource, errorMessage, fileStem, formats, untitled } from './documents.js'
import { storeFile } from './files.js'

// Keep save, save-as and share-after-save on the same document transaction.
export function useDocumentSave({ props, state, sync, verify, onSaved }) {
  const {
    active: engaged,
    file,
    surface: editor,
    busy,
    dirty,
    signal,
    revoked,
    suspended,
    ready,
    problem,
    readOnly,
  } = state
  const { saving, conflict } = sync
  const board = props.kind === 'whiteboards'
  const photo = props.kind === 'photoeditor'
  const archived = props.opened.archived
  const modal = ref('')
  const afterSave = ref('')
  const converted = ref(
    !!archived || photo || (!!file.value && !file.value.name.toLowerCase().endsWith(formats[props.kind].suffix)),
  )
  const filename = computed(
    () => file.value?.name || props.opened.source?.name || untitled(props.kind) + formats[props.kind].suffix,
  )
  const copyName = computed(() => {
    const base = fileStem(filename.value) || untitled(props.kind)
    return file.value ? t('{name} - kopie', { name: base }) : base
  })

  function close() {
    if (busy.value) return
    modal.value = ''
    afterSave.value = ''
    problem.value = ''
  }
  function requestSave(copy = false, after = '') {
    if (!ready.value || !engaged.value || busy.value || revoked.value) return
    if (photo && editor.value.context().pending) {
      problem.value = t('Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.')
      return
    }
    afterSave.value = after
    problem.value = ''
    if (copy || !file.value || converted.value || readOnly.value || conflict.value) modal.value = 'save'
    else if (board) void sync.flush(true)
    else void save(file.value.path)
  }
  async function save(target) {
    if (!engaged.value || !ready.value || busy.value || revoked.value) return
    busy.value = true
    problem.value = ''
    try {
      if (board) await sync.idle()
      if (signal.aborted || revoked.value) return
      if (modal.value === 'save' && (file.value || archived) && !(await verify({ copy: true }))) return
      const blob = await (board ? editor.value.serializeCopy() : editor.value.serialize())
      checkSource(props.kind, target.split('/').pop(), blob.size)
      const result = await storeFile(target, blob, modal.value === 'save' ? null : file.value, signal)
      if (signal.aborted) return
      if (board) sync.reset(result, editor.value.acceptCopy())
      else {
        file.value = result
        dirty.value = false
        // Reset and Undo in the saved PNG must never reopen the old image.
        if (photo) ready.value = false
        else editor.value.saved()
      }
      converted.value = photo
      modal.value = afterSave.value
      afterSave.value = ''
      onSaved(result.id, photo ? { file: result, source: blob } : null)
    } catch (error) {
      if (!signal.aborted) {
        if (error.cause === 401) {
          problem.value = ''
          suspended.value = true
        } else problem.value = errorMessage(error)
      }
    } finally {
      busy.value = false
    }
  }
  async function share() {
    if (!file.value || (dirty.value && !board) || (photo && editor.value.context().pending)) {
      requestSave(true, 'share')
      return
    }
    if (board && (dirty.value || saving.value)) await sync.flush(true)
    if (!engaged.value || busy.value || dirty.value || conflict.value || sync.problem.value || revoked.value) return
    if (await verify()) modal.value = 'share'
  }

  function keys(event) {
    if (!engaged.value || !ready.value || modal.value || event.defaultPrevented) return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !event.altKey) {
      event.preventDefault()
      if (!readOnly.value && !conflict.value) requestSave(event.shiftKey)
    }
  }
  watch(engaged, (visible) => {
    if (!visible) close()
  })
  onMounted(() => window.addEventListener('keydown', keys))
  onBeforeUnmount(() => window.removeEventListener('keydown', keys))

  return { modal, converted, filename, copyName, requestSave, save, share, close }
}
