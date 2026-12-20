<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { onMounted, watch } from 'vue'
import { Check } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { filters } from './model.js'
import { previewRenderer } from './render.js'
import { centeredBox } from './geometry.js'

const props = defineProps({ image: { type: Object, required: true }, model: { type: Object, required: true } })
const emit = defineEmits(['edit'])
const labels = {
  original: t('Origineel'),
  vivid: t('Levendig'),
  warm: t('Warm'),
  cool: t('Koel'),
  mono: t('Zwart-wit'),
  fade: t('Mat'),
}
const thumbs = {}
const renderPreview = previewRenderer()
function redraw() {
  const area = centeredBox(props.model, 1.5)
  for (const filter of filters) {
    renderPreview(thumbs[filter], props.image, { ...props.model, filter }, { width: 270, height: 180, area })
  }
}
onMounted(redraw)
watch(() => props.model, redraw, { flush: 'post' })
</script>

<template>
  <div class="pe-controls">
    <h3>{{ t('Filters') }}</h3>
    <div class="pe-filters">
      <button
        type="button"
        v-for="name in filters"
        :key="name"
        :aria-pressed="model.filter === name"
        @click="emit('edit', 'photo.filter', { name })"
      >
        <canvas :ref="(el) => (thumbs[name] = el)" aria-hidden="true"></canvas>
        <span>{{ labels[name] }}</span><Check v-if="model.filter === name" />
      </button>
    </div>
  </div>
</template>
