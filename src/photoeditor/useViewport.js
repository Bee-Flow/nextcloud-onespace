// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { clamp } from './geometry.js'
import { previewRenderer } from './render.js'

// Render only visible pixels. Zooming an 8K photograph should not create a
// canvas many times larger than the underlying bitmap.
export function viewport(size, model, scale, pan, density) {
  const width = model.width * scale
  const height = model.height * scale
  const marginX = (size.width - width) / 2
  const marginY = (size.height - height) / 2
  const dx = Math.max(0, -marginX)
  const dy = Math.max(0, -marginY)
  const x = marginX + clamp(pan.x, -dx, dx)
  const y = marginY + clamp(pan.y, -dy, dy)
  const left = Math.max(0, -x)
  const top = Math.max(0, -y)
  const w = Math.min(size.width, width)
  const h = Math.min(size.height, height)
  const ratio = Math.min(density, Math.sqrt(2_000_000 / (w * h)), 4096 / Math.max(w, h))
  return {
    x,
    y,
    width,
    height,
    dx,
    dy,
    paper: { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' },
    canvas: { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' },
    view: {
      width: Math.max(1, Math.round(w * ratio)),
      height: Math.max(1, Math.round(h * ratio)),
      area: { x: left / scale, y: top / scale, width: w / scale, height: h / scale },
    },
  }
}

export function useViewport(props, emit) {
  const surface = ref(null)
  let renderPreview = previewRenderer()
  const canvas = ref(null)
  const before = ref(null)
  const size = shallowRef({ width: 1, height: 1 })
  const pan = shallowRef({ x: 0, y: 0 })
  const zoom = ref(0)
  const fit = computed(() => {
    const { width, height } = size.value
    const pad = Math.min(56, width * 0.12, height * 0.18)
    return Math.min(8, (width - pad) / props.model.width, (height - pad) / props.model.height)
  })
  const scale = computed(() => zoom.value || fit.value)
  const layout = computed(() => viewport(size.value, props.model, scale.value, pan.value, window.devicePixelRatio || 1))
  const minimum = computed(() => Math.min(0.1, fit.value))
  const maximum = computed(() => Math.max(8, fit.value * 2))
  function position(x, y) {
    const { dx, dy } = layout.value
    pan.value = { x: clamp(x, -dx, dx), y: clamp(y, -dy, dy) }
  }
  function changeZoom(next, x = 0, y = 0) {
    const old = scale.value
    zoom.value = next ? clamp(next, minimum.value, maximum.value) : 0
    const ratio = scale.value / old
    if (!next) position(0, 0)
    else position(x - (x - pan.value.x) * ratio, y - (y - pan.value.y) * ratio)
  }
  function wheel(event) {
    if (!props.active || !event.deltaY) return
    const rect = surface.value.getBoundingClientRect()
    const factor = Math.exp(-clamp(event.deltaY, -150, 150) * 0.002)
    changeZoom(scale.value * factor, event.clientX - rect.x - rect.width / 2, event.clientY - rect.y - rect.height / 2)
  }
  let frame = 0
  let observer
  function redraw() {
    cancelAnimationFrame(frame)
    if (!props.active) {
      renderPreview = previewRenderer()
      return
    }
    frame = requestAnimationFrame(() => {
      if (!canvas.value) return
      try {
        renderPreview(canvas.value, props.image, props.model, layout.value.view)
        if (before.value) renderPreview(before.value, props.image, props.model, layout.value.view, true)
      } catch {
        emit('error', t('De voorvertoning kon niet worden getekend.'))
      }
    })
  }
  watch([layout, () => props.model, () => props.image, () => props.compare, () => props.active], redraw, {
    flush: 'post',
  })
  watch([() => props.model.width, () => props.model.height], () => changeZoom(0))
  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width < 1 || height < 1) return
      size.value = { width, height }
      position(pan.value.x, pan.value.y)
    })
    observer.observe(surface.value)
    redraw()
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  return { surface, canvas, before, pan, zoom, scale, layout, minimum, maximum, position, changeZoom, wheel }
}
