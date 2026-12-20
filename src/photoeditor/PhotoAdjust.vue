<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Check, ChevronDown, Palette, RotateCcw, SunMedium, WandSparkles } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { adjustments } from './model.js'
import { clamp, proportional } from './geometry.js'
import { previewRenderer } from './render.js'
import { automaticLight, lightSample } from './auto-light.js'

const props = defineProps({ image: { type: Object, required: true }, model: { type: Object, required: true } })
const emit = defineEmits(['edit', 'end'])
const groups = [
  {
    name: t('Licht'),
    icon: SunMedium,
    controls: [
      ['exposure', t('Belichting')],
      ['contrast', t('Contrast')],
      ['highlights', t('Hooglichten')],
      ['shadows', t('Schaduwen')],
    ],
  },
  {
    name: t('Kleur'),
    icon: Palette,
    controls: [
      ['saturation', t('Verzadiging')],
      ['warmth', t('Warmte')],
    ],
  },
]
const changed = computed(() => Object.values(props.model.adjustments).some(Boolean))
const expanded = ref([true, true])
const histogram = ref(null)
const ranges = {}
const suggestion = ref(null)
const feedback = ref('')
const matches = (settings) => Object.entries(settings).every(([key, value]) => props.model.adjustments[key] === value)
const automatic = computed(() => suggestion.value && matches(suggestion.value))
function autoLight() {
  expanded.value[0] = true
  try {
    const values = automaticLight(lightSample(props.image, props.model))
    suggestion.value = values
    if (!values) {
      feedback.value = t('Er zijn geen geschikte pixels voor automatische aanpassing.')
      return
    }
    feedback.value = matches(values) ? t('Het licht is al in balans.') : t('Het licht is automatisch aangepast.')
    emit('edit', 'photo.adjust', values)
  } catch {
    feedback.value = t('De voorvertoning kon niet worden getekend.')
  }
}
function reset(key) {
  emit('edit', 'photo.adjust', { [key]: 0 })
  ranges[key]?.focus({ preventScroll: true })
}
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
watch(
  () => props.model,
  (next, previous) => {
    if (
      next.layers !== previous.layers ||
      next.matrix !== previous.matrix ||
      next.width !== previous.width ||
      next.height !== previous.height
    )
      suggestion.value = null
    if (!automatic.value) feedback.value = ''
    redraw()
  },
)
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
function setValue(key, event, group = null) {
  const value = clamp(Math.round(event.target.valueAsNumber || 0), -100, 100)
  event.target.value = value
  emit('edit', 'photo.adjust', { [key]: value }, group)
}
</script>

<template>
  <div class="pe-controls">
    <div class="pe-title">
      <h3>{{ t('Aanpassingen') }}</h3>
      <button type="button" class="pe-link" :disabled="!changed" @click="emit('edit', 'photo.adjust', adjustments)">
        <RotateCcw />{{ t('Herstellen') }}
      </button>
    </div>
    <canvas
      class="pe-histogram"
      ref="histogram"
      width="512"
      height="100"
      :aria-label="t('Histogram van rood, groen en blauw')"
    ></canvas>
    <div class="pe-group" v-for="(group, index) in groups" :key="group.name">
      <div class="pe-section-heading">
        <button
          type="button"
          class="pe-section"
          :aria-expanded="expanded[index]"
          @click="expanded[index] = !expanded[index]"
        >
          <component :is="group.icon" />{{ group.name }}<ChevronDown />
        </button>
        <button
          v-if="index === 0"
          type="button"
          class="pe-auto"
          :title="t('Belichting, contrast, hooglichten en schaduwen automatisch aanpassen')"
          @click="autoLight"
        >
          <Check v-if="automatic" /><WandSparkles v-else />{{ t('Licht automatisch aanpassen') }}
        </button>
      </div>
      <p v-if="index === 0" role="status" class="pe-feedback" :class="{ 'pe-quiet': automatic }">{{ feedback }}</p>
      <div v-for="[key, name] in group.controls" :key="key" class="pe-control" v-show="expanded[index]">
        <div class="pe-line">
          <span>{{ name }}</span>
          <button
            v-if="model.adjustments[key]"
            type="button"
            class="pe-reset"
            :aria-label="t('{name} herstellen', { name })"
            :title="t('{name} herstellen', { name })"
            @click="reset(key)"
          >
            <RotateCcw />
          </button>
          <input
            type="number"
            min="-100"
            max="100"
            :aria-label="t('Waarde voor {name}', { name })"
            :value="model.adjustments[key]"
            @change="setValue(key, $event)"
          />
        </div>
        <input
          type="range"
          :ref="(element) => (ranges[key] = element)"
          min="-100"
          max="100"
          :class="'pe-' + key"
          :aria-label="name"
          :style="{ '--pe-level': 50 + model.adjustments[key] / 2 + '%' }"
          :value="model.adjustments[key]"
          @dblclick="emit('edit', 'photo.adjust', { [key]: 0 })"
          @input="setValue(key, $event, key)"
          @change="emit('end')"
          @blur="emit('end')"
        />
      </div>
    </div>
  </div>
</template>
