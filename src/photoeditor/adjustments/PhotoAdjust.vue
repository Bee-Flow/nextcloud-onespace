<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { Check, ChevronDown, Palette, RotateCcw, SunMedium, WandSparkles } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { adjustments } from '../model.js'
import PhotoHistogram from './PhotoHistogram.vue'
import AdjustmentSlider from './AdjustmentSlider.vue'
import { automaticLight, lightSample } from '../auto-light.js'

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
  },
)
</script>

<template>
  <div class="pe-controls">
    <div class="pe-title">
      <h3>{{ t('Aanpassingen') }}</h3>
      <button type="button" class="pe-link" :disabled="!changed" @click="emit('edit', 'photo.adjust', adjustments)">
        <RotateCcw />{{ t('Herstellen') }}
      </button>
    </div>
    <PhotoHistogram :image="image" :model="model" />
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
      <AdjustmentSlider
        v-for="[key, label] in group.controls"
        v-show="expanded[index]"
        :key="key"
        :name="key"
        :label="label"
        :value="model.adjustments[key]"
        @change="(value, continuous) => emit('edit', 'photo.adjust', { [key]: value }, continuous ? key : null)"
        @end="emit('end')"
      />
    </div>
  </div>
</template>
