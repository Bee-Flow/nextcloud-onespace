<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { t } from '../shared/i18n.js'
import { resizeBox } from './geometry.js'
const props = defineProps({ model: { type: Object, required: true }, selection: Object, ratio: Number })
const emit = defineEmits(['select'])
const fields = [
  ['width', t('Breedte')],
  ['height', t('Hoogte')],
  ['x', t('Links')],
  ['y', t('Boven')],
]
const box = computed(
  () =>
    props.selection || {
      x: 0,
      y: 0,
      width: Math.ceil(props.model.width * 0.3),
      height: Math.ceil(props.model.height * 0.12),
    },
)
function limit(key) {
  if (key === 'x') return props.model.width - box.value.width
  if (key === 'y') return props.model.height - box.value.height
  if (key === 'width') return props.model.width - box.value.x
  return props.model.height - box.value.y
}
function update(key, event) {
  const value = event.target.valueAsNumber
  if (!Number.isFinite(value)) {
    event.target.value = box.value[key]
    return
  }
  const next = resizeBox(box.value, props.model, key, Math.round(value), props.ratio)
  event.target.value = next[key]
  emit('select', next)
}
</script>
<template>
  <div class="pe-fields">
    <label v-for="[key, label] in fields" :key="key"
      >{{ label }}
      <input
        type="number"
        :value="box[key]"
        :min="['x', 'y'].includes(key) ? 0 : 1"
        :max="limit(key)"
        @change="update(key, $event)"
      />
    </label>
  </div>
</template>
