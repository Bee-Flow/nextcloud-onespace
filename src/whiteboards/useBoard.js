// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { canLink, connect, detach, resolveLink } from './connections.js'
import { draftActions } from './drafts.js'
import { createHistory } from './history.js'
import { bounds, centerItem, centerOf, drawOrder, translated } from './geometry.js'
import { check, createItem, newId, parseBoard, safeId } from './model.js'
import { workshop } from './templates.js'

export function useBoard(props, emit, view) {
  const ready = ref(false)
  const items = shallowRef([])
  const artwork = computed(() => items.value.filter((item) => item.type !== 'comment'))
  const index = computed(() => new Map(artwork.value.map((item) => [item.id, item])))
  const sorted = computed(() => artwork.value.map((item) => resolveLink(item, index.value)).sort(drawOrder))
  const frames = computed(() => sorted.value.filter((item) => item.type === 'frame'))
  const presenting = ref('')
  const commenting = ref(false)
  const ids = ref([])
  const selected = computed(() => ids.value.map((id) => index.value.get(id)).filter(Boolean))
  const displayedSelection = computed(() => selected.value.map((item) => resolveLink(item, index.value)))
  const canUndo = ref(false)
  const canRedo = ref(false)
  const draft = ref(null)
  const message = ref('')
  const tool = ref('select')
  const palette = ref({})
  const panel = ref('')
  let history = createHistory()
  let timeout
  let disposed = false

  function notice(text) {
    clearTimeout(timeout)
    message.value = text
    timeout = setTimeout(() => {
      message.value = ''
    }, 5000)
  }
  function safely(fn) {
    try {
      return fn()
    } catch (error) {
      notice(error.message)
    }
  }
  function writable() {
    check(ready.value && props.active)
    if (props.readOnly) throw Error(t('Dit whiteboard is alleen-lezen.'))
  }
  function refresh(patch) {
    items.value = history.items
    ids.value = ids.value.filter((id) => index.value.has(id))
    if (!ids.value.length && panel.value === 'detail') panel.value = ''
    canUndo.value = history.canUndo
    canRedo.value = history.canRedo
    if (patch) {
      emit('patch', patch)
      emit('dirty', true)
    }
    return Boolean(patch)
  }
  function commit(upserts, deletes = []) {
    writable()
    return refresh(history.commit({ upserts, deletes }))
  }
  function reverse(redo = false, external = false) {
    writable()
    const available = redo ? history.canRedo : history.canUndo
    const result = redo ? history.redo(external) : history.undo(external)
    if (!result && available && !external)
      notice(t('Het object is intussen gewijzigd. De eerdere stappen blijven behouden.'))
    return refresh(result)
  }
  function applyRemote(incoming) {
    history.replace(incoming)
    refresh()
  }
  function applyPatch(patch) {
    history.applyPatch(patch)
    refresh()
  }
  function select(selection) {
    ids.value = selection.map((item) => item.id)
    tool.value = 'select'
    panel.value = ''
  }
  function insert(entries, choose = true) {
    const first = Math.max(0, ...items.value.map((item) => item.z)) + 1
    commit(entries.map((item, index) => ({ ...item, z: first + index })))
    if (choose) select(entries)
    return entries.map((item) => item.id)
  }
  function remove(entries) {
    const ids = new Set(entries.map((item) => item.id))
    const links = artwork.value.filter(
      (item) => item.type === 'arrow' && !ids.has(item.id) && (ids.has(item.from) || ids.has(item.to)),
    )
    const updates = links.map((item) => {
      const result = detach(item, index.value)
      if (item.from && !ids.has(item.from)) result.from = item.from
      if (item.to && !ids.has(item.to)) result.to = item.to
      return result
    })
    commit(updates, [...ids])
  }
  function extend(item) {
    check(canLink(item))
    const duplicate = translated({ ...item, id: newId(), votes: {}, text: '', locked: false }, item.w + 90, 0)
    insert([connect(item, duplicate), duplicate], false)
    edit(index.value.get(duplicate.id))
  }
  function append(entries) {
    const box = bounds(sorted.value)
    const group = bounds(entries)
    const mid = centerOf(group)
    const at = box ? { x: box.x + box.w + 100 + group.w / 2, y: box.y + group.h / 2 } : view.camera
    const moved = entries.map((item) => translated(item, at.x - mid.x, at.y - mid.y))
    const result = insert(moved, false)
    select([])
    view.fit(moved)
    return result
  }
  function template(name, blank = false) {
    const group = workshop(name, { x: 0, y: 0 })
    if (blank) for (const entry of group) if (entry.type === 'note') entry.text = ''
    return append(group)
  }
  function focus(item) {
    check(item)
    select([item])
    view.fit([resolveLink(item, index.value)], 1.4, props.readOnly ? 'focus' : 'selection')
    view.stage.value.focus({ preventScroll: true })
  }
  function edit(item, fresh = false) {
    if (!item || ['pen', 'arrow'].includes(item.type)) return
    if (props.readOnly || item.locked) {
      if (!fresh && item.text) {
        select([item])
        panel.value = 'detail'
      }
      return
    }
    select(fresh ? [] : [item])
    draft.value = { base: item, text: item.text, fresh }
  }
  function create(type, at = view.camera) {
    const color = palette.value[type]
    const item = centerItem(createItem(type, color ? { color } : {}), at)
    placeItem(item)
  }
  function placeItem(item) {
    if (['note', 'text', 'frame'].includes(item.type)) edit(item, true)
    else insert([item], item.type !== 'pen')
  }
  const drafts = draftActions(props, {
    ready,
    draft,
    index,
    items,
    commit,
    select,
    notice,
    accept(entry) {
      history.commit({ upserts: [entry] })
      refresh()
    },
  })
  function vote(item) {
    check(item && safeId(props.actor))
    const votes = { ...item.votes }
    if (Object.hasOwn(votes, props.actor)) delete votes[props.actor]
    else votes[props.actor] = true
    commit([{ ...item, votes }])
    return Object.hasOwn(votes, props.actor)
  }
  watch(
    () => props.readOnly,
    (value) => {
      if (!value) return
      if (draft.value?.text === draft.value?.base.text) draft.value = null
      if (panel.value !== 'comments') select([])
    },
  )
  onMounted(async () => {
    try {
      const loaded = await parseBoard(props.source)
      if (disposed) return
      history = createHistory(loaded.items)
      refresh()
      ready.value = true
      view.fit(sorted.value)
      emit('ready')
    } catch (error) {
      if (!disposed) emit('error', error.message)
    }
  })
  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timeout)
  })
  return {
    items,
    sorted,
    index,
    artwork,
    frames,
    presenting,
    commenting,
    canReverse: (redo) => history.canReverse(redo),
    ids,
    selected,
    displayedSelection,
    canUndo,
    canRedo,
    draft,
    message,
    tool,
    palette,
    panel,
    ready,
    notice,
    safely,
    writable,
    commit,
    reverse,
    applyRemote,
    applyPatch,
    select,
    insert,
    extend,
    remove,
    append,
    template,
    focus,
    edit,
    create,
    placeItem,
    ...drafts,
    vote,
    saved: () => emit('dirty', false),
  }
}
