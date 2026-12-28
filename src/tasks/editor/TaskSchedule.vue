<script setup>
import { useId } from 'vue'
import { t } from '../../shared/i18n.js'
import { addDays, dateISO } from '../../shared/dates.js'

defineProps({ readOnly: Boolean, timed: Boolean, invalid: Boolean })
const start = defineModel('start', { type: String, required: true })
const due = defineModel('due', { type: String, required: true })
const hint = useId()
</script>

<template>
  <fieldset class="wt-editor-section">
    <legend>{{ t('Planning') }}</legend>
    <div class="wt-columns">
      <label>
        {{ t('Startdatum') }}
        <input
          v-model="start"
          data-wt-field="start"
          type="date"
          :disabled="readOnly || timed"
          :aria-describedby="timed ? hint : undefined"
        />
      </label>
      <label>
        {{ t('Einddatum') }}
        <input
          v-model="due"
          data-wt-field="due"
          type="date"
          :disabled="readOnly || timed"
          :aria-invalid="invalid || undefined"
          :aria-describedby="invalid || timed ? hint : undefined"
        />
      </label>
    </div>
    <p v-if="timed" :id="hint" class="wt-small">
      {{ t('Deze taak heeft een tijdstip of duur. Pas dat in Taken aan.') }}
    </p>
    <p v-if="invalid" :id="hint" class="wt-date-error" role="alert">
      {{ t('De einddatum ligt voor de startdatum.') }}
    </p>
    <div v-if="!timed && !readOnly" class="wt-presets">
      <button type="button" @click="due = dateISO()">{{ t('Vandaag') }}</button>
      <button type="button" @click="due = addDays(dateISO(), 1)">{{ t('Morgen') }}</button>
      <button type="button" @click="due = addDays(dateISO(), 7)">{{ t('Over een week') }}</button>
      <button v-if="due" type="button" @click="due = ''">{{ t('Wissen') }}</button>
    </div>
  </fieldset>
</template>
