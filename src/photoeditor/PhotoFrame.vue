<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import {
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  RotateCw,
  ArrowLeftRight,
  ShieldCheck,
  Sparkles,
  ChevronRight,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { centeredBox } from './geometry.js'
import PhotoFields from './PhotoFields.vue'

const props = defineProps({
  model: { type: Object, required: true },
  selection: Object,
  ratio: Number,
  redact: Boolean,
  canFillLast: Boolean,
  pending: Boolean,
})
const emit = defineEmits(['select', 'ratio', 'edit', 'fill'])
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
const fillLabel = computed(() =>
  props.canFillLast && !props.selection ? t('Laatste afscherming opvullen') : t('Slim vullen'),
)
const original = computed(() => props.model.width / props.model.height)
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
    <PhotoFields :model="model" :selection="selection" :ratio="ratio" @select="emit('select', $event)" />
    <button v-if="redact" type="button" class="pe-repair-link" :aria-label="fillLabel" @click="emit('fill')">
      <Sparkles />
      <span
        ><strong>{{ fillLabel }}</strong>
        <small>{{ t('Gebruik de achtergrond in plaats van een zwart vlak.') }}</small></span
      ><ChevronRight />
    </button>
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
