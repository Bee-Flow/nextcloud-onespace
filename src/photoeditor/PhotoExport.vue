<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { Download, LockKeyhole } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { clamp, proportional } from './geometry.js'

const props = defineProps({ model: { type: Object, required: true }, filename: String, busy: Boolean })
const emit = defineEmits(['download'])
const webp = document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')
const formats = [
  ['image/png', 'PNG', 'png'],
  ['image/jpeg', 'JPEG', 'jpg'],
  ...(webp ? [['image/webp', 'WebP', 'webp']] : []),
]
const type = ref('image/png')
const quality = ref(92)
const width = ref(props.model.width)
const height = ref(props.model.height)
const name = computed(() => {
  const base = (props.filename || '')
    .replace(/\.(png|jpe?g|webp)$/i, '')
    .replace(/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, '')
    .trim()
  const extension = formats.find(([mime]) => type.value === mime)[2]
  return (base || t('Foto')) + '.' + extension
})
function size(w, h) {
  const next = proportional(w, h, props.model.width / props.model.height)
  width.value = next.width
  height.value = next.height
}
function update(event, isWidth) {
  const max = isWidth ? props.model.width : props.model.height
  const value = clamp(Math.round(event.target.valueAsNumber || max), 1, max)
  size(isWidth ? value : props.model.width, isWidth ? props.model.height : value)
  event.target.value = isWidth ? width.value : height.value
}
function reset() {
  size(props.model.width, props.model.height)
}
watch([() => props.model.width, () => props.model.height], reset)
function download() {
  emit(
    'download',
    { type: type.value, width: width.value, height: height.value, quality: quality.value / 100 },
    name.value,
  )
}
</script>
<template>
  <div class="pe-controls">
    <h3>{{ t('Downloaden') }}</h3>
    <div class="pe-formats">
      <button
        type="button"
        v-for="[mime, label] in formats"
        :key="mime"
        :aria-pressed="type === mime"
        @click="type = mime"
      >
        {{ label }}
      </button>
    </div>
    <div v-if="type !== 'image/png'" class="pe-control">
      <div class="pe-line">
        <span>{{ t('Kwaliteit') }}</span><span>{{ quality }}%</span>
      </div>
      <input
        type="range"
        min="10"
        max="100"
        :value="quality"
        :aria-label="t('Kwaliteit')"
        :style="{ '--pe-level': (quality - 10) / 0.9 + '%' }"
        @input="quality = $event.target.valueAsNumber"
      />
    </div>
    <p v-if="type === 'image/jpeg'">{{ t('Transparante delen krijgen een witte achtergrond.') }}</p>
    <div class="pe-title">
      <h4>{{ t('Afmetingen in pixels') }}</h4>
      <button type="button" class="pe-link" :disabled="width === model.width && height === model.height" @click="reset">
        {{ t('Origineel') }}
      </button>
    </div>
    <div class="pe-fields">
      <label
        >{{ t('Breedte')
        }}<input type="number" min="1" :max="model.width" :value="width" @change="update($event, true)"
      /></label>
      <label
        >{{ t('Hoogte')
        }}<input type="number" min="1" :max="model.height" :value="height" @change="update($event, false)"
      /></label>
    </div>
    <div class="pe-formats">
      <button
        type="button"
        v-for="factor in [1, 0.75, 0.5, 0.25]"
        :key="factor"
        :aria-pressed="
          width === Math.max(1, Math.round(model.width * factor)) &&
          height === Math.max(1, Math.round(model.height * factor))
        "
        @click="size(Math.max(1, Math.round(model.width * factor)), Math.max(1, Math.round(model.height * factor)))"
      >
        {{ factor * 100 }}%
      </button>
    </div>
    <div class="pe-note">
      <LockKeyhole />
      <p>
        {{
          t(
            'De download bevat geen originele cameragegevens of gps-locatie. Opslaan in Nextcloud maakt een PNG op volledige grootte.',
          )
        }}
      </p>
    </div>
    <button class="pe-primary" type="button" @click="download">
      <Download />{{ busy ? t('Bezig met exporteren…') : t('Bestand downloaden') }}
    </button>
    <p class="pe-filename">{{ name }}</p>
  </div>
</template>
