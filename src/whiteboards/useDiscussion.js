// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { check, createItem, safeId } from './model.js'

import { midpoint, revealPin } from './workspace.js'

export function discussionThreads(items) {
  const comments = items.filter((item) => item.type === 'comment').sort((a, b) => a.at - b.at)
  const roots = new Map()
  for (const item of comments) {
    if (!item.parent) roots.set(item.id, { root: item, replies: [] })
  }
  for (const item of comments) {
    if (!item.parent) continue
    const thread = roots.get(item.parent)
    if (thread) thread.replies.push(item)
    else roots.set(item.id, { root: item, replies: [] })
  }
  return [...roots.values()].reverse()
}

export function useDiscussion(props, board, view) {
  const current = ref(null)
  const point = ref(null)
  const text = ref('')
  const resolved = ref(false)
  const threads = computed(() => discussionThreads(board.items.value))
  const thread = computed(() => threads.value.find(({ root }) => root.id === current.value))
  const detached = computed(() => !!current.value && !thread.value)
  const openCount = computed(() => threads.value.filter(({ root }) => !root.resolved).length)
  const canWrite = computed(() => !props.readOnly && safeId(props.actor))
  const pending = computed(() => Boolean(text.value.trim()))
  const drafts = reactive(new Map())
  const hasDrafts = computed(() => drafts.size > 0 || pending.value)

  // Each reply keeps its own text and location. A remotely deleted thread
  // leaves a draft that can be copied, discarded or deliberately posted anew.
  function switchTo(id, position = null) {
    if (pending.value && current.value !== null) drafts.set(current.value, { text: text.value, point: point.value })
    current.value = id
    text.value = drafts.get(id)?.text || ''
    point.value = position || drafts.get(id)?.point || null
    drafts.delete(id)
  }
  function place(position) {
    if (!canWrite.value) return
    board.select([])
    switchTo('', position)
    board.panel.value = 'comments'
  }
  function open(id, jump = false) {
    board.select([])
    const item = threads.value.find(({ root }) => root.id === id)?.root
    switchTo(id, item ? { x: item.x, y: item.y } : null)
    board.panel.value = 'comments'
    if (item) resolved.value = item.resolved
    if (jump && point.value) {
      nextTick(() => {
        if (point.value && current.value === id) {
          view.place(point.value, midpoint(view.workspace()), Math.max(view.camera.zoom, 0.65))
        }
      })
    }
  }
  function back() {
    switchTo(null)
  }
  function discard() {
    text.value = ''
    if (!thread.value) back()
  }
  function post(asNew = false) {
    check(canWrite.value && pending.value && detached.value === asNew)
    const root = thread.value?.root
    const position = root || point.value
    check(position && !root?.resolved)
    const author = (props.displayName?.trim() || t('Deelnemer')).slice(0, 100).replace(/\p{Cs}$/u, '')
    const entry = createItem('comment', {
      x: position.x,
      y: position.y,
      text: text.value.trim(),
      author,
      by: props.actor,
      at: Date.now(),
      parent: root?.id || null,
      resolved: false,
    })
    board.insert([entry], false)
    text.value = ''
    open(root?.id || entry.id)
  }
  function toggle() {
    const root = thread.value.root
    board.commit([{ ...root, resolved: !root.resolved }])
    back()
  }
  function remove(entry) {
    check(entry.by === props.actor && (entry.parent || !thread.value.replies.length))
    board.commit([], [entry.id])
    if (current.value === entry.id) back()
  }
  watch(
    () => board.panel.value,
    (value) => {
      if (value !== 'comments') back()
    },
  )
  watch(
    [point, () => view.workspace()],
    () => {
      if (point.value && board.panel.value === 'comments') revealPin(point.value, view)
    },
    { flush: 'post' },
  )
  watch([pending, board.panel], () => {
    board.commenting.value = board.panel.value === 'comments' && pending.value
  })
  return {
    current,
    point,
    text,
    resolved,
    threads,
    thread,
    detached,
    drafts,
    hasDrafts,
    openCount,
    canWrite,
    pending,
    place,
    open,
    back,
    discard,
    post,
    toggle,
    remove,
  }
}
