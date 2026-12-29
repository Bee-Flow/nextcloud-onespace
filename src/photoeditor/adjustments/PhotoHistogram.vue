<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { proportional } from '../geometry.js'
import { previewRenderer } from '../render.js'
import { t } from '../../shared/i18n.js'

const props = defineProps({ image: { type: Object, required: true }, model: { type: Object, required: true } })
const histogram = ref(null)
const renderPreview = previewRenderer()
function levels() {
  const values = Array.from({ length: 3 }, () => new Uint32Array(128))
  const { width, height } = proportional(256, 144, props.model.width / props.model.height)
  const canvas = document.createElement('canvas')
  const ctx = renderPreview(canvas, props.image, props.model, { width, height })
  const { data } = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue
    for (let j = 0; j < 3; j++) values[j][data[i + j] >> 1]++
  }
  canvas.width = 0
  return values
}
function draw() {
  if (!histogram.value?.clientWidth) return
  const ctx = histogram.value.getContext('2d')
  ctx.clearRect(0, 0, 512, 100)
  const channels = levels()
  const peak = Math.max(1, ...channels.map((channel) => Math.max(...channel)))
  const colors = ['#ed525d', '#30dc93', '#3c8aff']
  ctx.globalCompositeOperation = 'screen'
  channels.forEach((channel, index) => {
    ctx.beginPath()
    ctx.moveTo(0, 100)
    for (let i = 0; i < 128; i++) ctx.lineTo(i * 4 + 2, 100 - 94 * Math.sqrt(channel[i] / peak))
    ctx.lineTo(512, 100)
    ctx.fillStyle = colors[index] + 'a4'
    ctx.fill()
    ctx.strokeStyle = colors[index] + 'ac'
    ctx.lineWidth = 1.6
    ctx.stroke()
  })
}
let frame = 0
function redraw() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(draw)
}
let observer
onMounted(() => {
  observer = new ResizeObserver(redraw)
  observer.observe(histogram.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
watch(() => props.model, redraw)
</script>

<template>
  <canvas
    class="pe-histogram"
    ref="histogram"
    width="512"
    height="100"
    :aria-label="t('Histogram van rood, groen en blauw')"
  ></canvas>
</template>
