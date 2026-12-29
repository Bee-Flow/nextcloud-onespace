<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref } from 'vue'
import { RotateCcw } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { clamp } from '../geometry.js'

defineProps({
  name: { type: String, required: true },
  label: { type: String, required: true },
  value: { type: Number, required: true },
})
const emit = defineEmits(['change', 'end'])
const range = ref(null)
function setNumber(event) {
  const value = clamp(Math.round(event.target.valueAsNumber || 0), -100, 100)
  event.target.value = value
  emit('change', value)
}
function reset() {
  emit('change', 0)
  range.value.focus({ preventScroll: true })
}
</script>

<template>
  <div class="pe-adjustment" :class="{ 'pe-modified': value !== 0 }">
    <span>{{ label }}</span>
    <input
      type="range"
      ref="range"
      min="-100"
      max="100"
      :class="'pe-' + name"
      :aria-label="label"
      :style="{ '--pe-level': 50 + value / 2 + '%' }"
      :value="value"
      @dblclick="reset"
      @input="emit('change', $event.target.valueAsNumber, true)"
      @change="emit('end')"
      @blur="emit('end')"
    />
    <input
      type="number"
      min="-100"
      max="100"
      :aria-label="t('Waarde voor {name}', { name: label })"
      :value="value"
      @change="setNumber"
    />
    <button
      v-if="value"
      type="button"
      class="pe-reset"
      :aria-label="t('{name} herstellen', { name: label })"
      :title="t('{name} herstellen', { name: label })"
      @click="reset"
    >
      <RotateCcw />
    </button>
  </div>
</template>
