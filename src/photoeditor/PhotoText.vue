<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { t } from '../shared/i18n.js'
import { clamp } from './geometry.js'
import { maxText } from './model.js'

const props = defineProps({ model: { type: Object, required: true }, caption: { type: Object, required: true } })
const emit = defineEmits(['caption'])
const limits = computed(() => ({
  x: props.model.width - 1,
  y: props.model.height - props.caption.size,
  size: Math.min(props.model.height, 2048),
  opacity: 100,
}))
const colors = [
  ['#ffffff', t('Wit')],
  ['#000000', t('Zwart')],
]
const controls = [
  ['x', t('Links')],
  ['y', t('Boven')],
  ['size', t('Grootte')],
  ['opacity', t('Dekking (%)')],
]
function update(key, value) {
  const next = { ...props.caption, [key]: value }
  next.y = Math.min(props.model.height - next.size, next.y)
  emit('caption', next)
}
function number(key, event) {
  const value = event.target.valueAsNumber
  const min = ['size', 'opacity'].includes(key) ? 1 : 0
  const next = Number.isFinite(value) ? clamp(Math.round(value), min, limits.value[key]) : props.caption[key]
  event.target.value = next
  update(key, next)
}
</script>

<template>
  <div class="pe-controls">
    <h3>{{ t('Tekst en watermerk') }}</h3>
    <label
      >{{ t('Tekst') }}
      <input
        type="text"
        :maxlength="maxText"
        :value="caption.text"
        autocomplete="off"
        spellcheck="false"
        :placeholder="t('Bijschrift of naam')"
        @input="update('text', $event.target.value)"
      />
    </label>
    <div class="pe-colors">
      <button
        type="button"
        v-for="[color, name] in colors"
        :key="color"
        :aria-pressed="caption.color === color"
        @click="update('color', color)"
      >
        <span :style="{ background: color }"></span>{{ name }}
      </button>
    </div>
    <div class="pe-fields">
      <label v-for="[key, name] in controls" :key="key"
        >{{ name }}
        <input
          type="number"
          :value="caption[key]"
          :min="['x', 'y'].includes(key) ? 0 : 1"
          :max="limits[key]"
          @change="number(key, $event)"
        />
      </label>
    </div>
    <input
      type="range"
      min="1"
      max="100"
      :aria-label="t('Dekking (%)')"
      :value="caption.opacity"
      :style="{ '--pe-level': caption.opacity + '%' }"
      @input="number('opacity', $event)"
    />
    <p>{{ t('Klik of sleep op de foto om de tekst te plaatsen. Lange regels worden smaller gemaakt.') }}</p>
  </div>
</template>
