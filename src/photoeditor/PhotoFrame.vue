<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { FlipHorizontal, FlipVertical, RotateCcw, RotateCw, ArrowLeftRight, ShieldCheck } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { centeredBox, resizeBox } from './geometry.js'

const props = defineProps({
  model: { type: Object, required: true },
  selection: Object,
  ratio: Number,
  redact: Boolean,
  pending: Boolean,
})
const emit = defineEmits(['select', 'ratio', 'edit'])
const transforms = [
  [RotateCcw, t('Linksom draaien'), 'photo.rotate', { degrees: -90 }],
  [RotateCw, t('Rechtsom draaien'), 'photo.rotate', { degrees: 90 }],
  [FlipHorizontal, t('Horizontaal spiegelen'), 'photo.flip', { axis: 'horizontal' }],
  [FlipVertical, t('Verticaal spiegelen'), 'photo.flip', { axis: 'vertical' }],
]
const ratios = [
  [t('Vrij'), 0],
  ['1:1', 1],
  ['4:3', 4 / 3],
  ['3:2', 3 / 2],
  ['16:9', 16 / 9],
]
const fields = [
  ['width', t('Breedte')],
  ['height', t('Hoogte')],
  ['x', t('Links')],
  ['y', t('Boven')],
]
const original = computed(() => props.model.width / props.model.height)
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
function preset(ratio) {
  emit('ratio', ratio)
  if (ratio) emit('select', centeredBox(props.model, ratio))
}
</script>

<template>
  <div class="pe-controls">
    <template v-if="redact">
      <h3>{{ t('Afschermen') }}</h3>
      <p>{{ t('Sleep over persoonlijke gegevens of voer hieronder de positie en afmetingen in.') }}</p>
    </template>
    <template v-else>
      <h3>{{ t('Bijsnijden en draaien') }}</h3>
      <div class="pe-transforms">
        <button
          type="button"
          v-for="[icon, label, command, args] in transforms"
          :key="label"
          :disabled="pending"
          :title="label"
          :aria-label="label"
          @click="emit('edit', command, args)"
        >
          <component :is="icon" />
        </button>
      </div>
      <div class="pe-title">
        <h4>{{ t('Verhouding') }}</h4>
        <button type="button" class="pe-link" :disabled="!ratio || ratio === 1" @click="preset(1 / ratio)">
          <ArrowLeftRight />{{ t('Omdraaien') }}
        </button>
      </div>
      <div class="pe-ratios">
        <button
          type="button"
          v-for="[label, value] in ratios"
          :key="label"
          :aria-pressed="ratio === value || (ratio > 0 && ratio < 1 && 1 / ratio === value)"
          @click="preset(value > 1 && ratio > 0 && ratio < 1 ? 1 / value : value)"
        >
          {{ value > 1 && ratio > 0 && ratio < 1 ? label.split(':').reverse().join(':') : label }}
        </button>
        <button type="button" @click="preset(original)">{{ t('Origineel') }}</button>
      </div>
      <p>{{ t('Sleep de hoeken om de uitsnede te wijzigen. Sleep binnen de selectie om deze te verplaatsen.') }}</p>
    </template>
    <h4>{{ t('Selectie in pixels') }}</h4>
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
    <div class="pe-note" v-if="redact">
      <ShieldCheck />
      <p>
        {{
          t(
            'Toegepaste vlakken zijn zwart in de opgeslagen kopie. Het origineel bevat nog steeds de verborgen informatie.',
          )
        }}
      </p>
    </div>
  </div>
</template>
