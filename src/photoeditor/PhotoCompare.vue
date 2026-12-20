<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref } from 'vue'
import { ChevronsLeftRight } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { clamp } from './geometry.js'

const props = defineProps({ layout: { type: Object, required: true } })
const split = defineModel({ type: Number, required: true })
const track = ref(null)
const moving = ref(false)
const bounds = computed(() => ({
  left: Math.max(0, props.layout.x) + 'px',
  top: Math.max(0, props.layout.y) + 'px',
  width: props.layout.canvas.width,
  height: props.layout.canvas.height,
  '--pe-cut': split.value + '%',
}))
function drag(event) {
  if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
  const area = track.value.getBoundingClientRect()
  split.value = clamp(Math.round((100 * (event.clientX - area.left)) / area.width), 0, 100)
}
function start(event) {
  if (event.button !== 0 || !event.isPrimary) return
  event.currentTarget.focus({ preventScroll: true })
  event.currentTarget.setPointerCapture(event.pointerId)
  moving.value = true
}
function key(event) {
  const step = event.shiftKey ? 10 : 1
  const keys = {
    ArrowLeft: -step,
    ArrowDown: -step,
    ArrowRight: step,
    ArrowUp: step,
    PageDown: -10,
    PageUp: 10,
    Home: -100,
    End: 100,
  }
  if (event.key === 'Enter' || event.key === ' ') split.value = 50
  else if (Object.hasOwn(keys, event.key)) split.value = clamp(split.value + keys[event.key], 0, 100)
  else return
  event.stopPropagation()
  event.preventDefault()
}
</script>

<template>
  <div ref="track" class="pe-comparison" :style="bounds" @pointerdown.stop @pointermove.stop>
    <div
      role="slider"
      class="pe-separator"
      :class="{ 'pe-moving': moving }"
      tabindex="0"
      :aria-label="t('Vergelijkingslijn')"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="split"
      :aria-valuetext="t('{before}% vóór en {after}% na kleuraanpassingen', { before: split, after: 100 - split })"
      @pointerdown.prevent="start"
      @pointermove="drag"
      @lostpointercapture="moving = false"
      @dblclick="split = 50"
      @keydown="key"
    >
      <span><ChevronsLeftRight /></span>
    </div>
    <button
      type="button"
      class="pe-label pe-label-before"
      :aria-pressed="split === 100"
      @click="split = split === 100 ? 50 : 100"
      @keydown.space.stop
    >
      {{ t('Vóór kleuraanpassingen') }}
    </button>
    <button
      type="button"
      class="pe-label pe-label-after"
      :aria-pressed="split === 0"
      @click="split = split === 0 ? 50 : 0"
      @keydown.space.stop
    >
      {{ t('Na kleuraanpassingen') }}
    </button>
  </div>
</template>
