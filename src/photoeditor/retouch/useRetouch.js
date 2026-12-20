// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue'
import { t } from '../../shared/i18n.js'
import { clamp, maskPixels } from '../geometry.js'
import { box, maskLayer } from '../model.js'
import { previewPatch } from './effects.js'
import { rectangle, rectangleBounds } from './selection.js'

function lastMask(model) {
  const layer = model?.layers.at(-1)
  if (layer?.kind !== 'mask') return null
  const [left, top, w, h] = maskPixels([1, 0, 0, 1, 0, 0], layer)
  const x = Math.max(0, left),
    y = Math.max(0, top)
  const width = Math.min(model.width, left + w) - x,
    height = Math.min(model.height, top + h) - y
  return width > 0 && height > 0 ? { x, y, width, height } : null
}
function defaults() {
  return {
    mode: 'box',
    effect: 'heal',
    color: '#2464cb',
    size: 32,
    strength: 14,
    snap: 10,
    tolerance: 22,
    connected: true,
    invert: false,
    operation: 'replace',
  }
}

export function smartRectangle(image, model, args) {
  const area = box(model, args)
  for (const layer of model.layers) {
    if (layer.kind !== 'mask') continue
    const [x, y, w, h] = maskPixels([1, 0, 0, 1, 0, 0], layer)
    if (x < area.x + area.width && area.x < x + w && y < area.y + area.height && area.y < y + h)
      throw new Error(t('Dit gebied raakt een afscherming. Controleer het vlak in Afschermen.'))
  }
  return previewPatch(image, model, [rectangle(area)], defaults()).patch
}

export function useRetouch({ image, model, tool, message, locked }) {
  const options = reactive(defaults())
  const strokes = shallowRef([])
  const result = shallowRef(null)
  const previousPreview = shallowRef(null)
  const pending = computed(() => !!strokes.value.length || drawing.value)
  const drawing = ref(false)
  const working = ref(false)
  const before = ref(false)
  const undecorated = ref(false)
  const redaction = shallowRef(null)
  const recent = computed(() => lastMask(model.value))
  const bounds = computed(() => rectangleBounds(strokes.value))
  // A pending redaction must remain covered while preparing the fill, when
  // comparing against the previous state and if there is no usable background.
  const protectedModel = computed(() => {
    const rect = redaction.value?.draft
    if (!rect) return model.value
    return { ...model.value, layers: [...model.value.layers, maskLayer(rect)] }
  })
  const preview = computed(() => {
    if (!before.value && result.value) return result.value.model
    if (!before.value && working.value && previousPreview.value) return previousPreview.value
    return redaction.value ? protectedModel.value : null
  })
  let timer = 0

  function stop() {
    clearTimeout(timer)
    working.value = false
    drawing.value = false
  }
  function clear() {
    stop()
    previousPreview.value = null
    result.value = null
    strokes.value = []
    before.value = false
    undecorated.value = false
    redaction.value = null
    options.invert = false
    options.operation = options.mode === 'brush' ? 'add' : 'replace'
  }

  function update() {
    clearTimeout(timer)
    // Keep the last preview on screen during rapid slider and brush input.
    // Only the result for the latest selection can be applied.
    if (result.value) previousPreview.value = result.value.model
    result.value = null
    before.value = false
    working.value = false
    message.value = ''
    if (!strokes.value.length || locked.value) return
    working.value = true
    timer = setTimeout(() => {
      try {
        result.value = previewPatch(image.value, protectedModel.value, strokes.value, options, !!redaction.value)
      } catch (error) {
        message.value = error.constructor === Error ? error.message : t('De voorvertoning kon niet worden getekend.')
      } finally {
        previousPreview.value = null
        working.value = false
      }
    }, 45)
  }
  function choose(mode) {
    options.mode = mode
    if (!strokes.value.length) options.operation = mode === 'brush' ? 'add' : 'replace'
    else if (mode === 'brush' && options.operation === 'replace') options.operation = 'add'
  }
  function add(stroke) {
    if (locked.value || redaction.value) return
    if (stroke.op === 'replace' || !strokes.value.length) {
      strokes.value = [{ ...stroke, op: 'replace' }]
    } else if (strokes.value.length < 32) {
      strokes.value = [...strokes.value, stroke]
    } else {
      message.value = t('Pas de huidige selectie toe voordat je meer gebieden toevoegt.')
      return
    }
    update()
  }
  function adjust(key, value) {
    options[key] = value
    const last = strokes.value.at(-1)
    if (!last) return
    if (
      (last.mode === 'wand' && ['tolerance', 'connected'].includes(key)) ||
      (last.mode === 'lasso' && key === 'snap') ||
      (last.mode === 'brush' && key === 'size')
    ) {
      const next = { ...last, [key]: value }
      if (key === 'snap') next.radius = value / last.scale
      strokes.value = [...strokes.value.slice(0, -1), next]
    }
    update()
  }
  function undo() {
    if (strokes.value.length < 2) clear()
    else strokes.value = strokes.value.slice(0, -1)
    update()
  }
  function fromRedact(draft) {
    if (locked.value) return
    const rect = draft || recent.value
    tool.value = 'retouch'
    if (!rect) return
    Object.assign(options, { mode: 'box', effect: 'heal', invert: false })
    redaction.value = { draft: draft || null }
    strokes.value = [rectangle(rect)]
    update()
  }

  watch(
    [tool, model],
    ([next, photo], [previous, oldPhoto]) => {
      clear()
      if (next !== previous || !oldPhoto) {
        Object.assign(options, defaults())
        if (photo) options.size = clamp(Math.round(Math.min(photo.width, photo.height) / 23), 2, 200)
      }
    },
    { flush: 'sync' },
  )
  watch(
    locked,
    (value) => {
      if (value) stop()
      else if (strokes.value.length && !result.value) update()
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(stop)
  return reactive({
    options,
    working,
    pending,
    drawing,
    preview,
    recent,
    bounds,
    result,
    redaction,
    before,
    undecorated,
    trace(active) {
      drawing.value = active
    },
    show(value) {
      before.value = value
    },
    toggle() {
      undecorated.value = !undecorated.value
    },
    operation(value) {
      options.operation = value
    },
    count: computed(() => strokes.value.length),
    choose,
    add,
    undo,
    adjust,
    clear,
    fromRedact,
    select: (rect) => add(rectangle(rect)),
  })
}
