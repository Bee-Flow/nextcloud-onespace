<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { Hand, Image, Maximize, Minus, Plus, Scan } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { clamp, drawBox, moveBox } from './geometry.js'
import { useViewport } from './useViewport.js'
import PhotoCompare from './PhotoCompare.vue'
import TraceOverlay from './retouch/TraceOverlay.vue'

const props = defineProps({
  active: Boolean,
  locked: Boolean,
  image: { type: Object, required: true },
  model: { type: Object, required: true },
  compare: Boolean,
  tool: String,
  retouch: Object,
  selection: Object,
  ratio: Number,
  caption: Object,
  sample: Boolean,
})
const emit = defineEmits(['select', 'place', 'error'])
const { surface, canvas, before, pan, zoom, scale, layout, minimum, maximum, position, changeZoom, wheel } =
  useViewport(props, emit)
const split = ref(50)
const moving = ref(false)
const space = ref(false)
const hand = ref(false)
const panning = computed(() => hand.value || space.value)
const selecting = computed(() => !props.locked && !props.compare && ['crop', 'redact'].includes(props.tool))
const placing = computed(() => !props.locked && !props.compare && props.tool === 'text')
const canPan = computed(() => layout.value.dx > 0 || layout.value.dy > 0)
const rectStyle = computed(() => {
  const { x, y, width, height } = props.selection
  return {
    left: x * scale.value + 'px',
    top: y * scale.value + 'px',
    width: width * scale.value + 'px',
    height: height * scale.value + 'px',
  }
})
function imagePoint(e) {
  const rect = surface.value.getBoundingClientRect()
  return {
    x: clamp(Math.round((e.clientX - rect.left - layout.value.x) / scale.value), 0, props.model.width),
    y: clamp(Math.round((e.clientY - rect.top - layout.value.y) / scale.value), 0, props.model.height),
  }
}
function action(e) {
  if (panning.value || e.button === 1) return 'pan'
  if (e.target.dataset.corner) return e.target.dataset.corner
  if (e.target === surface.value) return 'pan'
  if (placing.value) return 'place'
  if (!selecting.value) return 'pan'
  const box = props.selection
  const full = box && box.width === props.model.width && box.height === props.model.height
  return e.target.dataset.move && !full ? 'move' : 'draw'
}
let drag
function begin(e) {
  if (drag || !e.isPrimary || ![0, 1].includes(e.button)) return
  const kind = action(e)
  surface.value.focus({ preventScroll: true })
  if (kind === 'pan' && !canPan.value) return
  surface.value.setPointerCapture(e.pointerId)
  const point = imagePoint(e)
  const box = props.selection
  let anchor = point
  if (e.target.dataset.corner && box) {
    anchor = { x: box.x + (kind.endsWith('w') ? box.width : 0), y: box.y + (kind.startsWith('n') ? box.height : 0) }
  }
  drag = { kind, box, point, anchor, id: e.pointerId, x: e.clientX, y: e.clientY, pan: pan.value }
  moving.value = kind === 'pan'
  if (kind === 'place') move(e)
}
function move(e) {
  if (!drag || drag.id !== e.pointerId) return
  if (drag.kind === 'pan') {
    position(drag.pan.x + e.clientX - drag.x, drag.pan.y + e.clientY - drag.y)
    return
  }
  if (props.locked) return
  const point = imagePoint(e)
  if (drag.kind === 'place') {
    emit('place', point)
  } else if (drag.kind === 'move') {
    emit('select', moveBox(drag.box, props.model, point.x - drag.point.x, point.y - drag.point.y))
  } else {
    if (drag.kind === 'draw' && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 3) return
    emit('select', drawBox(drag.anchor, point, props.model, props.ratio))
  }
}
function end() {
  moving.value = false
  drag = null
}
function keydown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const key = event.key
  if (key === ' ') space.value = true
  else if (['+', '='].includes(key)) changeZoom(scale.value * 1.25)
  else if (key === '-') changeZoom(scale.value / 1.25)
  else if (key === '0' || key === '1') changeZoom(Number(key))
  else if (key.startsWith('Arrow')) {
    const step = event.shiftKey ? 10 : 1
    const x = (key === 'ArrowLeft' ? -1 : Number(key === 'ArrowRight')) * step
    const y = (key === 'ArrowUp' ? -1 : Number(key === 'ArrowDown')) * step
    if (selecting.value && props.selection) emit('select', moveBox(props.selection, props.model, x, y))
    else if (placing.value) emit('place', { x: props.caption.x + x, y: props.caption.y + y })
    else position(pan.value.x - x * 20, pan.value.y - y * 20)
  } else return
  event.preventDefault()
}
watch([() => props.tool, () => props.active, () => props.locked, () => props.compare, canPan], () => {
  hand.value = false
  end()
})
watch(
  () => props.compare,
  (show) => {
    if (!show && surface.value?.querySelector('.pe-comparison')?.contains(document.activeElement)) {
      surface.value.focus({ preventScroll: true })
    }
    split.value = 50
  },
)
</script>

<template>
  <div class="pe-stage">
    <div
      ref="surface"
      class="pe-viewport"
      tabindex="0"
      role="group"
      :aria-label="t('Fotovoorbeeld. Gebruik plus of min om te zoomen en de pijltjestoetsen om te verplaatsen.')"
      :class="{
        'pe-cross': selecting || placing,
        'pe-grab': canPan && (panning || !(selecting || placing)),
        'pe-pan-mode': panning,
        'pe-drag': moving,
      }"
      @pointerdown.prevent="begin"
      @pointermove="move"
      @pointerup="end"
      @pointercancel="end"
      @lostpointercapture="end"
      @wheel.prevent="wheel"
      @keydown="keydown"
      @keyup.space="space = false"
      @blur="space = false"
    >
      <div class="pe-paper" :class="{ 'pe-split': compare }" :style="[layout.paper, { '--pe-cut': split + '%' }]">
        <canvas ref="canvas" class="pe-edited" :style="layout.canvas" :aria-label="t('Bewerkte foto')"></canvas>
        <canvas
          v-if="compare"
          ref="before"
          class="pe-original"
          :style="layout.canvas"
          :aria-label="t('Vóór kleuraanpassingen')"
        ></canvas>
        <TraceOverlay
          v-if="tool === 'retouch' && !locked && !compare"
          :retouch="retouch"
          :model="model"
          :layout="layout"
          :scale="scale"
          :pan="panning || moving"
        />
        <div v-if="selecting && selection && tool === 'crop'" class="pe-trim"><span :style="rectStyle"></span></div>
        <div
          v-if="selecting && selection"
          class="pe-rect"
          :class="{ 'pe-veil': tool === 'redact' }"
          :style="rectStyle"
          data-move="true"
        >
          <span v-for="corner in ['nw', 'ne', 'sw', 'se']" :key="corner" :data-corner="corner"></span>
        </div>
      </div>
      <PhotoCompare v-if="compare" v-model="split" :layout="layout" />
    </div>
    <div class="pe-foot">
      <div class="pe-dimensions">
        <Image /><span v-if="sample">{{ t('Voorbeeldafbeelding') }}</span
        >{{ t('{width} × {height} px', model) }}
      </div>
      <div class="pe-zoom" role="group" :aria-label="t('Zoomniveau')">
        <button
          type="button"
          class="pe-icon"
          :title="t('Uitzoomen')"
          :aria-label="t('Uitzoomen')"
          :disabled="scale <= minimum"
          @click="changeZoom(scale / 1.25)"
        >
          <Minus />
        </button>
        <button type="button" :title="t('Ware grootte')" @click="changeZoom(1)">
          {{ Math.max(1, Math.round(scale * 100)) }}%
        </button>
        <button
          type="button"
          class="pe-icon"
          :title="t('Inzoomen')"
          :aria-label="t('Inzoomen')"
          :disabled="scale >= maximum"
          @click="changeZoom(scale * 1.25)"
        >
          <Plus />
        </button>
        <button
          type="button"
          class="pe-icon"
          :title="t('Passend maken')"
          :aria-label="t('Passend maken')"
          :aria-pressed="!zoom"
          @click="changeZoom(0)"
        >
          <Maximize />
        </button>
        <button
          v-if="canPan && (selecting || placing || tool === 'retouch') && !locked && !compare"
          type="button"
          class="pe-icon pe-pan"
          :title="t('Foto verschuiven')"
          :aria-label="t('Foto verschuiven')"
          :aria-pressed="hand"
          @click="hand = !hand"
        >
          <Hand />
        </button>
        <button
          class="pe-actual"
          type="button"
          :title="t('Ware grootte')"
          :aria-pressed="zoom === 1"
          @click="changeZoom(1)"
        >
          <Scan />1:1
        </button>
      </div>
    </div>
  </div>
</template>
