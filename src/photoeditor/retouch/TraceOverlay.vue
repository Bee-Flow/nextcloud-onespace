<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clamp } from '../geometry.js'

const props = defineProps({
  retouch: { type: Object, required: true },
  model: Object,
  layout: Object,
  scale: Number,
  pan: Boolean,
})
const trace = ref(null)
const outline = ref(null)
const setting = computed(() => props.retouch.options)
const enabled = computed(() => !props.pan && !props.retouch.redaction)
let drag, hover
let frame = 0

function point(event) {
  const area = props.layout.view.area
  const rect = trace.value.getBoundingClientRect()
  return {
    x: clamp(Math.round(area.x + ((event.clientX - rect.left) * area.width) / rect.width), 0, props.model.width),
    y: clamp(Math.round(area.y + ((event.clientY - rect.top) * area.height) / rect.height), 0, props.model.height),
  }
}
function begin(event) {
  if (event.button !== 0 || !event.isPrimary || drag || !enabled.value) return
  event.preventDefault()
  event.stopPropagation()
  trace.value.closest('.pe-viewport')?.focus({ preventScroll: true })
  trace.value.setPointerCapture(event.pointerId)
  const { mode, operation, size, snap, connected, tolerance } = setting.value
  const op = event.altKey ? 'subtract' : event.shiftKey ? 'add' : operation
  drag = {
    id: event.pointerId,
    mode,
    op,
    points: [point(event)],
    scale: props.scale,
    radius: snap / props.scale,
    size,
    tolerance,
    connected,
  }
  props.retouch.trace(true)
  hover = drag.points[0]
  request()
}
function move(event) {
  hover = point(event)
  if (drag && event.pointerId === drag.id) {
    const previous = drag.points.at(-1)
    if (drag.mode === 'box') drag.points[1] = hover
    else if (drag.mode !== 'wand' && (previous.x !== hover.x || previous.y !== hover.y)) {
      if (drag.points.length >= 4096) drag.points = drag.points.filter((_, i) => !(i % 2))
      drag.points.push(hover)
    }
  }
  if (drag || setting.value.mode === 'brush') request()
}
function finish(event) {
  if (!drag || drag.id !== event.pointerId) return
  move(event)
  const { mode, points } = drag
  const box = mode === 'box' && (points[0].x === points[1].x || points[0].y === points[1].y)
  if (!box && !(mode === 'lasso' && points.length < 3)) props.retouch.add(drag)
  clear()
}
function clear() {
  hover = drag = null
  props.retouch.trace(false)
  request()
}
function request() {
  if (!frame) frame = requestAnimationFrame(draw)
}
function path(ctx, { mode, points, size }) {
  const first = points[0]
  ctx.beginPath()
  ctx.moveTo(first.x, first.y)
  if (mode === 'box' && points[1]) ctx.rect(first.x, first.y, points[1].x - first.x, points[1].y - first.y)
  else for (const p of points) ctx.lineTo(p.x, p.y)
  if (mode === 'brush') {
    ctx.lineWidth = size
    ctx.strokeStyle = '#ac6fff9c'
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.stroke()
    return
  }
  ctx.closePath()
  ctx.fillStyle = '#aa74ed45'
  ctx.fill()
  border(ctx)
}
function border(ctx) {
  ctx.strokeStyle = '#212030'
  ctx.lineWidth = 2 / props.scale
  ctx.stroke()
  ctx.lineWidth = 1.5 / props.scale
  ctx.strokeStyle = '#fff'
  ctx.setLineDash([5 / props.scale, 4 / props.scale])
  ctx.stroke()
}
function surface(target) {
  const { width, height, area } = props.layout.view
  if (target.width !== width) target.width = width
  if (target.height !== height) target.height = height
  const ctx = target.getContext('2d')
  ctx.resetTransform()
  ctx.setLineDash([])
  ctx.clearRect(0, 0, width, height)
  ctx.scale(width / area.width, height / area.height)
  ctx.translate(-area.x, -area.y)
  return ctx
}
function draw() {
  frame = 0
  if (!trace.value) return
  const ctx = surface(trace.value)
  if (drag) path(ctx, drag)
  if (hover && enabled.value && setting.value.mode === 'brush') {
    ctx.beginPath()
    ctx.arc(hover.x, hover.y, setting.value.size / 2, 0, Math.PI * 2)
    border(ctx)
  }
}
function selectionOutline() {
  if (!outline.value) return
  const ctx = surface(outline.value)
  const result = props.retouch.result
  if (!result || props.retouch.undecorated) return
  const {
    bounds: b,
    outline: { mask, width, crop, keep },
  } = result
  const { area } = props.layout.view
  // Limit redraws to the visible part of the selection. A small touch-up
  // should not scan or allocate a second copy of the entire viewport.
  const sx = area.width / ctx.canvas.width,
    sy = area.height / ctx.canvas.height
  const tint = props.retouch.before
  const full = tint && keep
  const x0 = full ? 0 : Math.max(0, Math.floor((b.x - area.x) / sx) - 1)
  const y0 = full ? 0 : Math.max(0, Math.floor((b.y - area.y) / sy) - 1)
  const x1 = full ? ctx.canvas.width : Math.min(ctx.canvas.width, Math.ceil((b.x + b.width - area.x) / sx) + 1)
  const y1 = full ? ctx.canvas.height : Math.min(ctx.canvas.height, Math.ceil((b.y + b.height - area.y) / sy) + 1)
  if (x1 <= x0 || y1 <= y0) return
  const out = ctx.createImageData(x1 - x0, y1 - y0)
  const edge = (x, y) => {
    const u = Math.floor(((area.x + x * sx - b.x) * crop.width) / b.width)
    const v = Math.floor(((area.y + y * sy - b.y) * crop.height) / b.height)
    return u >= 0 && v >= 0 && u < crop.width && v < crop.height && mask[(crop.y + v) * width + crop.x + u] >= 128
  }
  const last = new Uint8Array(out.width)
  for (let x = 0; x < out.width; x++) last[x] = Number(edge(x0 + x + 0.5, y0 - 0.5))
  for (let y = 0; y < out.height; y++) {
    let left = edge(x0 - 0.5, y0 + y + 0.5)
    for (let x = 0; x < out.width; x++) {
      const filled = edge(x0 + x + 0.5, y0 + y + 0.5)
      const i = (y * out.width + x) * 4
      if (filled !== left || !!last[x] !== filled) {
        const shade = (x + y) % 10 < 5 ? 22 : 255
        out.data[i] = out.data[i + 1] = out.data[i + 2] = shade
        out.data[i + 3] = 240
      } else if (tint && (keep ? !filled : filled)) {
        out.data[i] = 161
        out.data[i + 1] = 87
        out.data[i + 2] = 255
        out.data[i + 3] = 68
      }
      last[x] = Number(filled)
      left = filled
    }
  }
  ctx.putImageData(out, x0, y0)
}
// A new preview changes the model object without moving the image. Keep
// a second stroke in progress if the first preview arrives while drawing.
const geometry = [
  () => props.layout.x,
  () => props.layout.y,
  () => props.layout.width,
  () => props.layout.height,
  () => props.layout.view.width,
  () => props.layout.view.height,
]
watch([...geometry, enabled, () => setting.value.mode], clear)
watch(
  () => props.retouch.drawing,
  (active) => {
    if (!active && drag) clear()
  },
)
watch(
  [...geometry, () => props.retouch.result, () => props.retouch.before, () => props.retouch.undecorated],
  selectionOutline,
  { flush: 'post' },
)
onMounted(selectionOutline)
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  props.retouch.trace(false)
})
</script>
<template>
  <canvas ref="outline" aria-hidden="true" :style="layout.canvas" class="pe-outline"></canvas>
  <canvas
    ref="trace"
    aria-hidden="true"
    :style="layout.canvas"
    :class="['pe-trace', { 'pe-pass': !enabled }]"
    @pointerdown="begin"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="clear"
    @lostpointercapture="clear"
    @pointerleave="!drag && clear()"
  />
</template>
