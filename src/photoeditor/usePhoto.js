// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { decodePhoto } from './decode.js'
import { addCaption, hasColorEdits, maskLayer, photoHistory } from './model.js'
import { frame } from './geometry.js'
import { samplePhoto } from './sample.js'
import { exportPhoto } from './render.js'
import { automaticLight, lightSample } from './auto-light.js'
import { smartRectangle, useRetouch } from './retouch/useRetouch.js'

function useSelection(model, tool) {
  const box = shallowRef(null)
  const ratio = ref(0)
  const caption = shallowRef(null)
  const selection = computed(() => box.value || (tool.value === 'crop' && model.value ? frame(model.value) : null))
  const pending = computed(() => !!box.value || !!caption.value?.text.trim())
  function select(rect) {
    const full = rect.width === model.value.width && rect.height === model.value.height
    box.value = tool.value === 'crop' && full ? null : rect
  }
  function clear() {
    ratio.value = 0
    box.value = null
    if (!model.value) {
      caption.value = null
      return
    }
    const { width, height } = model.value
    const size = Math.max(1, Math.round(height * 0.065))
    caption.value = {
      text: '',
      size,
      x: Math.floor(width * 0.06),
      y: Math.floor((height - size) * 0.9),
      color: '#ffffff',
      opacity: 100,
    }
  }
  watch([tool, model], clear, { flush: 'sync' })
  const preview = computed(() => {
    if (tool.value === 'redact' && box.value) {
      return { ...model.value, layers: [...model.value.layers, maskLayer(box.value)] }
    }
    if (!caption.value?.text.trim()) return model.value
    try {
      return addCaption(model.value, caption.value)
    } catch {
      return model.value
    }
  })
  return { box, caption, selection, select, pending, clear, ratio, preview }
}

function useDocument(props, emit) {
  const image = shallowRef(null)
  const model = shallowRef(null)
  const message = ref('')
  const status = shallowRef({})
  const history = shallowRef(null)
  let version = 0
  function unload() {
    version++
    model.value = null
    history.value = null
    image.value?.close?.()
    image.value = null
    status.value = {}
  }
  async function load(source) {
    unload()
    const id = version
    message.value = ''
    try {
      const result = source ? await decodePhoto(source) : samplePhoto()
      if (id !== version) {
        result.close?.()
        return
      }
      image.value = result
      history.value = photoHistory(result)
      model.value = history.value.current
      status.value = history.value.status()
      await nextTick()
      if (id === version) emit('ready')
    } catch (error) {
      if (id !== version) return
      message.value = error.constructor === Error ? error.message : t('Deze foto kan niet worden geopend.')
      emit('error', message.value)
    }
  }
  onBeforeUnmount(unload)
  return { image, model, message, status, history, load }
}

export function usePhoto(props, emit) {
  const tool = ref(props.readOnly ? 'export' : 'adjust')
  const compare = ref(false)
  const busy = ref(false)
  let permissionEpoch = 0
  const doc = useDocument(props, emit)
  const { image, model, message, status, history } = doc
  const draft = useSelection(model, tool)
  const { clear } = draft
  const locked = computed(() => busy.value || !props.active || props.readOnly)
  const retouch = useRetouch({ image, model, tool, message, locked })
  const pending = computed(() => draft.pending.value || retouch.pending)
  const preview = computed(() => retouch.preview || draft.preview.value)
  const draftHint = t('Pas de selectie toe of annuleer deze voordat je doorgaat.')
  function context() {
    if (!model.value) return { ready: false, readOnly: true }
    const { width, height, adjustments, filter, layers } = model.value
    const redactionCount = layers.filter((layer) => layer.kind === 'mask').length
    return {
      ready: true,
      width,
      height,
      adjustments: { ...adjustments },
      filter,
      redactionCount,
      textCount: layers.filter((layer) => layer.kind === 'text').length,
      retouchCount: layers.filter((layer) => layer.kind === 'patch').length,
      lastRetouch: layers.findLast((layer) => layer.kind === 'patch')?.tile.id || 0,
      canUndo: status.value.canUndo,
      canRedo: status.value.canRedo,
      readOnly: locked.value,
      pending: pending.value,
    }
  }
  function refresh() {
    status.value = history.value.status()
    model.value = history.value.current
    if (!hasColorEdits(model.value)) compare.value = false
    message.value = ''
    emit('dirty', status.value.dirty || pending.value)
  }
  function guard(allowDraft = false) {
    if (!model.value || locked.value) throw new Error(t('Je kunt deze foto nu niet bewerken.'))
    if (!allowDraft && pending.value) throw new Error(draftHint)
  }
  function commit(command, args, group, allowDraft = false) {
    guard(allowDraft)
    const changed = history.value.commit(command, args, group)
    if (changed) refresh()
    return changed
  }
  async function execute(command, args = {}) {
    if (command === 'photo.smartFill') {
      guard()
      try {
        const patch = smartRectangle(image.value, model.value, args)
        const changed = history.value.patch(patch)
        if (changed) refresh()
        return { changed, ...context() }
      } catch (error) {
        if (error.constructor === Error) message.value = error.message
        throw error
      }
    }
    if (command === 'photo.autoLight') {
      guard()
      if (Object.keys(args).length) return { changed: false }
      const adjustments = automaticLight(lightSample(image.value, model.value))
      return { changed: !!adjustments && commit('photo.adjust', adjustments), ...context() }
    }
    const changed = commit(command, args)
    return { changed, ...context() }
  }
  function edit(command, args, group) {
    try {
      commit(command, args, group)
    } catch (error) {
      message.value = error.message
    }
  }
  function apply() {
    if (!pending.value) return
    const name = tool.value
    try {
      if (name === 'retouch') {
        guard(true)
        if (!retouch.result || retouch.drawing || retouch.before) return
        history.value.patch(retouch.result.patch, !!retouch.redaction && !retouch.redaction.draft)
        refresh()
        return
      }
      commit('photo.' + name, name === 'text' ? draft.caption.value : draft.box.value, null, true)
      if (name === 'crop') tool.value = 'adjust'
    } catch (error) {
      message.value = error.message
    }
  }
  function saved() {
    if (!history.value) return
    history.value.saved()
    status.value = history.value.status()
    emit('dirty', pending.value)
  }
  async function serialize(options) {
    guard()
    busy.value = true
    const source = image.value
    const started = permissionEpoch
    try {
      const blob = await exportPhoto(source, model.value, options)
      if (started !== permissionEpoch || props.readOnly) throw new Error(t('Je kunt deze foto nu niet bewerken.'))
      if (image.value !== source) throw new Error(t('De actieve foto is gewijzigd.'))
      return blob
    } catch (error) {
      throw error.constructor === Error ? error : new Error(t('De foto kon niet worden geëxporteerd.'))
    } finally {
      busy.value = false
    }
  }
  function cancel() {
    const original = retouch.redaction?.draft
    clear()
    retouch.clear()
    if (original) {
      tool.value = 'redact'
      draft.select(original)
    }
    message.value = ''
  }
  function switchTool(next) {
    if (next === tool.value) return
    if (pending.value) {
      message.value = draftHint
      return
    }
    compare.value = false
    tool.value = next
    message.value = ''
  }
  watch(
    pending,
    () => {
      if (pending.value) compare.value = false
      emit('dirty', status.value.dirty || pending.value)
    },
    { flush: 'sync' },
  )
  watch(
    () => props.readOnly,
    (readOnly) => {
      if (readOnly) {
        permissionEpoch++
        compare.value = false
      }
      // Preserve an unconfirmed mask while the document is read-only. Once
      // access returns, the user must still apply or cancel before saving.
      if (!pending.value) tool.value = readOnly ? 'export' : 'adjust'
    },
    { flush: 'sync' },
  )
  watch(
    () => props.source,
    (source) => {
      compare.value = false
      tool.value = props.readOnly ? 'export' : 'adjust'
      doc.load(source)
    },
    { immediate: true },
  )
  return {
    ...doc,
    ...draft,
    retouch,
    pending,
    preview,
    tool,
    compare,
    busy,
    locked,
    saved,
    context,
    execute,
    edit,
    apply,
    serialize,
    switchTool,
    cancel,
  }
}
