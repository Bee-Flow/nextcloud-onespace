// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, shallowRef, watch, nextTick, onBeforeUnmount } from 'vue'
import { panelEntry } from '../shared/workspace-panel.js'
import { navigation } from '../shared/nextcloud.js'
import { navigate } from '../shared/navigate.js'
import { t } from '../shared/i18n.js'
import { failure } from './useTasks.js'
import { useTaskAccess } from './useTaskAccess.js'
import { important } from './task-groups.js'

export function useTaskActions(props, data, view) {
  const { tasks, loading, refreshing, busy, errors, save, saveList, erase } = data
  const { screen, assignedSource, defaults, parentOf, sourceMap, select, revealNew } = view
  const newTitle = ref('')
  const editor = shallowRef(null)
  const notice = ref('')
  const problematic = ref(false)
  const saving = ref(false)
  const issue = ref('')
  const undo = shallowRef(null)
  const quick = ref(null)

  let timeout,
    editorVersion = 0
  onBeforeUnmount(() => clearTimeout(timeout))
  const connected = !!panelEntry(navigation)
  const { canAddByTitle, taskAccess } = useTaskAccess(props, data, view, { connected, editor, saving, issue, newTitle })

  function tell(text, error = false, restore = null) {
    notice.value = text
    problematic.value = error
    undo.value = restore
    clearTimeout(timeout)
    timeout = setTimeout(
      () => {
        notice.value = ''
        undo.value = null
      },
      error ? 9000 : 5200,
    )
  }
  function edit(item = null, asList = false, parent = null) {
    if (item?.boardId) {
      navigate('planner', item.path)
      return
    }
    issue.value = ''
    const nonce = ++editorVersion
    editor.value = {
      item,
      listEditor: asList,
      parent: parent || parentOf(item),
      nonce,
      prefill: !item && !parent && !asList ? props.draft?.title : '',
      access: connected ? (key) => editor.value?.nonce === nonce && taskAccess(key) : null,
    }
  }
  function close() {
    issue.value = ''
    editor.value = null
  }
  watch([refreshing, saving], () => {
    const state = editor.value
    if (!state || refreshing.value || saving.value) return
    const sourceKey = state.listEditor ? state.item?.key : (state.item || state.parent)?.sourceKey
    if (sourceKey && !sourceMap.value.has(sourceKey)) {
      // Drop formerly readable contents when revalidation removed the source.
      close()
      tell(t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.'), true)
    }
  })
  function explain(e) {
    if (editor.value) issue.value = failure(e)
    else tell(failure(e), true)
  }

  async function followTask(result, patch, key, request) {
    if (
      request.signal?.aborted ||
      !props.active ||
      errors.dav ||
      !result ||
      !result.etag ||
      result.readOnly ||
      result.sourceKey !== key ||
      !tasks.value.includes(result) ||
      Object.keys(patch).some((field) => JSON.stringify(patch[field]) !== JSON.stringify(result[field]))
    )
      return false
    if (request.flow === true) {
      edit(result)
      await nextTick()
    }
    return !request.signal?.aborted
  }
  async function submit(patch, key, request) {
    const current = editor.value
    if (!current || saving.value || (request && (request.signal?.aborted !== false || !taskAccess(key)))) return false
    const { item, listEditor } = current
    saving.value = true
    issue.value = ''
    try {
      let result
      if (listEditor) {
        const id = await saveList(item, patch.name, patch.color)
        select(id)
      } else {
        result = await save(item, patch, key)
        if (editor.value !== current) return false
        if (!props.active) {
          close()
          return false
        }
        if (!item) revealNew(result)
      }
      close()
      tell(
        listEditor
          ? item
            ? t('Lijst opgeslagen')
            : t('Lijst toegevoegd')
          : item
            ? t('Taak opgeslagen')
            : t('Taak toegevoegd'),
      )
      return request ? followTask(result, patch, key, request) : true
    } catch (e) {
      if (editor.value === current) explain(e)
      return false
    } finally {
      saving.value = false
    }
  }
  async function remove() {
    saving.value = true
    try {
      await erase(editor.value.item)
      close()
      tell(t('Taak verwijderd'))
    } catch (e) {
      explain(e)
    } finally {
      saving.value = false
    }
  }
  async function change(item, patch) {
    if (item.readOnly || busy.has(item.key)) return false
    undo.value = null
    try {
      const next = await save(item, patch)
      if ('done' in patch)
        tell(
          patch.done ? t('Taak voltooid') : t('Taak heropend'),
          false,
          !item.boardId && next ? { key: item.key, done: item.done, etag: next.etag } : null,
        )
      else tell(important(patch) ? t('Gemarkeerd als belangrijk') : t('Markering verwijderd'))
      return true
    } catch (e) {
      explain(e)
      return false
    }
  }
  function complete(item) {
    if (
      !connected ||
      !props.active ||
      editor.value ||
      saving.value ||
      loading.value ||
      refreshing.value ||
      item.done ||
      !tasks.value.includes(item)
    )
      return false
    return change(item, { done: true })
  }
  function reverse() {
    const row = tasks.value.find((task) => task.key === undo.value.key)
    if (row?.etag === undo.value.etag) change(row, { done: undo.value.done })
    else tell(t('De taak is intussen gewijzigd.'), true)
  }
  function addByTitle(title, request = {}) {
    if (!canAddByTitle.value || typeof title !== 'string' || title.length > 512 || request.signal?.aborted) return false
    return add(title, request)
  }
  async function add(approvedTitle, request = {}) {
    const quickEntry = approvedTitle === undefined
    const title = (quickEntry ? newTitle.value : approvedTitle).trim()
    if (!title || busy.has('new') || loading.value) return false
    try {
      const key = assignedSource.value,
        version = editorVersion,
        view = screen.value,
        patch = { title, ...defaults.value }
      const result = await save(null, patch, key)
      if (quickEntry) {
        if (newTitle.value.trim() === title) newTitle.value = ''
      } else if (
        !canAddByTitle.value ||
        request.signal?.aborted ||
        version !== editorVersion ||
        assignedSource.value !== key ||
        screen.value !== view
      )
        return false
      revealNew(result)
      tell(t('Taak toegevoegd'))
      if (quickEntry) nextTick(() => quick.value?.focus())
      return quickEntry ? true : followTask(result, patch, key, request)
    } catch (e) {
      explain(e)
      return false
    }
  }

  return {
    connected,
    canAddByTitle,
    newTitle,
    editor,
    saving,
    issue,
    notice,
    problematic,
    undo,
    quick,
    add,
    addByTitle,
    edit,
    close,
    submit,
    remove,
    change,
    complete,
    reverse,
  }
}
