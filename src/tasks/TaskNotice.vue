<script setup>
import { X } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({ message: { type: String, required: true }, problem: Boolean, canUndo: Boolean })
const emit = defineEmits(['undo', 'dismiss'])
</script>

<template>
  <div class="wt-notice" :class="{ 'wt-problem': problem }">
    <p :role="problem ? 'alert' : 'status'">{{ message }}</p>
    <div class="wt-notice-actions">
      <button v-if="canUndo" type="button" @click="emit('undo')">{{ t('Ongedaan maken') }}</button>
      <button type="button" class="wt-icon" :aria-label="t('Sluiten')" @click="emit('dismiss')"><X /></button>
    </div>
  </div>
</template>
