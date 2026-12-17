// SPDX-License-Identifier: AGPL-3.0-or-later
import { watch, nextTick } from 'vue'

import { applyCardField } from './card-fields.js'

// An assistant can continue its own unsaved draft while sharing is active.
// A manual edit, a different board revision or a pending upload invalidates
// the prepared command. The only commit path is the regular board editor.

export function bindCard(context) {
  const {
    p,
    form,
    existing,
    current,
    data,
    changes,
    edit,
    discussion,
    step,
    conflicts,
    editing,
    local,
    fields,
    save,
    addChild,
  } = context
  let generation = 0,
    staged = '{}'
  const snapshot = () => JSON.stringify(changes.value)
  const revision = () => [p.board?.id, p.board?.version, current.value?.id, generation].join('/')
  watch([data, step, editing, () => discussion.value?.dirty], () => generation++, { deep: true, flush: 'sync' })
  const clean = () => !step.value && !discussion.value?.dirty && !discussion.value?.uploading
  const allowed = () =>
    !!form.value?.isConnected &&
    p.active &&
    p.current?.name === 'card' &&
    p.current.params.id === current.value?.id &&
    !p.offline &&
    !p.busy &&
    !p.error &&
    !local.value &&
    !conflicts.value.length &&
    (!existing || !!current.value)
  function status() {
    if (!allowed()) return null
    const dirty = Object.keys(changes.value)
    const writable = edit.value && clean() && staged === snapshot()
    return {
      existing,
      writable,
      revision: revision(),
      changed: dirty,
      labels: dirty.map((key) => fields[key]),
      notes: !!data.description,
      canSave: writable && dirty.length > 0 && !!data.title.trim() && form.value.checkValidity(),
      addChild: existing && writable && !dirty.length && data.type !== 'subtask',
    }
  }

  function usableControl(key, el) {
    const root = form.value?.closest('dialog[open]')

    return (
      !!root?.contains(el) &&
      !el.disabled &&
      !el.readOnly &&
      !el.closest('[inert],[hidden]') &&
      !root.querySelector('[popover]:popover-open') &&
      el.closest('[data-pl-field]')?.dataset.plField === key
    )
  }

  async function postComment(info, value) {
    return existing && !info.changed.length && !!value && (await discussion.value?.postApproved(value)) === true
  }

  async function run(expected, key, el, value, signal) {
    const info = status()

    if (!info?.writable || signal?.aborted !== false || expected !== info.revision || !usableControl(key, el))
      return false
    if (key === 'save') return info.canSave && (await save()) === true
    if (key === 'child') {
      if (!info.addChild) return false
      addChild()
      await nextTick()
      return p.current?.name === 'card' && p.current.params.data?.parent === current.value?.id
    }
    if (typeof value !== 'string' || value.trim() !== value || value.length > 500 || /[\p{Cc}\p{Cf}<>]/u.test(value))
      return false
    if (key === 'comment') return postComment(info, value)

    if (!applyCardField(context, key, el, value)) return false
    const next = snapshot()
    if (next === staged) return false
    staged = next
    const version = revision()
    await nextTick()
    return !signal.aborted && status()?.writable && version === revision()
  }
  return {
    status,
    run,
    clear() {
      staged = '{}'
      generation++
    },
  }
}
