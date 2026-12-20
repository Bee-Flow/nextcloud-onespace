// SPDX-License-Identifier: AGPL-3.0-or-later
import { nextTick, watch } from 'vue'

import { validDate } from '../shared/dates.js'

function validInput(key, el, value, fields, info) {
  if (
    typeof value !== 'string' ||
    !value ||
    value.length > 500 ||
    value !== value.trim() ||
    /[\p{Cc}\p{Cf}\u2028\u2029]/u.test(value)
  )
    return false
  if (
    key === 'priority' &&
    (!['urgent', 'high', 'normal', 'low'].includes(value) ||
      ![...el.options].some((o) => o.value === value && !o.disabled))
  )
    return false
  if (key === 'start' || key === 'due') {
    if (info.timed || !validDate(value)) return false
    const start = key === 'start' ? value : fields.start.value,
      due = key === 'due' ? value : fields.due.value
    if (start && due && start > due) return false
  }
  if (key === 'labels' && (value.length > 80 || fields.labels.value.includes(value))) return false

  return fields[key].value !== value
}

// Keep field values inside the Vue editor. The layout bundle gets the names
// of the edited fields, a revision and a small set of permitted UI operations.
export function taskEdits(props, dialog, fields, { tag, done, confirm, source, addTag, submit, linked }) {
  const keys = Object.keys(fields)
  // Label edits replace the array. All other fields are primitive values.
  const initial = Object.fromEntries(keys.map((key) => [key, fields[key].value]))
  const changes = () => keys.filter((key) => fields[key].value !== initial[key])
  const control = (key) => dialog.value?.querySelector('[data-wt-field="' + key + '"]')
  let updating = false,
    manual = false,
    revision = 0
  watch(
    [...Object.values(fields), tag, done, confirm, source, ...(linked ? [linked] : [])],
    () => {
      revision++
      if (!updating) manual = true
    },
    { flush: 'sync', deep: true },
  )

  function clear() {
    revision++
    // A prepared draft remains editable by its author. A different chat
    // cannot adopt that draft, even if the same dialog is still open.
    if (changes().length) manual = true
  }

  function controlsMatch(root) {
    // Also cover pending composition and DOM edits that have not yet
    // generated an input event. Never silently commit a user's unsaved input.
    for (const key of keys) {
      const el = control(key)
      if (!el || el.composing || el.value !== (key === 'labels' ? tag.value : fields[key].value)) return false
    }
    if (props.item && root.querySelector('.wt-done input')?.checked !== done.value) return false
    if (!props.item && !props.parent && root.querySelector('select.wt-list')?.value !== source.value) return false

    return true
  }
  function status() {
    const root = dialog.value
    if (
      manual ||
      updating ||
      !root?.isConnected ||
      !root.open ||
      props.busy ||
      props.error ||
      props.listEditor ||
      props.prefill ||
      confirm.value ||
      tag.value ||
      props.item?.boardId
    )
      return
    const access = props.taskAccess?.(source.value)

    if (!access || !controlsMatch(root)) return
    const changed = changes()
    return {
      revision,
      changed,
      existing: !!props.item,
      timed: !!props.item?.timed,
      hasNotes: !!fields.description.value,
      canSave: !!changed.length && !!fields.title.value.trim(),
      canAddChild: !changed.length && access.canAddChild,
    }
  }

  async function openChild(key, el, info, signal) {
    if (info.changed.length || !el.matches('button[type=button]')) return false
    if (key === 'child' && !info.canAddChild) return false
    if (key === 'open') {
      const index = [...dialog.value.querySelectorAll('.wt-child > .wt-child-open')].indexOf(el)
      const row = props.children[index]
      if (!row || row.boardId || row.sourceKey !== source.value || row.title !== el.textContent) return false
    }
    revision++
    el.click()
    await nextTick()
    return !signal.aborted && !el.isConnected
  }
  async function run(expected, key, el, value, signal, flow) {
    const info = status()
    if (
      !info ||
      expected !== revision ||
      signal?.aborted !== false ||
      !dialog.value.contains(el) ||
      el.disabled ||
      el.readOnly
    )
      return false
    if (key !== 'open' && (![...keys, 'save', 'child'].includes(key) || el !== control(key))) return false
    if (key === 'save') {
      if (!info.canSave || !el.matches('button.wt-primary[type=submit]')) return false
      revision++
      return (await submit({ signal, flow })) === true
    }

    if (key === 'child' || key === 'open') return openChild(key, el, info, signal)
    if (!validInput(key, el, value, fields, info)) return false
    updating = true
    try {
      if (key === 'labels') {
        tag.value = value
        addTag()
      } else fields[key].value = value
    } finally {
      updating = false
    }
    const applied = revision
    await nextTick()
    return !signal.aborted && status()?.revision === applied
  }
  return Object.freeze({ status, clear, run })
}
