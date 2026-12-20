<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import {
  Brush,
  ChevronDown,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  Grid2x2,
  Lasso,
  PaintBucket,
  Plus,
  Minus,
  SplitSquareHorizontal,
  SquareDashed,
  Square,
  Sparkles,
  Undo2,
  WandSparkles,
} from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import PhotoFields from '../PhotoFields.vue'
import './retouch.css'

const props = defineProps({ state: { type: Object, required: true }, model: Object })
const opts = computed(() => props.state.options)
const modes = [
  ['box', SquareDashed, t('Rechthoek')],
  ['lasso', Lasso, t('Magnetische lasso')],
  ['wand', WandSparkles, t('Toverstaf')],
  ['brush', Brush, t('Penseel')],
]
const operations = [
  ['replace', Square, t('Nieuwe selectie')],
  ['add', Plus, t('Toevoegen aan selectie')],
  ['subtract', Minus, t('Aftrekken van selectie')],
]
const effects = [
  ['heal', Sparkles, t('Slim vullen')],
  ['erase', Eraser, t('Transparant maken')],
  ['blur', Droplets, t('Vervagen')],
  ['mosaic', Grid2x2, t('Mozaïek')],
  ['color', PaintBucket, t('Kleur')],
]
const instruction = computed(
  () =>
    ({
      box: t('Sleep een kader met een kleine marge. Tik met Toverstaf op een effen vlak om het direct te selecteren.'),
      lasso: t('Volg de rand en laat los om de lus te sluiten. Zet randdetectie op nul om vrij te tekenen.'),
      brush: t('Schilder over kleine vlekken. Voeg streken toe of haal ze weg met de minknop.'),
      wand: t('Klik op een kleur. Verhoog de tolerantie om meer tinten mee te nemen.'),
    })[opts.value.mode],
)
const sliders = computed(() => {
  const rows = []
  const { mode, effect } = opts.value
  if (mode === 'brush') rows.push(['size', t('Penseelgrootte'), 1, Math.min(600, Math.max(100, props.model.width))])
  if (mode === 'lasso') rows.push(['snap', t('Randdetectie'), 0, 24])
  if (mode === 'wand') rows.push(['tolerance', t('Tolerantie'), 0, 100])
  if (effect === 'blur' || effect === 'mosaic')
    rows.push(['strength', effect === 'blur' ? t('Straal') : t('Blokgrootte'), 2, 96])
  return rows
})
function adjust(key, value) {
  props.state.adjust(key, value)
}
function toggle() {
  props.state.toggle()
}
</script>
<template>
  <div class="pe-controls pe-touch">
    <div class="pe-title">
      <h3>{{ t('Retoucheren') }}</h3>
      <button v-if="state.count && !state.redaction" type="button" class="pe-link" @click="state.undo">
        <Undo2 />{{ state.count > 1 ? t('Laatste streek') : t('Selectie wissen') }}
      </button>
    </div>
    <template v-if="!state.redaction">
      <button v-if="state.recent && !state.pending" class="pe-repair-link" type="button" @click="state.fromRedact()">
        <Sparkles /><strong>{{ t('Laatste afscherming opvullen') }}</strong>
      </button>
      <div role="group" :aria-label="t('Selectiegereedschap')" class="pe-methods">
        <button
          v-for="[key, Icon, label] in modes"
          :key="key"
          type="button"
          :aria-pressed="opts.mode === key"
          @click="state.choose(key)"
        >
          <component :is="Icon" />{{ label }}
        </button>
      </div>
      <p>{{ instruction }}</p>
      <div class="pe-title">
        <div role="group" :aria-label="t('Selectiemodus')" class="pe-switch">
          <button
            v-for="[key, Icon, label] in operations"
            :key="key"
            type="button"
            :aria-label="label"
            :title="label"
            :aria-pressed="opts.operation === key"
            :disabled="key === 'subtract' && !state.count"
            @click="state.operation(key)"
          >
            <component :is="Icon" />
          </button>
        </div>
        <button
          type="button"
          class="pe-link"
          :aria-pressed="opts.invert"
          :disabled="!state.count"
          @click="adjust('invert', !opts.invert)"
        >
          <SplitSquareHorizontal />{{ t('Omkeren') }}
        </button>
      </div>
      <label v-for="[key, name, min, max] in sliders" :key="key" class="pe-amount">
        <span class="pe-title"
          ><strong>{{ name }}</strong
          ><span>{{ opts[key] }}{{ key === 'tolerance' ? '' : ' px' }}</span></span
        >
        <input
          :aria-label="name"
          type="range"
          :min="min"
          :max="max"
          :value="opts[key]"
          :style="{ '--pe-level': ((opts[key] - min) / (max - min)) * 100 + '%' }"
          @input="adjust(key, $event.target.valueAsNumber)"
        />
      </label>
      <label v-if="opts.mode === 'wand'" class="pe-adjacent"
        ><input type="checkbox" :checked="opts.connected" @change="adjust('connected', $event.target.checked)" />{{
          t('Alleen aaneengesloten pixels')
        }}</label
      >
      <details v-if="opts.mode === 'box' && (!state.count || state.bounds) && !opts.invert" class="pe-coordinates">
        <summary>{{ t('Selectie in pixels') }}<ChevronDown /></summary>
        <PhotoFields :model="model" :selection="state.bounds" :ratio="0" @select="state.select" />
      </details>
    </template>
    <p v-else>{{ t('Vul het zwarte vlak met kleuren uit de omgeving. Annuleren behoudt het zwarte vlak.') }}</p>
    <div class="pe-effect-options" v-if="!state.redaction">
      <h4>{{ t('Bewerking') }}</h4>
      <div role="group" class="pe-effects" :aria-label="t('Bewerking')">
        <button
          v-for="[key, Icon, label] in effects"
          :key="key"
          type="button"
          :aria-pressed="opts.effect === key"
          @click="adjust('effect', key)"
        >
          <component :is="Icon" />{{ label }}
        </button>
      </div>
    </div>
    <label v-if="opts.effect === 'color'" class="pe-color"
      >{{ t('Vulkleur') }} <input type="color" :value="opts.color" @input="adjust('color', $event.target.value)" />{{
        opts.color.toUpperCase()
      }}
    </label>
    <p v-if="opts.effect === 'heal'">
      {{ t('De omgeving vult je selectie automatisch op. Dit werkt het best op een rustige achtergrond.') }}
    </p>
    <p v-else-if="opts.effect === 'erase'">
      {{ t('Wissen maakt de selectie transparant. Gebruik Omkeren om alleen het onderwerp te behouden.') }}
    </p>
    <p v-else-if="opts.effect !== 'color'">{{ t('Gebruik Afschermen voor vertrouwelijke gegevens.') }}</p>
    <div class="pe-preview-row" v-if="state.result">
      <div class="pe-switch" role="group" :aria-label="t('Voorvertoning')">
        <button type="button" :aria-pressed="state.before" @click="state.show(true)">{{ t('Voor') }}</button>
        <button type="button" :aria-pressed="!state.before" @click="state.show(false)">{{ t('Na') }}</button>
      </div>
      <button
        class="pe-icon"
        type="button"
        :aria-pressed="!state.undecorated"
        :title="t('Selectierand tonen')"
        :aria-label="t('Selectierand tonen')"
        @click="toggle"
      >
        <EyeOff v-if="state.undecorated" /><Eye v-else />
      </button>
    </div>
    <p v-if="state.working" role="status">{{ t('Voorbeeld maken…') }}</p>
  </div>
</template>
