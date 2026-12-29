// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, ref, watch } from 'vue'
import { t } from '../../shared/i18n.js'
import { palette } from '../../planner/tasks.js'
import { localFileUrl } from '../dav.js'
import { taskEdits } from '../editor-actions.js'

function initialValues(row, { defaults, listEditor, sourceKey }) {
  return {
    title: (listEditor ? row?.name : row?.title) || '',
    description: row?.description || '',
    due: (row ? row.due : defaults?.due) || '',
    start: row?.start || '',
    priority: row?.priority || defaults?.priority || 'normal',
    labels: row?.labels || [],
    done: !!row?.done,
    source: row?.sourceKey || sourceKey,
    color: row?.color || palette[0],
  }
}

export function useTaskDraft(props, emit, dialog) {
  const row = props.item
  const initial = initialValues(row, props)
  const fileUrl = localFileUrl(row, props.fileId)
  const linked = ref(!!fileUrl)
  const title = ref(initial.title || props.prefill || '')
  const description = ref(initial.description)
  const due = ref(initial.due)
  const start = ref(initial.start)
  const priority = ref(initial.priority)
  const labels = ref(initial.labels)
  const tag = ref('')
  const done = ref(initial.done)
  const source = ref(initial.source)
  const selected = computed(() => props.lists.find((list) => list.key === source.value))
  // A draft may outlive access to its list. Never silently send it to another one.
  const missingList = computed(() => !row && !props.listEditor && !!source.value && !selected.value)
  const color = ref(initial.color)
  const readOnly = !!row?.readOnly && !props.listEditor
  const confirm = ref(false)
  const invalidDates = ref(false)
  const isNew = !row
  const label = computed(() => {
    if (props.listEditor) return row ? t('Lijst bewerken') : t('Nieuwe lijst')
    if (row) return t('Taakdetails')
    return props.parent ? t('Nieuwe subtaak') : t('Nieuwe taak')
  })

  function addTag() {
    const input = tag.value.trim()
    if (input && !labels.value.includes(input)) labels.value = [...labels.value, input]
    tag.value = ''
  }

  function canSubmit(request, proposal) {
    if (!props.active || props.busy || readOnly) return false
    if (confirm.value) return !request
    if (missingList.value || !title.value.trim()) return false
    return !request || (request.signal?.aborted === false && !props.listEditor && !!proposal?.canSave)
  }
  function submit(request) {
    const proposal = request && actions?.status()
    if (!canSubmit(request, proposal)) return false
    if (confirm.value) {
      emit('remove')
      return
    }
    if (props.listEditor) {
      emit('save', { name: title.value.trim(), color: color.value })
      return
    }
    if (!row?.timed && start.value && due.value && start.value > due.value) {
      invalidDates.value = true
      nextTick(() => dialog.value?.querySelector('[data-wt-field="due"]')?.focus())
      return
    }
    addTag()
    const values = {
      title: title.value.trim(),
      description: description.value,
      priority: priority.value,
      labels: labels.value,
      due: due.value,
      start: start.value,
      done: done.value,
    }
    if (fileUrl && (!row || !linked.value)) values.fileUrl = linked.value ? fileUrl : ''
    if (!row && props.parent) values.parent = props.parent.id
    if (request) {
      // Leave unrelated fields, completed state and timed deadlines untouched.
      const patch = row ? Object.fromEntries(proposal.changed.map((key) => [key, values[key]])) : values
      return props.saveTask(patch, source.value, request)
    }
    emit('save', values, selected.value?.key)
  }
  watch([start, due], () => {
    if (!start.value || !due.value || start.value <= due.value) invalidDates.value = false
  })

  const changed = computed(
    () =>
      !readOnly &&
      (linked.value !== !!fileUrl ||
        title.value !== initial.title ||
        description.value !== initial.description ||
        tag.value ||
        JSON.stringify(labels.value) !== JSON.stringify(initial.labels) ||
        done.value !== initial.done ||
        priority.value !== initial.priority ||
        due.value !== initial.due ||
        start.value !== initial.start ||
        source.value !== initial.source ||
        color.value !== initial.color),
  )
  const actions =
    props.taskAccess && !props.listEditor && !readOnly && !props.prefill
      ? taskEdits(
          props,
          dialog,
          { title, description, priority, start, due, labels },
          { tag, done, confirm, source, addTag, submit, linked },
        )
      : null

  return {
    actions,
    addTag,
    changed,
    color,
    confirm,
    description,
    done,
    due,
    fileUrl,
    invalidDates,
    isNew,
    label,
    labels,
    linked,
    missingList,
    priority,
    readOnly,
    selected,
    source,
    start,
    submit,
    tag,
    title,
  }
}
