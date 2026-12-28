<script setup>
import { X } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { priorities } from '../../planner/tasks.js'

defineProps({ readOnly: Boolean })
const emit = defineEmits(['addTag'])
const description = defineModel('description', { type: String, required: true })
const priority = defineModel('priority', { type: String, required: true })
const labels = defineModel('labels', { type: Array, required: true })
const tag = defineModel('tag', { type: String, required: true })
</script>

<template>
  <fieldset class="wt-editor-section">
    <legend>{{ t('Details') }}</legend>
    <label>
      {{ t('Prioriteit') }}
      <select v-model="priority" data-wt-field="priority" :disabled="readOnly">
        <option v-for="(opt, key) in priorities" :key="key" :value="key">{{ opt.label }}</option>
      </select>
    </label>
    <label>
      {{ t('Notities') }}
      <textarea
        v-model="description"
        data-wt-field="description"
        :readonly="readOnly"
        rows="4"
        :placeholder="t('Voeg een notitie toe')"
      />
    </label>
    <label v-if="!readOnly">
      {{ t('Labels') }}
      <input
        v-model="tag"
        data-wt-field="labels"
        :placeholder="t('Typ een label en druk op Enter')"
        maxlength="80"
        @keydown.enter.prevent="emit('addTag')"
        @blur="emit('addTag')"
      />
    </label>
    <ul v-if="labels.length" class="wt-labels" :aria-label="t('Labels')">
      <li v-for="(tagName, index) in labels" :key="index">
        <span v-if="readOnly">{{ tagName }}</span>
        <button
          v-else
          type="button"
          :aria-label="t('Label verwijderen · {name}', { name: tagName })"
          @click="labels = labels.filter((_, position) => position !== index)"
        >
          {{ tagName }}<X />
        </button>
      </li>
    </ul>
  </fieldset>
</template>
