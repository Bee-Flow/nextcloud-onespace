<script setup>
import { Check } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { palette } from '../../planner/tasks.js'

const title = defineModel('title', { type: String, required: true })
const color = defineModel('color', { type: String, required: true })
</script>

<template>
  <label>
    {{ t('Naam van de lijst') }}
    <input
      v-model="title"
      data-wt-field="list-title"
      :placeholder="t('Bijvoorbeeld Teamoverleg')"
      maxlength="150"
      required
    />
  </label>
  <fieldset class="wt-editor-section">
    <legend>{{ t('Kleur van lijst') }}</legend>
    <div class="wt-colors">
      <button
        v-for="hue in palette"
        :key="hue"
        type="button"
        :aria-label="t('Kleur {value}', { value: hue })"
        :aria-pressed="color === hue"
        :style="{ '--tint': hue }"
        @click="color = hue"
      >
        <Check v-if="color === hue" />
      </button>
    </div>
  </fieldset>
</template>
